// State
let allJobs = [];
let filteredJobs = [];
let matchScores = {};
let selectedJob = null;
let currentPillFilter = 'all';

// DOM Elements
const jobGrid = document.getElementById('job-grid');
const emptyState = document.getElementById('empty-state');
const feedCount = document.getElementById('feed-count');
const searchInput = document.getElementById('search-input');
const btnClearSearch = document.getElementById('btn-clear-search');
const filterUserStatus = document.getElementById('filter-user-status');
const btnResetFilters = document.getElementById('btn-reset-filters');
const filterPillsContainer = document.getElementById('filter-pills');

const btnSync = document.getElementById('btn-sync');
const crawlerDrawer = document.getElementById('crawler-drawer');
const crawlerLogs = document.getElementById('crawler-logs');
const btnCloseDrawer = document.getElementById('btn-close-drawer');

// Modals
const jobModal = document.getElementById('job-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnModalApply = document.getElementById('btn-modal-apply');
const modalTrackSelect = document.getElementById('modal-track-select');
const btnCopyEmail = document.getElementById('btn-copy-email');
const emailTemplateText = document.getElementById('email-template-text');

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
  if (s.includes('facebook')) return 'Facebook';
  if (s.includes('twitter') || s.includes('x /')) return 'Twitter / X';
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
    applyFilters();
  } catch (err) {
    console.error('Failed fetching jobs', err);
    feedCount.textContent = 'Gagal memuat';
  }
}

