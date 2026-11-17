// State
let allJobs = [];
let matchScores = {};
let selectedJob = null;
let monitoredChannels = null;

// DOM Elements
const jobGrid = document.getElementById('job-grid');
const emptyState = document.getElementById('empty-state');
const feedCount = document.getElementById('feed-count');
const searchInput = document.getElementById('search-input');
const btnClearSearch = document.getElementById('btn-clear-search');
const filterCategory = document.getElementById('filter-category');
const filterType = document.getElementById('filter-type');
const filterWorkMode = document.getElementById('filter-workmode');
const filterUserStatus = document.getElementById('filter-user-status');
const filterSource = document.getElementById('filter-source');
const btnResetFilters = document.getElementById('btn-reset-filters');

const btnSync = document.getElementById('btn-sync');
const crawlerDrawer = document.getElementById('crawler-drawer');
const crawlerLogs = document.getElementById('crawler-logs');
const btnCloseDrawer = document.getElementById('btn-close-drawer');

const statSources = document.getElementById('stat-sources');
const statTotalJobs = document.getElementById('stat-total-jobs');
const statLastSync = document.getElementById('stat-last-sync');

// Modals
const jobModal = document.getElementById('job-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnModalCloseFooter = document.getElementById('btn-modal-close-footer');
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

// Fetch and Load Initial Data
async function loadChannels() {
  try {
    const res = await fetch('/api/channels');
    monitoredChannels = await res.json();
    statSources.textContent = `Instagram • Facebook Groups • X/Twitter • Jobstreet • Glints • Kalibrr • Dealls • LinkedIn • BUMN & Kampus Merdeka`;
  } catch (e) {
    console.error('Failed loading channels', e);
  }
}

async function loadJobs() {
  try {
    const params = new URLSearchParams();
    if (searchInput.value.trim()) params.append('q', searchInput.value.trim());
    if (filterCategory.value !== 'All') params.append('category', filterCategory.value);
    if (filterType.value !== 'All') params.append('type', filterType.value);
    if (filterWorkMode.value !== 'All') params.append('workMode', filterWorkMode.value);
    if (filterSource && filterSource.value !== 'All') params.append('source', filterSource.value);

    const res = await fetch(`/api/jobs?${params.toString()}`);
    const data = await res.json();
    allJobs = data.jobs || [];

    // Filter by user application status on client side if set
    if (filterUserStatus.value !== 'All') {
      allJobs = allJobs.filter(j => j.userStatus === filterUserStatus.value);
    }

    // Apply Match Scoring sort if active
    if (Object.keys(matchScores).length > 0) {
      allJobs.sort((a, b) => (matchScores[b.id] || 0) - (matchScores[a.id] || 0));
    }

    renderJobs(allJobs);
    statTotalJobs.textContent = `${data.total || allJobs.length} Lowongan`;
  } catch (err) {
    console.error('Failed fetching jobs', err);
    feedCount.textContent = 'Gagal memuat';
  }
}

function getSourceBadgeClass(src) {
  const s = (src || '').toLowerCase();
  if (s.includes('instagram')) return 'badge-instagram';
  if (s.includes('facebook')) return 'badge-facebook';
  if (s.includes('twitter') || s.includes('x /') || s.includes('worksfess')) return 'badge-twitter';
  if (s.includes('jobstreet')) return 'badge-jobstreet';
  if (s.includes('glints')) return 'badge-glints';
  if (s.includes('kalibrr')) return 'badge-kalibrr';
  if (s.includes('dealls')) return 'badge-dealls';
  if (s.includes('linkedin')) return 'badge-linkedin';
  if (s.includes('bumn') || s.includes('magenta')) return 'badge-bumn';
  if (s.includes('kampus')) return 'badge-km';
  return 'badge-source';
}

function renderJobs(jobs) {
  feedCount.textContent = `${jobs.length} Ditemukan`;

  if (jobs.length === 0) {
    jobGrid.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';
  jobGrid.innerHTML = jobs.map(job => {
    const isIntern = job.type.toLowerCase().includes('magang') || job.type.toLowerCase().includes('intern');
    const badgeTypeClass = isIntern ? 'badge-intern' : 'badge-fresh';
    const matchScore = matchScores[job.id];
    const sourceClass = getSourceBadgeClass(job.source);

    // Format deadline
    const deadlineStr = job.deadline ? `Batas: ${job.deadline}` : 'Segera Ditutup';
    const reqPreview = (job.requirements && job.requirements.length > 0)
      ? job.requirements.slice(0, 2).map(r => `• ${r}`).join('<br>')
      : job.description;

    return `
      <div class="job-card" onclick="openJobDetail('${job.id}')">
        <div class="card-top">
          <div class="card-tags">
            <span class="badge ${badgeTypeClass}">${job.type}</span>
            <span class="badge badge-mode">${job.workMode}</span>
            <span class="badge ${sourceClass}">${job.source}</span>
            ${job.posterImage ? `<span class="badge badge-has-poster">📷 Poster Visual</span>` : ''}
            ${matchScore ? `<span class="badge badge-match">${matchScore}% Cocok</span>` : ''}
            ${job.userStatus && job.userStatus !== 'None' ? `<span class="user-status-pill status-${job.userStatus}">${translateStatus(job.userStatus)}</span>` : ''}
          </div>
          <h3 class="job-card-title">${job.title}</h3>
          <div class="job-card-company">${job.company}</div>
          
          <div class="card-details">
            <div class="card-details-item">
              <span>Lokasi</span>
              ${job.location}
            </div>
            <div class="card-details-item">
              <span>Gaji / Uang Saku</span>
              ${job.salary || 'Sesuai Standar'}
            </div>
          </div>

          <div class="card-reqs-preview">
            ${reqPreview}
          </div>
        </div>

        <div class="card-footer">
          <span class="deadline-indicator">${deadlineStr}</span>
          <span class="btn-text">Lihat Detail &rarr;</span>
        </div>
      </div>
    `;
  }).join('');
}

function translateStatus(st) {
  switch (st) {
    case 'Saved': return 'Tersimpan';
    case 'Applied': return 'Sudah Dilamar';
    case 'Interview': return 'Interview';
    case 'Offered': return 'Diterima';
    case 'Rejected': return 'Belum Lolos';
    default: return st;
  }
}

// Open Job Details Modal
window.openJobDetail = function(jobId) {
  selectedJob = allJobs.find(j => j.id === jobId);
  if (!selectedJob) return;

  document.getElementById('modal-title').textContent = selectedJob.title;
  document.getElementById('modal-company').textContent = selectedJob.company;
  document.getElementById('modal-type').textContent = selectedJob.type;
  document.getElementById('modal-workmode').textContent = selectedJob.workMode;
  document.getElementById('modal-source').textContent = selectedJob.source;
  document.getElementById('modal-location').textContent = selectedJob.location;
  document.getElementById('modal-salary').textContent = selectedJob.salary || 'Sesuai Standar';
  document.getElementById('modal-deadline').textContent = selectedJob.deadline || 'Segera';
  document.getElementById('modal-desc').textContent = selectedJob.description || 'Tidak ada deskripsi rinci.';

  // Poster Image Preview
  const posterWrap = document.getElementById('modal-poster-wrap');
  const posterImg = document.getElementById('modal-poster-img');
  if (selectedJob.posterImage) {
    posterImg.src = selectedJob.posterImage;
    posterWrap.style.display = 'block';
  } else {
    posterWrap.style.display = 'none';
  }

  // Source Verification Link
  const sourceNameEl = document.getElementById('modal-source-name');
  const sourceUrlEl = document.getElementById('modal-source-url');
  const sourceUrlTextEl = document.getElementById('modal-source-url-text');

  sourceNameEl.textContent = selectedJob.source || 'Portal Karir';
  const realUrl = selectedJob.sourceUrl || selectedJob.applyUrl || '#';
  sourceUrlEl.href = realUrl;
  sourceUrlTextEl.textContent = realUrl.length > 50 ? realUrl.substring(0, 48) + '...' : realUrl;

  // Render Requirements List
  const reqsUl = document.getElementById('modal-reqs');
  reqsUl.innerHTML = (selectedJob.requirements || []).map(r => `<li>${r}</li>`).join('');

  // Update Tracker Select
  modalTrackSelect.value = selectedJob.userStatus || 'None';

  // Apply Link
  btnModalApply.href = selectedJob.applyUrl || '#';
  if (selectedJob.applyEmail) {
    btnModalApply.textContent = `Kirim Email ke ${selectedJob.applyEmail}`;
    btnModalApply.href = `mailto:${selectedJob.applyEmail}?subject=${encodeURIComponent(`Lamaran Posisi: ${selectedJob.title} - [Nama Anda]`)}`;
  } else {
    btnModalApply.innerHTML = 'Buka Tautan Resmi / Lamar Sekarang &rarr;';
  }

  // Pre-fill cold email draft
  generateColdEmail(selectedJob);

  jobModal.style.display = 'flex';
};

function generateColdEmail(job) {
  const emailDraft = `Yth. Tim Rekrutmen ${job.company},

Perkenalkan saya [Nama Lengkap Anda], lulusan baru dari [Nama Universitas / Jurusan]. 

Melalui informasi lowongan yang saya dapatkan untuk posisi ${job.title}, saya tertarik untuk mengajukan diri dan berkontribusi secara langsung di ${job.company}. 

Berdasarkan kualifikasi yang dicari, saya memiliki pemahaman di bidang ini, terbiasa beradaptasi dengan cepat, serta disiplin dalam berkolaborasi tim. Bersama email ini saya lampirkan berkas Curriculum Vitae (CV) dan portofolio untuk pertimbangan Bapak/Ibu lebih lanjut.

Besar harapan saya untuk berdiskusi lebih lanjut dalam tahap wawancara. Terima kasih atas perhatian dan kesempatan yang diberikan.

Hormat saya,
[Nama Anda]
[No. WhatsApp / HP]
[Tautan Profil LinkedIn / Portofolio]`;

  emailTemplateText.value = emailDraft;
}

// Copy Email Draft
btnCopyEmail.addEventListener('click', () => {
  navigator.clipboard.writeText(emailTemplateText.value);
  btnCopyEmail.textContent = 'Berhasil Disalin!';
  setTimeout(() => { btnCopyEmail.textContent = 'Salin Draf Email'; }, 2000);
});

// Update Application Status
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
    loadJobs();
  } catch (err) {
    console.error('Failed updating tracker', err);
  }
});

