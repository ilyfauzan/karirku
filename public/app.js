// State
let baseJobs = [];
let allJobs = [];
let filteredJobs = [];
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
async function loadJobs(opts = {}) {
  try {
    const res = await fetch('/api/jobs');
    const data = await res.json();
    baseJobs = data.jobs || [];
    applyFilters({ preservePage: !!opts.preservePage });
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

// Searchable Dropdown untuk Semua Kota & Semua Jurusan
const searchableSelectSyncs = [];
function syncSearchableSelects() {
  searchableSelectSyncs.forEach(fn => fn());
}

function initSearchableSelect(selectEl, opts = {}) {
  if (!selectEl || !selectEl.parentNode) return;
  const {
    title = 'Pilih',
    placeholder = 'Cari...',
    getAliases = () => []
  } = opts;

  // Build flat + grouped option index from <select>
  const items = [];
  Array.from(selectEl.children).forEach(child => {
    if (child.tagName === 'OPTION') {
      items.push({ value: child.value, label: child.textContent.trim(), group: '' });
    } else if (child.tagName === 'OPTGROUP') {
      const groupName = child.label || '';
      Array.from(child.children).forEach(opt => {
        const aliases = getAliases(opt.value) || [];
        items.push({
          value: opt.value,
          label: opt.textContent.trim(),
          group: groupName,
          searchText: `${opt.textContent} ${groupName} ${aliases.join(' ')}`.toLowerCase()
        });
      });
    }
  });
  items.forEach(it => {
    if (!it.searchText) it.searchText = `${it.label} ${it.group}`.toLowerCase();
  });

  // Hide native select & insert styled trigger button
  const origClass = selectEl.className;
  selectEl.classList.add('ss-native-hidden');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = `${origClass} ss-trigger`;
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-label', selectEl.getAttribute('aria-label') || title);

  const labelSpan = document.createElement('span');
  labelSpan.className = 'ss-trigger-label';
  trigger.appendChild(labelSpan);
  selectEl.parentNode.insertBefore(trigger, selectEl.nextSibling);

  function syncTrigger() {
    const found = items.find(i => i.value === selectEl.value) || items[0];
    labelSpan.textContent = found ? found.label : '';
    trigger.classList.toggle('is-selected', selectEl.value !== 'All');
  }
  syncTrigger();
  searchableSelectSyncs.push(syncTrigger);

  let backdrop = null;
  let popover = null;
  let searchEl = null;
  let clearBtn = null;
  let listEl = null;
  let activeIdx = -1;
  let visibleOptions = [];

  function positionPopover() {
    if (!popover || window.innerWidth <= 640) return;
    const rect = trigger.getBoundingClientRect();
    const minW = Math.max(rect.width, 260);
    const maxW = Math.min(440, window.innerWidth - 24);
    const width = Math.min(Math.max(minW, rect.width), maxW);
    let left = rect.left;
    if (left + width > window.innerWidth - 12) left = window.innerWidth - width - 12;
    if (left < 12) left = 12;

    const spaceBelow = window.innerHeight - rect.bottom - 14;
    const spaceAbove = rect.top - 14;
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
    popover.style.width = `${width}px`;
    popover.style.left = `${left}px`;
    if (openUp) {
      popover.style.top = 'auto';
      popover.style.bottom = `${window.innerHeight - rect.top + 6}px`;
      popover.style.maxHeight = `${Math.min(360, spaceAbove)}px`;
    } else {
      popover.style.bottom = 'auto';
      popover.style.top = `${rect.bottom + 6}px`;
      popover.style.maxHeight = `${Math.min(360, spaceBelow)}px`;
    }
  }

  function closePopover() {
    if (backdrop) { backdrop.remove(); backdrop = null; }
    if (popover) { popover.remove(); popover = null; }
    trigger.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    window.removeEventListener('resize', positionPopover);
    window.removeEventListener('scroll', positionPopover, true);
    document.removeEventListener('keydown', onDocKeydown);
  }

  function selectValue(val) {
    const changed = selectEl.value !== val;
    selectEl.value = val;
    syncTrigger();
    closePopover();
    if (changed) selectEl.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function renderList(rawQuery) {
    const q = (rawQuery || '').trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const matched = items.filter(it => {
      if (!tokens.length) return true;
      if (it.value === 'All') return it.searchText.includes(q);
      return tokens.every(t => it.searchText.includes(t));
    });

    listEl.innerHTML = '';
    visibleOptions = [];
    activeIdx = -1;

    if (!matched.length) {
      listEl.innerHTML = `<div class="ss-empty">Tidak ditemukan untuk "${escapeHtml(rawQuery)}"</div>`;
      return;
    }

    let lastGroup = null;
    const frag = document.createDocumentFragment();
    matched.forEach(it => {
      if (it.group && it.group !== lastGroup) {
        lastGroup = it.group;
        const gl = document.createElement('div');
        gl.className = 'ss-group-label';
        gl.textContent = it.group;
        frag.appendChild(gl);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ss-option' + (it.value === selectEl.value ? ' is-selected' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(it.value === selectEl.value));
      btn.innerHTML = `<span>${escapeHtml(it.label)}</span>` + (it.value === selectEl.value
        ? `<svg class="ss-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
        : '');
      btn.addEventListener('click', () => selectValue(it.value));
      frag.appendChild(btn);
      visibleOptions.push({ btn, value: it.value });
    });
    listEl.appendChild(frag);
  }

  function setActive(idx) {
    if (!visibleOptions.length) return;
    if (activeIdx >= 0 && visibleOptions[activeIdx]) visibleOptions[activeIdx].btn.classList.remove('is-active');
    activeIdx = (idx + visibleOptions.length) % visibleOptions.length;
    const target = visibleOptions[activeIdx].btn;
    target.classList.add('is-active');
    target.scrollIntoView({ block: 'nearest' });
  }

  function onDocKeydown(e) {
    if (!popover) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closePopover();
      trigger.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(activeIdx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(activeIdx <= 0 ? visibleOptions.length - 1 : activeIdx - 1);
    } else if (e.key === 'Enter' && document.activeElement === searchEl) {
      e.preventDefault();
      const pick = activeIdx >= 0 ? visibleOptions[activeIdx] : visibleOptions[0];
      if (pick) selectValue(pick.value);
    }
  }

  function openPopover() {
    // Close any other open searchable select first
    document.querySelectorAll('.ss-backdrop').forEach(el => el.click());

    backdrop = document.createElement('div');
    backdrop.className = 'ss-backdrop';
    backdrop.addEventListener('click', closePopover);

    popover = document.createElement('div');
    popover.className = 'ss-popover';
    popover.setAttribute('role', 'dialog');
    popover.setAttribute('aria-label', title);
    popover.innerHTML = `
      <div class="ss-sheet-head">
        <span class="ss-sheet-title">${escapeHtml(title)}</span>
        <button type="button" class="ss-sheet-close" aria-label="Tutup">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="ss-search-box">
        <svg class="ss-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" class="ss-search-input" placeholder="${escapeHtml(placeholder)}" autocomplete="off" aria-label="${escapeHtml(placeholder)}">
        <button type="button" class="ss-search-clear" aria-label="Hapus kata kunci">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="ss-list" role="listbox"></div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(popover);

    searchEl = popover.querySelector('.ss-search-input');
    clearBtn = popover.querySelector('.ss-search-clear');
    listEl = popover.querySelector('.ss-list');
    popover.querySelector('.ss-sheet-close').addEventListener('click', closePopover);

    searchEl.addEventListener('input', () => {
      clearBtn.style.display = searchEl.value ? 'inline-flex' : 'none';
      renderList(searchEl.value);
    });
    clearBtn.addEventListener('click', () => {
      searchEl.value = '';
      clearBtn.style.display = 'none';
      renderList('');
      searchEl.focus();
    });

    renderList('');
    positionPopover();
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');

    window.addEventListener('resize', positionPopover);
    window.addEventListener('scroll', positionPopover, true);
    document.addEventListener('keydown', onDocKeydown);

    // Focus search input automatically on desktop; on mobile let user tap or focus gently
    setTimeout(() => { if (searchEl) searchEl.focus(); }, 40);
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (popover) closePopover();
    else openPopover();
  });
}

initSearchableSelect(filterCity, {
  title: 'Pilih Kota',
  placeholder: 'Cari kota atau provinsi...',
  getAliases: (val) => (CITY_BY_VALUE[val] && CITY_BY_VALUE[val].aliases) || []
});
initSearchableSelect(filterMajor, {
  title: 'Pilih Jurusan',
  placeholder: 'Cari jurusan...',
  getAliases: (val) => (MAJOR_BY_ID[val] && MAJOR_BY_ID[val].aliases) || []
});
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

function buildScopedJobs(liveSet, majorLiveSet) {
  const allowedUrls = new Set();
  if (liveSet) liveSet.forEach(u => allowedUrls.add(u));
  if (majorLiveSet) majorLiveSet.forEach(u => allowedUrls.add(u));

  const pool = baseJobs.slice();
  if (allowedUrls.size === 0) return pool;

  const idxByUrl = new Map();
  pool.forEach((j, i) => { if (j.sourceUrl) idxByUrl.set(j.sourceUrl, i); });
  const extra = [];
  allowedUrls.forEach(url => {
    const job = liveStore.get(url);
    if (!job) return;
    const idx = idxByUrl.get(url);
    if (idx !== undefined) {
      pool[idx] = { ...pool[idx], ...job };
    } else {
      extra.push(job);
    }
  });
  return extra.length ? [...extra, ...pool] : pool;
}

// Apply Client-Side Filtering
function applyFilters(opts = {}) {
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

  // Only include live-fetched jobs belonging to the CURRENT query/major (prevents previous search results from leaking)
  allJobs = buildScopedJobs(liveSet, majorLiveSet);

  filteredJobs = allJobs.filter(job => {
    const reqText = Array.isArray(job.requirements) ? job.requirements.join(' ') : '';
    const titleDesc = `${job.title} ${job.description || ''} ${reqText}`.toLowerCase();
    const titleCompanyLoc = `${job.title} ${job.company} ${job.location}`.toLowerCase();
    const haystack = `${job.title} ${job.company} ${job.location} ${job.description || ''} ${reqText}`.toLowerCase();

    // Search query (direct exact phrase, live-fetched match for THIS query, major aliases, or token match on title/company/location)
    if (query && !isAllMajorsQuery) {
      const directMatch = haystack.includes(query);
      const liveMatch = !!(liveSet && liveSet.has(job.sourceUrl));
      const aliasMatch = !(liveSet && liveSet.size > 0) && aliasHits.some(m =>
        m.kw.some(kw => matchesKeyword(titleDesc, kw)) ||
        m.aliases.some(a => a.length >= 5 && titleDesc.includes(a))
      );
      const tokenMatch = meaningfulTokens.length > 0 && meaningfulTokens.every(tok => titleCompanyLoc.includes(tok));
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

  if (!opts.preservePage) currentPage = 1;
  updateFilterBadge();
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
    const shortSource = escapeHtml(getShortSource(job.source));
    const cleanLoc = escapeHtml(job.location ? job.location.split('/')[0].trim() : 'Indonesia');
    const selected = selectedJob && selectedJob.id === job.id ? ' selected' : '';
    const safeId = escapeHtml(job.id);

    return `
      <article class="job-item${selected}" data-id="${safeId}">
        <div class="job-main">
          <h3 class="job-title">${escapeHtml(job.title)}</h3>
          <div class="job-company-name">${escapeHtml(job.company)}</div>
          <div class="job-tags">
            <span class="tag tag-outline">${cleanLoc}</span>
            <span class="tag tag-outline">${shortSource}</span>
          </div>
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
  const modalTypeEl = document.getElementById('modal-type');
  if (modalTypeEl) modalTypeEl.style.display = 'none';
  document.getElementById('modal-source-badge').textContent = getShortSource(selectedJob.source);
  document.getElementById('modal-location').textContent = selectedJob.location;
  document.getElementById('modal-deadline').textContent = selectedJob.deadline || 'Segera';
  const modalModeEl = document.getElementById('modal-mode');
  if (modalModeEl) modalModeEl.style.display = 'none';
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

// Sync Crawler Trigger (if button exists)
if (btnSync) {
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
        span.textContent = 'Perbarui';
      }, 2000);
    }
  });
}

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
let livePollTimer;
let searchSeq = 0;

async function triggerLiveSearch(query, attempt = 0) {
  query = (query || '').trim();
  if (!query || query.length < 3) return;
  const qKey = normQ(query);
  if (attempt === 0) clearTimeout(livePollTimer);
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
      urlSet.add(j.sourceUrl);
      liveStore.set(j.sourceUrl, j);
    });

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
      applyFilters({ preservePage: attempt > 0 });
    }

    if (retryLater && stillOnQuery) {
      if (!keepBlockingLoader) {
        feedCount.textContent = `${filteredJobs.length} lowongan • memuat Glints & Jobstreet...`;
      }
      clearTimeout(livePollTimer);
      livePollTimer = setTimeout(() => {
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
  clearTimeout(livePollTimer);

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
    } else {
      applyFilters();
    }
  }
});

const btnSearchSubmit = document.getElementById('btn-search-submit');
if (btnSearchSubmit) {
  btnSearchSubmit.addEventListener('click', () => {
    const val = searchInput.value.trim();
    clearTimeout(searchDebounce);
    clearTimeout(liveSearchDebounce);
    if (val.length >= 3) {
      triggerLiveSearch(val);
    } else {
      applyFilters();
    }
    searchInput.blur();
  });
}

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
  syncSearchableSelects();
  setPill('all');
  applyFilters();
});

// Filter Modal / Drawer
const filterModalEl = document.getElementById('filter-modal');
const btnToggleFilter = document.getElementById('btn-toggle-filter');
const btnCloseFilter = document.getElementById('btn-close-filter');
const btnApplyFilter = document.getElementById('btn-apply-filter');
const filterActiveBadge = document.getElementById('filter-active-badge');

function updateFilterBadge() {
  if (!filterActiveBadge) return;
  let count = 0;
  if (filterCity && filterCity.value !== 'All') count++;
  if (filterMajor && filterMajor.value !== 'All') count++;
  if (currentPillFilter !== 'all') count++;
  filterActiveBadge.textContent = String(count);
  filterActiveBadge.style.display = count > 0 ? 'inline-flex' : 'none';
  if (btnToggleFilter) btnToggleFilter.classList.toggle('has-active', count > 0);
}

function openFilterModal() {
  if (!filterModalEl) return;
  filterModalEl.style.display = 'flex';
  if (btnToggleFilter) btnToggleFilter.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeFilterModal() {
  if (!filterModalEl) return;
  filterModalEl.style.display = 'none';
  if (btnToggleFilter) btnToggleFilter.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

if (btnToggleFilter) btnToggleFilter.addEventListener('click', openFilterModal);
if (btnCloseFilter) btnCloseFilter.addEventListener('click', closeFilterModal);
if (btnApplyFilter) btnApplyFilter.addEventListener('click', closeFilterModal);
if (filterModalEl) {
  filterModalEl.addEventListener('click', (e) => {
    if (e.target === filterModalEl) closeFilterModal();
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && filterModalEl && filterModalEl.style.display === 'flex') {
    if (document.querySelector('.ss-popover')) return;
    closeFilterModal();
  }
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
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (window.innerWidth < 1024 && jobModal.style.display === 'flex') closeJobModal();
  }
});

// Android/browser back button closes the open modal instead of leaving the page
window.addEventListener('popstate', () => {
  modalHistory = null;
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
        if (payload.reason === 'live-search') {
          // Ditangani langsung oleh hasil fetch triggerLiveSearch agar tidak memuat ulang dua kali
          return;
        }
        if (payload.reason === 'live-search-portals' && searchInput.value.trim().length >= 3) {
          // Update diam-diam di background (attempt = 1) tanpa menampilkan ulang loading bar dan tanpa reset halaman
          if (!isSearchLoading) triggerLiveSearch(searchInput.value.trim(), 1);
        } else {
          loadJobs({ preservePage: true });
        }
        if (btnSync && !btnSync.disabled) {
          const span = btnSync.querySelector('span');
          if (span) {
            span.textContent = '✓ Terbaru';
            setTimeout(() => { span.textContent = 'Perbarui'; }, 2500);
          }
        }
      }
    } catch (e) {}
  };

  evtSource.onerror = () => {
    evtSource.close();
    setTimeout(connectRealtimeEvents, 5000);
  };
}

// Header menyatu dengan hero di posisi paling atas, frosted gelap saat scroll di dalam hero, lalu solid hitam di area putih
const siteHeaderEl = document.getElementById('site-header');
const topBannerEl = document.getElementById('top-banner');
function syncHeaderBackground() {
  if (!siteHeaderEl || !topBannerEl) return;
  const headerH = siteHeaderEl.offsetHeight || 58;
  const bannerBottom = topBannerEl.getBoundingClientRect().bottom;
  const pastBanner = bannerBottom <= headerH + 2;
  const inMidHero = !pastBanner && window.scrollY > 6;
  siteHeaderEl.classList.toggle('is-scrolled', pastBanner);
  siteHeaderEl.classList.toggle('is-mid', inMidHero);
}
window.addEventListener('scroll', syncHeaderBackground, { passive: true });
window.addEventListener('resize', syncHeaderBackground, { passive: true });

// Dark / Light Theme Toggle
const btnThemeToggle = document.getElementById('btn-theme-toggle');
function applyTheme(theme) {
  const isDark = theme === 'dark';
  if (isDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  if (btnThemeToggle) {
    btnThemeToggle.setAttribute('aria-label', isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
    btnThemeToggle.setAttribute('title', isDark ? 'Mode Terang' : 'Mode Gelap');
  }
  try { localStorage.setItem('karirku_theme', isDark ? 'dark' : 'light'); } catch (e) {}
}
if (btnThemeToggle) {
  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  btnThemeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  syncHeaderBackground();
  loadJobs();
  connectRealtimeEvents();
});
