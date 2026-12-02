// State
let allJobs = [];
let filteredJobs = [];
let matchScores = {};
let activeMatchProfile = null; // { major, skills }
let selectedJob = null;
let currentPillFilter = 'all';
let currentPage = 1;
const PAGE_SIZE = 12;

// DOM Elements
const jobGrid = document.getElementById('job-grid');
const paginationEl = document.getElementById('pagination');
const emptyState = document.getElementById('empty-state');
const searchLoadingEl = document.getElementById('search-loading');
const searchLoadingText = document.getElementById('search-loading-text');
const feedCount = document.getElementById('feed-count');
const searchInput = document.getElementById('search-input');
const btnClearSearch = document.getElementById('btn-clear-search');
const filterUserStatus = document.getElementById('filter-user-status');
const filterCity = document.getElementById('filter-city');
const filterMajor = document.getElementById('filter-major');
const btnResetFilters = document.getElementById('btn-reset-filters');
const filterPillsContainer = document.getElementById('filter-pills');

const btnSync = document.getElementById('btn-sync');

// Modals
const jobModal = document.getElementById('job-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnModalApply = document.getElementById('btn-modal-apply');

const matchModal = document.getElementById('match-modal');
const btnMatchModal = document.getElementById('btn-match-modal');
const btnCloseMatchModal = document.getElementById('btn-close-match-modal');
const btnCancelMatch = document.getElementById('btn-cancel-match');
const btnSubmitMatch = document.getElementById('btn-submit-match');
const inputMajor = document.getElementById('input-major');
const inputSkills = document.getElementById('input-skills');
const matchActiveBanner = document.getElementById('match-active-banner');
const matchKeywordsLabel = document.getElementById('match-keywords-label');
const btnResetMatch = document.getElementById('btn-reset-match');

// Escape HTML to prevent DOM XSS from external scraped job data
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Allow only safe http/https URLs
function safeUrl(raw) {
  if (!raw || typeof raw !== 'string') return '#';
  try {
    const u = new URL(raw.trim());
    return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : '#';
  } catch (e) {
    return '#';
  }
}

// ---------- Modal helpers: iOS-safe scroll lock + Android back button ----------
const scrollLocks = new Set();
let scrollLockY = 0;
let modalHistory = null; // 'job' | 'match' while a history entry belongs to an open modal

function lockScroll(name) {
  if (scrollLocks.has(name)) return;
  if (scrollLocks.size === 0) {
    scrollLockY = window.scrollY;
    const s = document.body.style;
    s.position = 'fixed';
    s.top = `-${scrollLockY}px`;
    s.left = '0';
    s.right = '0';
    s.width = '100%';
  }
  scrollLocks.add(name);
}

function unlockScroll(name) {
  if (!scrollLocks.delete(name)) return;
  if (scrollLocks.size === 0) {
    const s = document.body.style;
    s.position = '';
    s.top = '';
    s.left = '';
    s.right = '';
    s.width = '';
    window.scrollTo({ top: scrollLockY, behavior: 'instant' });
  }
}

function pushModalState(name) {
  try { history.pushState({ modal: name }, ''); modalHistory = name; } catch (e) { modalHistory = null; }
}

// Generate 2-letter Initials for Company Avatar
function getCompanyInitials(name) {
  if (!name) return 'CO';
  const clean = name.replace(/^(PT|CV)\s+/i, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].substring(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

// Format Simple Clean Source Label
function getShortSource(src) {
  if (!src) return 'Web';
  const s = src.toLowerCase();
  if (s.includes('instagram')) return 'Instagram';
  if (s.includes('jobstreet')) return 'Jobstreet';
  if (s.includes('glints')) return 'Glints';
  if (s.includes('kalibrr')) return 'Kalibrr';
  if (s.includes('dealls')) return 'Dealls';
  if (s.includes('linkedin')) return 'LinkedIn';
  if (s.includes('bumn') || s.includes('magenta')) return 'BUMN';
  if (s.includes('kampus')) return 'Kampus Merdeka';
  return src.split(':')[0];
}

// Fetch and Load Jobs
async function loadJobs() {
  try {
    const res = await fetch('/api/jobs');
    const data = await res.json();
    allJobs = data.jobs || [];
    mergeLiveStore();
    applyFilters();
  } catch (err) {
    console.error('Failed fetching jobs', err);
    feedCount.textContent = 'Gagal memuat';
  }
}

const { MAJORS, BY_ID: MAJOR_BY_ID, findMajors, matchesKeyword } = window.KarirMajors;
const { CITIES, CITY_BY_VALUE } = window.KarirCities || { CITIES: [], CITY_BY_VALUE: {} };

// Isi dropdown kota seluruh Indonesia (dikelompokkan per provinsi/wilayah)
(function populateCities() {
  if (!filterCity || !CITIES.length) return;
  let html = '<option value="All">Semua Kota</option>';
  CITIES.forEach(group => {
    html += `<optgroup label="${group.group}">` +
      group.items.map(c => `<option value="${c.value}">${c.label}</option>`).join('') +
      '</optgroup>';
  });
  filterCity.innerHTML = html;
})();

// Isi dropdown jurusan (dikelompokkan) dari katalog jurusan Indonesia
(function populateMajors() {
  if (!filterMajor) return;
  const groups = new Map();
  MAJORS.forEach(m => {
    if (m.id === 'umum') return;
    if (!groups.has(m.group)) groups.set(m.group, []);
    groups.get(m.group).push(m);
  });
  let html = '<option value="All">Semua Jurusan</option>';
  groups.forEach((list, name) => {
    html += `<optgroup label="${name}">` + list.map(m => `<option value="${m.id}">${m.label}</option>`).join('') + '</optgroup>';
  });
  filterMajor.innerHTML = html;
})();
const liveMatchesByQuery = new Map();
const liveStore = new Map(); // sourceUrl -> job (survives loadJobs() reloads)
let liveSearching = 0;
let isSearchLoading = false;
const normQ = (s) => (s || '').trim().toLowerCase().replace(/\s+/g, ' ');

function setSearchLoading(active, text) {
  isSearchLoading = active;
  if (searchLoadingEl) searchLoadingEl.style.display = active ? 'flex' : 'none';
  if (text && searchLoadingText) searchLoadingText.textContent = text;
  if (active) {
    jobGrid.innerHTML = '';
    jobGrid.style.display = 'none';
    if (paginationEl) { paginationEl.innerHTML = ''; paginationEl.style.display = 'none'; }
    emptyState.style.display = 'none';
    jobModal.classList.add('is-empty');
    selectedJob = null;
    feedCount.textContent = 'Mencari...';
  } else {
    jobGrid.style.display = '';
    if (paginationEl) paginationEl.style.display = '';
  }
}

function mergeLiveStore() {
  if (liveStore.size === 0) return;
  const idxByUrl = new Map();
  allJobs.forEach((j, i) => { if (j.sourceUrl) idxByUrl.set(j.sourceUrl, i); });
  const extra = [];
  liveStore.forEach((job, url) => {
    const idx = idxByUrl.get(url);
    if (idx !== undefined) {
      allJobs[idx] = { ...allJobs[idx], ...job };
    } else {
      extra.push(job);
    }
  });
  if (extra.length) allJobs = [...extra, ...allJobs];
  if (activeMatchProfile) computeMatchScores(activeMatchProfile.major, activeMatchProfile.skills);
}

// Apply Client-Side Filtering
function applyFilters() {
  const query = normQ(searchInput.value);
  const userStatus = filterUserStatus ? filterUserStatus.value : 'All';
  const selectedCity = filterCity ? filterCity.value : 'All';
  const selectedMajor = filterMajor ? filterMajor.value : 'All';

  const isAllMajorsQuery = query === 'semua jurusan' || query === 'all majors';
  const aliasHits = (query && !isAllMajorsQuery) ? findMajors(query) : [];
  const liveSet = query ? liveMatchesByQuery.get(query) : null;
  const majorObj = (selectedMajor !== 'All' && MAJOR_BY_ID[selectedMajor]) ? MAJOR_BY_ID[selectedMajor] : null;
  const majorLiveSet = majorObj ? liveMatchesByQuery.get(normQ(majorObj.label)) : null;
  const meaningfulTokens = (query && !isAllMajorsQuery)
    ? query.split(/\s+/).filter(t => t.length > 2 && !['jurusan', 'prodi', 'fakultas', 'teknik', 'ilmu', 'pendidikan', 'sarjana', 'semua'].includes(t))
    : [];

  filteredJobs = allJobs.filter(job => {
    const reqText = Array.isArray(job.requirements) ? job.requirements.join(' ') : '';
    const titleDesc = `${job.title} ${job.description || ''} ${reqText}`.toLowerCase();
    const haystack = `${job.title} ${job.company} ${job.location} ${job.description || ''} ${reqText}`.toLowerCase();

    // Search query (direct text match, live-fetched match, major aliases, or token match)
    if (query && !isAllMajorsQuery) {
      const directMatch = haystack.includes(query);
      const liveMatch = (liveSet && liveSet.has(job.sourceUrl)) || (job._liveQuery && job._liveQuery === query);
      const aliasMatch = !(liveSet && liveSet.size > 0) && aliasHits.some(m =>
        m.kw.some(kw => matchesKeyword(titleDesc, kw)) ||
        m.aliases.some(a => a.length >= 5 && titleDesc.includes(a))
      );
      const tokenMatch = meaningfulTokens.length > 0 && meaningfulTokens.every(tok => haystack.includes(tok));
      if (!directMatch && !liveMatch && !aliasMatch && !tokenMatch) return false;
    }

    // City filter (mendukung seluruh kota di Indonesia + alias bahasa Inggris/daerah)
    if (selectedCity !== 'All') {
      const loc = (job.location || '').toLowerCase();
      const mode = (job.workMode || '').toLowerCase();
      const titleLower = (job.title || '').toLowerCase();
      if (selectedCity === 'remote') {
        if (!loc.includes('remote') && !mode.includes('remote') && !mode.includes('wfh')) return false;
      } else {
        const cityEntry = CITY_BY_VALUE[selectedCity];
        const aliases = cityEntry ? cityEntry.aliases : [selectedCity];
        const hit = aliases.some(a => loc.includes(a) || titleLower.includes(a));
        if (!hit) return false;
      }
    }

    // Major (Jurusan) filter (cocokkan judul, deskripsi, kualifikasi, atau hasil live jurusan tsb)
    if (majorObj) {
      const matchesMajor =
        (majorLiveSet && majorLiveSet.has(job.sourceUrl)) ||
        majorObj.kw.some(kw => matchesKeyword(titleDesc, kw)) ||
        majorObj.aliases.some(a => a.length >= 5 && titleDesc.includes(a));
      if (!matchesMajor) return false;
    }

    // User status
    if (userStatus !== 'All' && job.userStatus !== userStatus) {
      return false;
    }

    // Quick Pill Filter
    if (currentPillFilter !== 'all') {
      const cat = (job.category || '').toLowerCase();
      const type = (job.type || '').toLowerCase();
      const mode = (job.workMode || '').toLowerCase();
      const src = (job.source || '').toLowerCase();

      switch (currentPillFilter) {
        case 'intern':
          if (!type.includes('magang') && !type.includes('intern')) return false;
          break;
        case 'fresh':
          if (!type.includes('fresh')) return false;
          break;
        case 'remote':
          if (!mode.includes('remote') && !mode.includes('wfh')) return false;
          break;
        case 'bumn':
          if (!src.includes('bumn') && !src.includes('kampus') && !src.includes('magenta')) return false;
          break;
        case 'instagram':
          if (!src.includes('instagram')) return false;
          break;
        case 'jobstreet':
          if (!src.includes('jobstreet')) return false;
          break;
        case 'glints':
          if (!src.includes('glints')) return false;
          break;
        case 'kalibrr':
          if (!src.includes('kalibrr')) return false;
          break;
        case 'dealls':
          if (!src.includes('dealls')) return false;
          break;
        case 'linkedin':
          if (!src.includes('linkedin')) return false;
          break;
        case 'it':
          if (!cat.includes('technology') && !cat.includes('it')) return false;
          break;
        case 'design':
          if (!cat.includes('design')) return false;
          break;
        case 'marketing':
          if (!cat.includes('marketing')) return false;
          break;
        case 'finance':
          if (!cat.includes('banking') && !cat.includes('finance')) return false;
          break;
      }
    }

    return true;
  });

  // Query active: most relevant (qualification/major match) first
  if (query && !isAllMajorsQuery) {
    filteredJobs.sort((a, b) => (b.relevance || 0) - (a.relevance || 0));
  }

  // Sort by match score if active
  if (Object.keys(matchScores).length > 0) {
    filteredJobs.sort((a, b) => (matchScores[b.id] || 0) - (matchScores[a.id] || 0));
  }

  currentPage = 1;
  renderJobs(filteredJobs);
}

// Render Clean Rows (Paginated 15 per page)
function renderJobs(jobs) {
  if (isSearchLoading) return;
  feedCount.textContent = `${jobs.length} lowongan`;

  if (jobs.length === 0) {
    jobGrid.innerHTML = '';
    if (paginationEl) paginationEl.innerHTML = '';
    emptyState.style.display = 'block';
    const emptyMsg = emptyState.querySelector('p');
    if (emptyMsg) emptyMsg.textContent = liveSearching > 0 ? 'Sedang mencari di Jobstreet, Glints, Kalibrr, Dealls & LinkedIn...' : (currentPillFilter !== 'all' ? 'Tidak ada hasil dengan filter yang aktif. Coba reset filter.' : 'Tidak ada lowongan yang cocok dengan pencarian.');
    jobModal.classList.add('is-empty');
    selectedJob = null;
    return;
  }

  emptyState.style.display = 'none';
  const totalPages = Math.ceil(jobs.length / PAGE_SIZE);
  if (currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageJobs = jobs.slice(start, start + PAGE_SIZE);

  jobGrid.innerHTML = pageJobs.map(job => {
    const isIntern = (job.type || '').toLowerCase().includes('magang') || (job.type || '').toLowerCase().includes('intern');
    const typeLabel = isIntern ? 'Magang' : 'Fresh Grad';
    const typeClass = isIntern ? 'tag-blue' : 'tag-gray';
    const initials = escapeHtml(getCompanyInitials(job.company));
    const shortSource = escapeHtml(getShortSource(job.source));
    const matchScore = Number(matchScores[job.id]) || 0;
    const cleanLoc = escapeHtml(job.location ? job.location.split('/')[0].trim() : 'Indonesia');
    const mode = escapeHtml(job.workMode ? job.workMode.split('/')[0].trim() : '');
    const selected = selectedJob && selectedJob.id === job.id ? ' selected' : '';
    const safeId = escapeHtml(job.id);

    return `
      <article class="job-item${selected}" data-id="${safeId}">
        <div class="company-avatar">${initials}</div>
        <div class="job-main">
          <h3 class="job-title">${escapeHtml(job.title)}</h3>
          <div class="job-company-name">${escapeHtml(job.company)}</div>
          <div class="job-tags">
            <span class="tag ${typeClass}">${typeLabel}</span>
            <span class="tag tag-outline">${cleanLoc}</span>
            ${mode ? `<span class="tag tag-outline">${mode}</span>` : ''}
            ${matchScore ? `<span class="tag tag-match">${matchScore}% Cocok</span>` : ''}
          </div>
        </div>
        <div class="job-side">
          <span class="tag tag-source">${shortSource}</span>
        </div>
      </article>
    `;
  }).join('');

  if (window.innerWidth >= 1024 && (!selectedJob || !pageJobs.some(j => j.id === selectedJob.id))) {
    window.openJobDetail(pageJobs[0].id);
  }
  renderPagination(jobs.length);
}

function goToPage(page) {
  currentPage = page;
  renderJobs(filteredJobs);
  const anchor = document.querySelector('.feed-bar');
  if (anchor) {
    const offset = window.innerWidth < 1024 ? 72 : 88;
    window.scrollTo({ top: Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - offset), behavior: 'smooth' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function renderPagination(totalItems) {
  if (!paginationEl) return;
  const totalPages = Math.ceil(totalItems / PAGE_SIZE);
  if (totalPages <= 1) {
    paginationEl.innerHTML = '';
    return;
  }

  let html = `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})">&larr;</button>`;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  for (const p of pages) {
    if (p === '...') {
      html += `<span class="page-ellipsis">...</span>`;
    } else {
      html += `<button class="page-btn ${p === currentPage ? 'active' : ''}" onclick="goToPage(${p})">${p}</button>`;
    }
  }

  html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})">&rarr;</button>`;
  paginationEl.innerHTML = html;
}

function translateStatus(st) {
  switch (st) {
    case 'Saved': return '⭐';
    case 'Applied': return '📬 Terkirim';
    case 'Interview': return '💼 Interview';
    case 'Offered': return '🎉 Diterima';
    case 'Rejected': return '❌';
    default: return '';
  }
}

// Open Detail Modal
window.openJobDetail = function(jobId) {
  selectedJob = allJobs.find(j => j.id === jobId);
  if (!selectedJob) return;

  document.getElementById('modal-title').textContent = selectedJob.title;
  document.getElementById('modal-company').textContent = selectedJob.company;
  document.getElementById('modal-type').textContent = selectedJob.type;
  document.getElementById('modal-source-badge').textContent = getShortSource(selectedJob.source);
  document.getElementById('modal-location').textContent = selectedJob.location;
  document.getElementById('modal-deadline').textContent = selectedJob.deadline || 'Segera';
  document.getElementById('modal-mode').textContent = selectedJob.workMode || 'Onsite';
  document.getElementById('modal-avatar').textContent = getCompanyInitials(selectedJob.company);
  document.getElementById('modal-desc').textContent = selectedJob.description || 'Deskripsi lengkap tersedia di halaman sumber.';
  const reqListEl = document.getElementById('modal-reqs');
  reqListEl.textContent = '';
  (selectedJob.requirements || []).forEach(r => {
    const li = document.createElement('li');
    li.textContent = String(r);
    reqListEl.appendChild(li);
  });
  jobModal.classList.remove('is-empty');
  const detailScroller = jobModal.querySelector('.modal-scroll');
  if (detailScroller) detailScroller.scrollTop = 0;
  document.querySelectorAll('.job-item').forEach(el => el.classList.toggle('selected', el.dataset.id === jobId));

  // Poster Image Preview (clean)
  const posterWrap = document.getElementById('modal-poster-wrap');
  const posterImg = document.getElementById('modal-poster-img');
  const safePoster = safeUrl(selectedJob.posterImage);
  if (safePoster !== '#') {
    posterImg.src = safePoster;
    posterWrap.style.display = 'block';
  } else {
    posterWrap.style.display = 'none';
  }

  // Source Row Link
  const sourceNameEl = document.getElementById('modal-source-name');
  const sourceUrlEl = document.getElementById('modal-source-url');
  const targetUrl = safeUrl(selectedJob.sourceUrl || selectedJob.applyUrl);
  sourceUrlEl.href = targetUrl;
  try {
    const host = new URL(targetUrl).hostname.replace('www.', '');
    sourceNameEl.textContent = `${selectedJob.source} • ${host}`;
  } catch(e) {
    sourceNameEl.textContent = selectedJob.source;
  }

  // Apply Action Button
  btnModalApply.href = safeUrl(selectedJob.applyUrl || selectedJob.sourceUrl);
  if (selectedJob.applyEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(selectedJob.applyEmail)) {
    btnModalApply.textContent = `Kirim Lamaran ke ${selectedJob.applyEmail} ↗`;
    btnModalApply.href = `mailto:${selectedJob.applyEmail}?subject=${encodeURIComponent(`Lamaran: ${selectedJob.title} - [Nama Anda]`)}`;
  } else {
    btnModalApply.innerHTML = 'Lamar Sekarang &rarr;';
  }

  const wasOpen = jobModal.style.display === 'flex';
  jobModal.style.display = 'flex';
  if (window.innerWidth < 1024) {
    lockScroll('job');
    if (!wasOpen) pushModalState('job');
  }
};

// Delegated click listener for job cards (avoids inline onclick XSS vector)
jobGrid.addEventListener('click', (e) => {
  const card = e.target.closest('.job-item');
  if (card && card.dataset.id) {
    window.openJobDetail(card.dataset.id);
  }
});

// Sync Crawler Trigger (Quiet, minimal Anti-Slop flow)
btnSync.addEventListener('click', async () => {
  const span = btnSync.querySelector('span');
  btnSync.disabled = true;
  span.textContent = 'Memperbarui...';

  try {
    const res = await fetch('/api/sync', { method: 'POST' });
    await res.json();
    await loadJobs();
    span.textContent = '✓ Diperbarui';
  } catch (err) {
    span.textContent = 'Gagal';
  } finally {
    setTimeout(() => {
      btnSync.disabled = false;
      span.textContent = 'Sinkronkan';
    }, 2000);
  }
});

// Quick Pill Filtering
if (filterPillsContainer) {
  filterPillsContainer.addEventListener('click', (e) => {
    const pill = e.target.closest('.pill');
    if (!pill) return;

    setPill(pill.getAttribute('data-filter'));
    applyFilters();
  });
}

// Search Listeners (Local instant + Real-time remote fetch)
let searchDebounce;
let liveSearchDebounce;
let searchSeq = 0;

async function triggerLiveSearch(query, attempt = 0) {
  query = (query || '').trim();
  if (!query || query.length < 3) return;
  const qKey = normQ(query);
  const mySeq = attempt === 0 ? ++searchSeq : searchSeq;
  const startedAt = Date.now();
  liveSearching++;

  if (attempt === 0) {
    setSearchLoading(true, `Mencari "${query}" di Jobstreet, Glints, Kalibrr, Dealls & LinkedIn...`);
  } else if (!isSearchLoading) {
    feedCount.textContent = `${filteredJobs.length} lowongan • memuat portal...`;
  }

  let retryLater = false;
  let keepBlockingLoader = false;
  try {
    const ctrl = new AbortController();
    const abortTimer = setTimeout(() => ctrl.abort(), 30000);
    let res;
    try {
      res = await fetch(`/api/search-live?q=${encodeURIComponent(query)}`, { signal: ctrl.signal });
    } finally {
      clearTimeout(abortTimer);
    }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const live = data.liveJobs || [];

    if (!liveMatchesByQuery.has(qKey)) liveMatchesByQuery.set(qKey, new Set());
    const urlSet = liveMatchesByQuery.get(qKey);
    live.forEach(j => {
      j._liveQuery = qKey;
      urlSet.add(j.sourceUrl);
      liveStore.set(j.sourceUrl, j);
    });
    mergeLiveStore();

    // Portals (Glints & Jobstreet) still loading in the background -> poll again
    if (data.chromeSearching && attempt < 14) {
      retryLater = 6000;
      if (urlSet.size === 0) keepBlockingLoader = true;
    } else if (live.length === 0 && attempt < 1) {
      retryLater = 3000;
      if (urlSet.size === 0) keepBlockingLoader = true;
    }
  } catch (err) {
    console.error('Live search error:', err);
    if (attempt < 2) {
      retryLater = 2500;
      if (isSearchLoading) keepBlockingLoader = true;
    }
  } finally {
    // Keep loading bar visible briefly so cached searches still give clear visual feedback
    if (attempt === 0 && mySeq === searchSeq) {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 350) await new Promise(r => setTimeout(r, 350 - elapsed));
    }

    liveSearching = Math.max(0, liveSearching - 1);
    if (mySeq !== searchSeq) return;

    const cur = normQ(searchInput.value);
    const stillOnQuery = (cur === qKey || cur === '');

    if (keepBlockingLoader && stillOnQuery) {
      setSearchLoading(true, `Memuat hasil "${query}" dari Glints & Jobstreet...`);
    } else {
      setSearchLoading(false);
      applyFilters();
    }

    if (retryLater && stillOnQuery) {
      if (!keepBlockingLoader) {
        feedCount.textContent = `${filteredJobs.length} lowongan • memuat Glints & Jobstreet...`;
      }
      setTimeout(() => {
        const now = normQ(searchInput.value);
        if (mySeq === searchSeq && (now === qKey || now === '')) triggerLiveSearch(query, attempt + 1);
      }, retryLater);
    }
  }
}
searchInput.addEventListener('input', () => {
  const val = searchInput.value.trim();
  btnClearSearch.style.display = val ? 'inline-flex' : 'none';
  clearTimeout(searchDebounce);
  clearTimeout(liveSearchDebounce);

  if (val.length >= 3) {
    setSearchLoading(true, `Mencari "${val}" di Jobstreet, Glints, Kalibrr, Dealls & LinkedIn...`);
    liveSearchDebounce = setTimeout(() => triggerLiveSearch(val), 550);
  } else {
    searchSeq++;
    setSearchLoading(false);
    searchDebounce = setTimeout(applyFilters, 150);
  }
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const val = searchInput.value.trim();
    clearTimeout(searchDebounce);
    clearTimeout(liveSearchDebounce);
    if (val.length >= 3) {
      triggerLiveSearch(val);
    }
  }
});

btnClearSearch.addEventListener('click', () => {
  clearTimeout(searchDebounce);
  clearTimeout(liveSearchDebounce);
  searchInput.value = '';
  btnClearSearch.style.display = 'none';
  setSearchLoading(false);
  applyFilters();
});

if (filterUserStatus) filterUserStatus.addEventListener('change', applyFilters);
if (filterCity) {
  filterCity.addEventListener('change', () => {
    applyFilters();
    if (filterCity.value !== 'All' && filterCity.value !== 'remote' && filteredJobs.length < 3) {
      triggerLiveSearch(filterCity.value);
    }
  });
}
if (filterMajor) {
  filterMajor.addEventListener('change', () => {
    applyFilters();
    if (filterMajor.value !== 'All' && filteredJobs.length < 3) {
      triggerLiveSearch(MAJOR_BY_ID[filterMajor.value] ? MAJOR_BY_ID[filterMajor.value].label : filterMajor.options[filterMajor.selectedIndex].text);
    }
  });
}

const sourceChips = document.getElementById('source-chips');
function setPill(filter) {
  currentPillFilter = filter;
  document.querySelectorAll('#filter-pills .pill, #source-chips .pill').forEach(p => p.classList.toggle('active', p.getAttribute('data-filter') === filter));
}
if (sourceChips) {
  sourceChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.pill');
    if (!chip) return;
    const f = chip.getAttribute('data-filter');
    setPill(currentPillFilter === f ? 'all' : f);
    applyFilters();
  });
}
document.getElementById('btn-reset-filters-side').addEventListener('click', () => btnResetFilters.click());

btnResetFilters.addEventListener('click', () => {
  clearTimeout(searchDebounce);
  clearTimeout(liveSearchDebounce);
  searchInput.value = '';
  btnClearSearch.style.display = 'none';
  setSearchLoading(false);
  if (filterUserStatus) filterUserStatus.value = 'All';
  if (filterCity) filterCity.value = 'All';
  if (filterMajor) filterMajor.value = 'All';
  setPill('all');
  applyFilters();
});

// Mobile Filter Toggle
const filterPanelEl = document.getElementById('filter-panel');
const btnToggleFilter = document.getElementById('btn-toggle-filter');
if (btnToggleFilter && filterPanelEl) {
  btnToggleFilter.addEventListener('click', () => {
    const open = filterPanelEl.classList.toggle('is-open');
    btnToggleFilter.setAttribute('aria-expanded', String(open));
    const lbl = btnToggleFilter.querySelector('span');
    if (lbl) lbl.textContent = open ? 'Tutup Filter' : 'Tampilkan Filter';
  });
}

// Profile Match Modal
btnMatchModal.addEventListener('click', () => {
  if (matchModal.style.display === 'flex') return;
  matchModal.style.display = 'flex';
  lockScroll('match');
  pushModalState('match');
});
function hideMatchModal() {
  matchModal.style.display = 'none';
  unlockScroll('match');
}
function closeMatchModal() {
  if (modalHistory === 'match') { history.back(); return; }
  hideMatchModal();
}
btnCloseMatchModal.addEventListener('click', closeMatchModal);
btnCancelMatch.addEventListener('click', closeMatchModal);

function computeMatchScores(major, skills) {
  const majorHits = major ? findMajors(major) : [];
  const majorKws = [...new Set(majorHits.flatMap(m => m.kw))];
  const majorAliases = [...new Set(majorHits.flatMap(m => m.aliases).filter(a => a.length >= 4))];
  const rawMajorTokens = major
    ? major.toLowerCase().split(/[\s,/&]+/).filter(t => t.length > 2 && !['jurusan', 'prodi', 'fakultas', 'teknik', 'ilmu', 'pendidikan', 'sarjana'].includes(t))
    : [];
  const skillTokens = skills
    ? skills.toLowerCase().split(/[,;\n]+/).map(s => s.trim()).filter(s => s.length >= 2)
    : [];

  const scores = {};
  for (const job of allJobs) {
    const title = (job.title || '').toLowerCase();
    const reqText = Array.isArray(job.requirements) ? job.requirements.join(' ') : '';
    const body = `${job.description || ''} ${reqText}`.toLowerCase();
    const full = `${title} ${body}`;

    let pts = 0;

    // 1. Kecocokan jurusan (alias bahasa Indonesia/Inggris + kata kunci jabatan terkait)
    if (majorAliases.some(a => full.includes(a))) pts += 38;
    let titleKwHits = 0;
    let bodyKwHits = 0;
    for (const kw of majorKws) {
      if (matchesKeyword(title, kw)) titleKwHits++;
      else if (matchesKeyword(body, kw)) bodyKwHits++;
    }
    if (titleKwHits > 0) pts += Math.min(55, 34 + (titleKwHits - 1) * 10);
    if (bodyKwHits > 0) pts += Math.min(30, 18 + (bodyKwHits - 1) * 6);

    // Fallback kata mentah jika jurusan tidak ada di katalog
    if (majorHits.length === 0 && rawMajorTokens.length > 0) {
      for (const tok of rawMajorTokens) {
        if (title.includes(tok)) pts += 32;
        else if (body.includes(tok)) pts += 18;
      }
    }

    // 2. Kecocokan keahlian / skill
    if (skillTokens.length > 0) {
      let matchedSkills = 0;
      for (const sk of skillTokens) {
        if (matchesKeyword(title, sk)) { pts += 28; matchedSkills++; }
        else if (matchesKeyword(body, sk)) { pts += 20; matchedSkills++; }
      }
      if (matchedSkills === skillTokens.length) pts += 12;
    }

    if (pts > 0) {
      scores[job.id] = Math.min(98, Math.max(35, Math.round(pts)));
    }
  }
  matchScores = scores;
}

btnSubmitMatch.addEventListener('click', () => {
  const major = inputMajor.value.trim();
  const skills = inputSkills.value.trim();

  if (!major && !skills) {
    alert('Masukkan jurusan atau beberapa keahlian Anda.');
    return;
  }

  activeMatchProfile = { major, skills };
  computeMatchScores(major, skills);

  const labelParts = [major, skills].filter(Boolean);
  matchActiveBanner.style.display = 'flex';
  matchKeywordsLabel.textContent = labelParts.join(' • ');
  closeMatchModal();
  applyFilters();
});

btnResetMatch.addEventListener('click', () => {
  activeMatchProfile = null;
  matchScores = {};
  matchActiveBanner.style.display = 'none';
  applyFilters();
});

// Modal Close
function hideJobModal() {
  jobModal.style.display = 'none';
  unlockScroll('job');
}
function closeJobModal() {
  if (modalHistory === 'job') { history.back(); return; }
  hideJobModal();
}
btnCloseModal.addEventListener('click', closeJobModal);
window.addEventListener('click', (e) => {
  if (e.target === jobModal && window.innerWidth < 1024) closeJobModal();
  if (e.target === matchModal) closeMatchModal();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (window.innerWidth < 1024 && jobModal.style.display === 'flex') closeJobModal();
    if (matchModal.style.display === 'flex') closeMatchModal();
  }
});