// Sync / Crawler Trigger
btnSync.addEventListener('click', async () => {
  crawlerDrawer.classList.add('open');
  crawlerLogs.innerHTML = `
    <div class="log-line text-muted">[${new Date().toLocaleTimeString('id-ID')}] Memulai pengecekan sumber background...</div>
    <div class="log-line text-muted">[INFO] Menghubungkan ke 3 Channel Telegram, 3 Akun IG Karir, dan 3 API Portal...</div>
  `;

  btnSync.disabled = true;
  btnSync.querySelector('span').textContent = 'Memindai...';

  try {
    const res = await fetch('/api/sync', { method: 'POST' });
    const result = await res.json();

    // Animate logs
    for (const line of result.logs || []) {
      const div = document.createElement('div');
      div.className = 'log-line';
      if (line.includes('[NEW]')) div.style.color = '#4ade80';
      if (line.includes('[SKIP]')) div.style.color = '#f87171';
      div.textContent = line;
      crawlerLogs.appendChild(div);
      crawlerLogs.scrollTop = crawlerLogs.scrollHeight;
      await new Promise(r => setTimeout(r, 120));
    }

    statLastSync.textContent = new Date().toLocaleTimeString('id-ID');
    await loadJobs();
  } catch (err) {
    const errDiv = document.createElement('div');
    errDiv.className = 'log-line';
    errDiv.style.color = '#f87171';
    errDiv.textContent = `[ERROR] Gagal sinkronisasi: ${err.message}`;
    crawlerLogs.appendChild(errDiv);
  } finally {
    btnSync.disabled = false;
    btnSync.querySelector('span').textContent = 'Sinkronisasi Data Baru';
  }
});

