/**
 * AI Extractor & Normalizer Engine
 * Mengubah raw text/caption/poster dump menjadi structured job data
 * Dilengkapi Anti-Spam Filter (menolak seminar berbayar, paid promote, dsb.)
 */

const SPAM_KEYWORDS = [
  'paid promote', 'webinar berbayar', 'slot terbatas daftar sekarang',
  'jual follower', 'investasi bodong', 'pinjol', 'bimbingan skripsi berbayar'
];

function isLegitimateJob(rawText) {
  const lower = rawText.toLowerCase();
  for (const spam of SPAM_KEYWORDS) {
    if (lower.includes(spam)) return false;
  }
  const jobIndicators = ['kualifikasi', 'persyaratan', 'posisi', 'we are hiring', 'internship', 'magang', 'lowongan', 'send cv', 'deadline'];
  let matches = 0;
  for (const ind of jobIndicators) {
    if (lower.includes(ind)) matches++;
  }
  return matches >= 2;
}

function extractJobFromText(rawText, sourceInfo = {}) {
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  
  // Heuristic extraction
  let title = 'Internship / Junior Role';
  let company = 'Perusahaan Mitra';
  let category = 'Technology & IT';
  let type = 'Magang (Internship)';
  let workMode = 'Hybrid';
  let location = 'Jakarta / Remote';
  let salary = 'Sesuai Standar Perusahaan';
  let deadline = '';
  const requirements = [];
  let applyUrl = '';
  let applyEmail = '';

  const lowerText = rawText.toLowerCase();

  // Detect Type
  if (lowerText.includes('magang') || lowerText.includes('intern') || lowerText.includes('internship') || lowerText.includes('magenta')) {
    type = 'Magang (Internship)';
  } else if (lowerText.includes('fresh graduate') || lowerText.includes('entry level') || lowerText.includes('0-1 tahun')) {
    type = 'Fresh Graduate';
  } else {
    type = 'Full-time / Entry Level';
  }

  // Detect Work Mode
  if (lowerText.includes('wfh') || lowerText.includes('remote') || lowerText.includes('dari rumah')) {
    workMode = 'Remote (WFH)';
  } else if (lowerText.includes('hybrid')) {
    workMode = 'Hybrid';
  } else {
    workMode = 'WFO';
  }

  // Detect Category
  if (lowerText.match(/developer|programmer|software|frontend|backend|it|data|engineer|cyber/)) {
    category = 'Technology & IT';
  } else if (lowerText.match(/ui\/ux|design|desain|graphic|illustrator|figma|video/)) {
    category = 'Design & Creative';
  } else if (lowerText.match(/marketing|social media|tiktok|content|copywriter|seo|brand/)) {
    category = 'Marketing & Content';
  } else if (lowerText.match(/akuntansi|finance|pajak|accounting|teller|bank|audit/)) {
    category = 'Banking & Finance';
  } else if (lowerText.match(/hr|talent|admin|recruitment|general affairs|operasional/)) {
    category = 'Administration & HR';
  }

  // Extract Email
  const emailMatch = rawText.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  if (emailMatch) {
    applyEmail = emailMatch[1];
  }

  // Extract URL
  const urlMatch = rawText.match(/(https?:\/\/[^\s]+)/);
  if (urlMatch) {
    applyUrl = urlMatch[1];
  }

  // Extract Deadline
  const deadlineMatch = rawText.match(/(deadline|tenggat|paling lambat|tutup|batas)[\s:]*([0-9]{1,2}[\s\/\-][A-Za-z0-9]+[\s\/\-][0-9]{2,4})/i);
  if (deadlineMatch) {
    deadline = deadlineMatch[2];
  } else {
    // Default 14 days ahead
    const d = new Date();
    d.setDate(d.getDate() + 14);
    deadline = d.toISOString().split('T')[0];
  }

  // Parse lines for requirements
  let isReqSection = false;
  for (const line of lines) {
    const l = line.toLowerCase();
    if (l.includes('kualifikasi') || l.includes('persyaratan') || l.includes('requirements') || l.includes('syarat')) {
      isReqSection = true;
      continue;
    }
    if (isReqSection) {
      if (l.includes('cara melamar') || l.includes('kirim cv') || l.includes('benefit') || l.includes('gaji')) {
        isReqSection = false;
      } else if (line.startsWith('-') || line.startsWith('•') || line.startsWith('*') || /^[0-9]\./.test(line)) {
        requirements.push(line.replace(/^[-•*0-9.]\s*/, ''));
      }
    }
  }

  if (requirements.length === 0) {
    requirements.push('Terbuka untuk Mahasiswa tingkat akhir atau Fresh Graduate');
    requirements.push('Memiliki motivasi belajar tinggi dan disiplin');
    requirements.push('Komunikasi yang baik dan mampu bekerja dalam tim');
  }

  // First line often is title / company if format is standard
  if (lines.length > 0) {
    const firstLine = lines[0].replace(/[\[\]\(\)\*#]/g, '').trim();
    if (firstLine.length < 50) {
      title = firstLine;
    }
  }
  if (lines.length > 1) {
    const secondLine = lines[1].replace(/[\[\]\(\)\*#]/g, '').trim();
    if (secondLine.length < 40 && !secondLine.toLowerCase().includes('kualifikasi')) {
      company = secondLine;
    }
  }

  return {
    id: 'job-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
    title,
    company,
    category,
    type,
    workMode,
    location,
    salary,
    deadline,
    postedAt: new Date().toISOString(),
    source: sourceInfo.name || 'Auto-Crawler',
    sourceUrl: sourceInfo.url || '',
    description: lines.slice(0, 3).join(' '),
    requirements: requirements.slice(0, 5),
    applyUrl: applyUrl || (applyEmail ? `mailto:${applyEmail}` : '#'),
    applyEmail,
    status: 'Available'
  };
}

module.exports = {
  isLegitimateJob,
  extractJobFromText
};