// Android/browser back button closes the open modal instead of leaving the page
window.addEventListener('popstate', () => {
  modalHistory = null;
  if (matchModal.style.display === 'flex') hideMatchModal();
  if (window.innerWidth < 1024 && jobModal.style.display === 'flex') hideJobModal();
});

// Rotate phone / resize window: keep detail pane and modal state consistent
let wasDesktop = window.innerWidth >= 1024;
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop === wasDesktop) return;
    wasDesktop = isDesktop;
    if (!isDesktop) {
      if (jobModal.style.display === 'flex') {
        modalHistory = modalHistory === 'job' ? null : modalHistory;
        hideJobModal();
      }
    } else {
      unlockScroll('job');
      if (selectedJob) {
        jobModal.style.display = 'flex';
        jobModal.classList.remove('is-empty');
      } else if (!isSearchLoading) {
        renderJobs(filteredJobs);
      }
    }
  }, 150);
});
// Real-time SSE listener
function connectRealtimeEvents() {
  if (typeof EventSource === 'undefined') return;
  const evtSource = new EventSource('/api/events');

  evtSource.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload.type === 'jobs-updated') {
        if (payload.reason === 'live-search-portals' && searchInput.value.trim().length >= 3) {
          triggerLiveSearch(searchInput.value.trim());
        } else {
          loadJobs();
        }
        const span = btnSync.querySelector('span');
        if (span && !btnSync.disabled) {
          span.textContent = '✓ Live Update';
          setTimeout(() => { span.textContent = 'Sinkronkan'; }, 2500);
        }
      }
    } catch (e) {}
  };

  evtSource.onerror = () => {
    evtSource.close();
    setTimeout(connectRealtimeEvents, 5000);
  };
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  loadJobs();
  connectRealtimeEvents();
});