btnCloseDrawer.addEventListener('click', () => {
  crawlerDrawer.classList.remove('open');
});

// Match Skills Modal
btnMatchModal.addEventListener('click', () => {
  matchModal.style.display = 'flex';
});

function closeMatchModal() {
  matchModal.style.display = 'none';
}

btnCloseMatchModal.addEventListener('click', closeMatchModal);
btnCancelMatch.addEventListener('click', closeMatchModal);

btnSubmitMatch.addEventListener('click', async () => {
  const major = inputMajor.value.trim();
  const skills = inputSkills.value.trim();

  if (!major && !skills) {
    alert('Silakan masukkan jurusan atau beberapa keahlian Anda.');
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
    matchKeywordsLabel.textContent = `Jurusan "${major || '-'}", Keahlian: "${skills || '-'}"`;
    closeMatchModal();
    loadJobs();
  } catch (err) {
    alert('Gagal mencocokkan kualifikasi.');
  } finally {
    btnSubmitMatch.textContent = 'Hitung Skor Kecocokan';
    btnSubmitMatch.disabled = false;
  }
});

btnResetMatch.addEventListener('click', () => {
  matchScores = {};
  matchActiveBanner.style.display = 'none';
  loadJobs();
});

// Close Modals
function closeJobModal() {
  jobModal.style.display = 'none';
}
btnCloseModal.addEventListener('click', closeJobModal);
btnModalCloseFooter.addEventListener('click', closeJobModal);

window.addEventListener('click', (e) => {
  if (e.target === jobModal) closeJobModal();
  if (e.target === matchModal) closeMatchModal();
});

// Search & Filter Listeners
let searchDebounce;
searchInput.addEventListener('input', () => {
  btnClearSearch.style.display = searchInput.value ? 'block' : 'none';
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(loadJobs, 250);
});

btnClearSearch.addEventListener('click', () => {
  searchInput.value = '';
  btnClearSearch.style.display = 'none';
  loadJobs();
});

filterCategory.addEventListener('change', loadJobs);
filterType.addEventListener('change', loadJobs);
filterWorkMode.addEventListener('change', loadJobs);
filterUserStatus.addEventListener('change', loadJobs);
if (filterSource) filterSource.addEventListener('change', loadJobs);

btnResetFilters.addEventListener('click', () => {
  searchInput.value = '';
  btnClearSearch.style.display = 'none';
  filterCategory.value = 'All';
  filterType.value = 'All';
  filterWorkMode.value = 'All';
  filterUserStatus.value = 'All';
  if (filterSource) filterSource.value = 'All';
  loadJobs();
});

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  loadChannels();
  loadJobs();
});