// Apply Client-Side Filtering
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const userStatus = filterUserStatus.value;

  filteredJobs = allJobs.filter(job => {
    // Search query
    if (query) {
      const matchSearch = 
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query);
      if (!matchSearch) return false;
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

  // Sort by match score if active
  if (Object.keys(matchScores).length > 0) {
    filteredJobs.sort((a, b) => (matchScores[b.id] || 0) - (matchScores[a.id] || 0));
  }

  renderJobs(filteredJobs);
}

// Render Clean Rows
function renderJobs(jobs) {
  feedCount.textContent = `${jobs.length} lowongan`;

  if (jobs.length === 0) {
    jobGrid.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';
  jobGrid.innerHTML = jobs.map(job => {
    const isIntern = job.type.toLowerCase().includes('magang') || job.type.toLowerCase().includes('intern');
    const typeLabel = isIntern ? 'Magang' : 'Fresh Grad';
    const typeClass = isIntern ? 'tag-blue' : 'tag-gray';
    const initials = getCompanyInitials(job.company);
    const shortSource = getShortSource(job.source);
    const matchScore = matchScores[job.id];

    // Clean single-line meta: Company · City · Salary
    const cleanSalary = job.salary ? job.salary.replace(' / bln', '').replace('Kompetitif (Standar Industri)', 'Kompetitif') : '';
    const cleanLoc = job.location ? job.location.split('/')[0].trim() : 'Indonesia';

    return `
      <div class="job-item" onclick="openJobDetail('${job.id}')">
        <div class="job-left">
          <div class="company-avatar">${initials}</div>
          <div class="job-info">
            <h3 class="job-title">${job.title}</h3>
            <div class="job-sub">
              <span>${job.company}</span>
              <span class="dot-separator">•</span>
              <span>${cleanLoc}</span>
              ${cleanSalary ? `<span class="dot-separator">•</span><span>${cleanSalary}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="job-right">
          ${matchScore ? `<span class="tag tag-match">${matchScore}% Cocok</span>` : ''}
          <span class="tag ${typeClass}">${typeLabel}</span>
          <span class="tag tag-source">${shortSource}</span>
          ${job.userStatus && job.userStatus !== 'None' ? `<span class="status-pill status-${job.userStatus}">${translateStatus(job.userStatus)}</span>` : ''}
        </div>
      </div>
    `;
  }).join('');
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
  document.getElementById('modal-workmode').textContent = selectedJob.workMode;
  document.getElementById('modal-source-badge').textContent = getShortSource(selectedJob.source);
  document.getElementById('modal-location').textContent = selectedJob.location;
  document.getElementById('modal-salary').textContent = selectedJob.salary || 'Sesuai Standar';
  document.getElementById('modal-deadline').textContent = selectedJob.deadline || 'Segera';
  document.getElementById('modal-desc').textContent = selectedJob.description || 'Tidak ada deskripsi rinci.';

  // Poster Image Preview (clean)
  const posterWrap = document.getElementById('modal-poster-wrap');
  const posterImg = document.getElementById('modal-poster-img');
  if (selectedJob.posterImage) {
    posterImg.src = selectedJob.posterImage;
    posterWrap.style.display = 'block';
  } else {
    posterWrap.style.display = 'none';
  }

  // Source Row Link
  const sourceNameEl = document.getElementById('modal-source-name');
  const sourceUrlEl = document.getElementById('modal-source-url');
  const targetUrl = selectedJob.sourceUrl || selectedJob.applyUrl || '#';
  sourceUrlEl.href = targetUrl;
  try {
    const host = new URL(targetUrl).hostname.replace('www.', '');
    sourceNameEl.textContent = `${selectedJob.source} • ${host}`;
  } catch(e) {
    sourceNameEl.textContent = selectedJob.source;
  }

  // Requirements List
  const reqsUl = document.getElementById('modal-reqs');
  reqsUl.innerHTML = (selectedJob.requirements || []).map(r => `<li>${r}</li>`).join('');

  // Status Selector
  modalTrackSelect.value = selectedJob.userStatus || 'None';

  // Apply Action Button
  btnModalApply.href = selectedJob.applyUrl || selectedJob.sourceUrl || '#';
  if (selectedJob.applyEmail) {
    btnModalApply.textContent = `Kirim Lamaran ke ${selectedJob.applyEmail} ↗`;
    btnModalApply.href = `mailto:${selectedJob.applyEmail}?subject=${encodeURIComponent(`Lamaran: ${selectedJob.title} - [Nama Anda]`)}`;
  } else {
    btnModalApply.innerHTML = 'Buka Tautan Resmi / Lamar Sekarang &rarr;';
  }

  // Generate Email Draft
  generateColdEmail(selectedJob);

  jobModal.style.display = 'flex';
};

function generateColdEmail(job) {
  const emailDraft = `Yth. Tim Rekrutmen ${job.company},

Perkenalkan saya [Nama Lengkap Anda], lulusan baru dari [Nama Universitas / Jurusan]. Melalui informasi yang saya peroleh untuk posisi ${job.title}, saya bermaksud mengajukan diri untuk berkontribusi secara langsung.

Bersama email ini saya lampirkan CV dan portofolio untuk pertimbangan Bapak/Ibu. Besar harapan saya untuk berdiskusi lebih lanjut dalam tahap wawancara.

Hormat saya,
[Nama Anda] - [Nomor Kontak / LinkedIn]`;

  emailTemplateText.value = emailDraft;
}

// Copy Cold Email
btnCopyEmail.addEventListener('click', () => {
  navigator.clipboard.writeText(emailTemplateText.value);
  btnCopyEmail.textContent = 'Disalin!';
  setTimeout(() => { btnCopyEmail.textContent = 'Salin Teks'; }, 1800);
});

// Update Status from Modal
modalTrackSelect.addEventListener('change', async (e) => {
  if (!selectedJob) return;
  const newStatus = e.target.value;
  selectedJob.userStatus = newStatus;

  try {
    await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId: selectedJob.id, status: newStatus })
    });
    applyFilters();
  } catch (err) {
    console.error('Failed updating tracker', err);
  }
});

// Sync Crawler Trigger
btnSync.addEventListener('click', async () => {
  crawlerDrawer.classList.add('open');
  crawlerLogs.innerHTML = `<div>[${new Date().toLocaleTimeString('id-ID')}] Memeriksa pembaruan portal & medsos...</div>`;

  btnSync.disabled = true;
  btnSync.querySelector('span').textContent = 'Memindai...';

  try {
    const res = await fetch('/api/sync', { method: 'POST' });
    const result = await res.json();

    for (const line of result.logs || []) {
      const div = document.createElement('div');
      div.textContent = line;
      crawlerLogs.appendChild(div);
      crawlerLogs.scrollTop = crawlerLogs.scrollHeight;
      await new Promise(r => setTimeout(r, 100));
    }

    await loadJobs();
  } catch (err) {
    const errDiv = document.createElement('div');
    errDiv.textContent = `[ERROR] Gagal sinkronisasi: ${err.message}`;
    crawlerLogs.appendChild(errDiv);
  } finally {
    btnSync.disabled = false;
    btnSync.querySelector('span').textContent = 'Sinkronkan';
  }
});

btnCloseDrawer.addEventListener('click', () => {
  crawlerDrawer.classList.remove('open');
});

// Quick Pill Filtering
filterPillsContainer.addEventListener('click', (e) => {
  const pill = e.target.closest('.pill');
  if (!pill) return;

  filterPillsContainer.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  pill.classList.add('active');
  currentPillFilter = pill.getAttribute('data-filter');
  applyFilters();
});

// Search Listeners
let searchDebounce;
searchInput.addEventListener('input', () => {
  btnClearSearch.style.display = searchInput.value ? 'block' : 'none';
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(applyFilters, 200);
});

btnClearSearch.addEventListener('click', () => {
  searchInput.value = '';
  btnClearSearch.style.display = 'none';
  applyFilters();
});

filterUserStatus.addEventListener('change', applyFilters);

btnResetFilters.addEventListener('click', () => {
  searchInput.value = '';
  btnClearSearch.style.display = 'none';
  filterUserStatus.value = 'All';
  currentPillFilter = 'all';
  filterPillsContainer.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  filterPillsContainer.querySelector('[data-filter="all"]').classList.add('active');
  applyFilters();
});

// Profile Match Modal
btnMatchModal.addEventListener('click', () => { matchModal.style.display = 'flex'; });
function closeMatchModal() { matchModal.style.display = 'none'; }
btnCloseMatchModal.addEventListener('click', closeMatchModal);
btnCancelMatch.addEventListener('click', closeMatchModal);

btnSubmitMatch.addEventListener('click', async () => {
  const major = inputMajor.value.trim();
  const skills = inputSkills.value.trim();

  if (!major && !skills) {
    alert('Masukkan jurusan atau beberapa keahlian Anda.');
    return;
  }

  btnSubmitMatch.textContent = 'Menghitung...';
  btnSubmitMatch.disabled = true;

  try {
    const res = await fetch('/api/match-cv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ major, userSkills: skills })
    });
    const data = await res.json();
    
    matchScores = {};
    (data.results || []).forEach(item => {
      matchScores[item.id] = item.matchScore;
    });

    matchActiveBanner.style.display = 'flex';
    matchKeywordsLabel.textContent = `"${major || skills}"`;
    closeMatchModal();
    applyFilters();
  } catch (err) {
    alert('Gagal mencocokkan profil.');
  } finally {
    btnSubmitMatch.textContent = 'Terapkan Pencocokan';
    btnSubmitMatch.disabled = false;
  }
});

btnResetMatch.addEventListener('click', () => {
  matchScores = {};
  matchActiveBanner.style.display = 'none';
  applyFilters();
});

// Modal Close
function closeJobModal() { jobModal.style.display = 'none'; }
btnCloseModal.addEventListener('click', closeJobModal);
window.addEventListener('click', (e) => {
  if (e.target === jobModal) closeJobModal();
  if (e.target === matchModal) closeMatchModal();
});

// Init
document.addEventListener('DOMContentLoaded', loadJobs);
