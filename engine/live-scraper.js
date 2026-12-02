const fs = require('fs');
const path = require('path');

const JOBS_FILE = path.join(__dirname, '../data/jobs.json');

function cleanText(str) {
  if (!str) return '';
  return str
    .replace(/<[^>]*>/g, '') // remove html tags
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function isLinkedInJobOpen(jobUrl) {
  if (!jobUrl || !jobUrl.includes('linkedin.com')) return true;
  const match = jobUrl.match(/-(\d+)(?:\/|\?|$)/);
  if (!match) return true;

  const apiUrl = `https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/${match[1]}`;
  try {
    const res = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
      }
    });
    if (res.status === 404 || res.status === 410) return false;
    if (!res.ok) return true; // Keep on 429 rate limit or transient errors

    const html = (await res.text()).toLowerCase();
    const isClosed =
      html.includes('no longer accepting applications') ||
      html.includes('tidak lagi menerima lamaran') ||
      html.includes('jobs-unified-top-card__closed-job');
    return !isClosed;
  } catch (e) {
    return true;
  }
}

async function scrapeLinkedInJobs(keywords = 'internship Indonesia', pageNum = 0) {
  const url = `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=${encodeURIComponent(keywords)}&location=Indonesia&f_TPR=r604800&sortBy=DD&position=1&pageNum=${pageNum}`;
  
  console.log(`[CRAWLER] Mengambil lowongan real-time dari LinkedIn: ${url}`);
  
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    }
  });

  if (!res.ok) {
    throw new Error(`LinkedIn fetch failed with status ${res.status}`);
  }

  const html = await res.text();
  const jobs = [];

  // Match each job card
  const cardRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let match;

  while ((match = cardRegex.exec(html)) !== null) {
    const cardHtml = match[1];

    // Title (seragam, bersih tanpa tanda kurung/kode internal)
    const titleMatch = cardHtml.match(/<h3 class="base-search-card__title">([\s\S]*?)<\/h3>/i);
    let title = titleMatch ? cleanText(titleMatch[1]) : null;
    if (title) {
      title = title
        .replace(/\([^)]*\)/g, '')
        .replace(/\[[^\]]*\]/g, '')
        .replace(/\s*[-–]\s*(?:Jakarta|Surabaya|Bali|Bandung|Indonesia|202\d\s*start|Summer\s*\d+).*$/i, '')
        .replace(/\s+/g, ' ')
        .trim();
    }

    // Company
    const compMatch = cardHtml.match(/<h4 class="base-search-card__subtitle">([\s\S]*?)<\/h4>/i);
    const company = compMatch ? cleanText(compMatch[1]) : 'Perusahaan Terverifikasi';

    // Location
    const locMatch = cardHtml.match(/<span class="job-search-card__location">([\s\S]*?)<\/span>/i);
    const location = locMatch ? cleanText(locMatch[1]) : 'Indonesia';

    // Link
    const linkMatch = cardHtml.match(/<a class="base-card__full-link[^"]*" href="([^"]*)"/i);
    const applyUrl = linkMatch ? linkMatch[1].split('?')[0] : '#';

    // Post Date
    const timeMatch = cardHtml.match(/<time[^>]*datetime="([^"]*)"[^>]*>([\s\S]*?)<\/time>/i);
    const postedTime = timeMatch ? cleanText(timeMatch[2]) : 'Baru diposting';

    if (title && title.length > 2 && company) {
      // Determine category
      const lower = (title + ' ' + location).toLowerCase();
      let category = 'Technology & IT';
      if (lower.match(/design|ui|ux|graphic|visual|multimedia/)) category = 'Design & Creative';
      else if (lower.match(/marketing|social media|content|brand|sales|growth/)) category = 'Marketing & Content';
      else if (lower.match(/finance|accounting|audit|tax|bank/)) category = 'Banking & Finance';
      else if (lower.match(/hr|talent|admin|people|operations|recruitment/)) category = 'Administration & HR';

      // Type
      let type = 'Magang (Internship)';
      if (lower.includes('fresh graduate') || lower.includes('entry') || lower.includes('junior') || lower.includes('associate')) {
        type = 'Fresh Graduate';
      }

      // Work mode
      let workMode = 'Hybrid';
      if (lower.includes('remote') || lower.includes('wfh')) workMode = 'Remote (WFH)';
      else if (lower.includes('jakarta') || lower.includes('surabaya') || lower.includes('bandung')) workMode = 'WFO / Hybrid';

      jobs.push({
        id: 'li-' + Math.random().toString(36).substring(2, 9),
        title,
        company,
        category,
        type,
        workMode,
        location,
        salary: 'Kompetitif (Standar Industri)',
        deadline: 'Pendaftaran Masih Dibuka',
        postedAt: new Date().toISOString(),
        postedTime,
        source: 'LinkedIn Jobs Live',
        sourceUrl: applyUrl,
        description: `Lowongan aktif untuk posisi ${title} di ${company}. Dipublikasikan secara resmi melalui portal LinkedIn Jobs.`,
        requirements: [
          `Terbuka untuk mahasiswa tingkat akhir atau Fresh Graduate`,
          `Memiliki pemahaman dasar terkait bidang ${title}`,
          `Kemampuan komunikasi tim dan adaptasi yang cepat`,
          `Portofolio atau pengalaman proyek terkait menjadi nilai plus`
        ],
        applyUrl,
        applyEmail: '',
        status: 'Available'
      });
    }
  }

  return jobs;
}

async function scrapeTelegramChannel(channelUsername) {
  const url = `https://t.me/s/${channelUsername}`;
  console.log(`[CRAWLER] Mengambil feed publik Telegram: ${url}`);
  
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    }
  });

  if (!res.ok) {
    console.log(`[SKIP] Gagal mengambil Telegram ${channelUsername}: HTTP ${res.status}`);
    return [];
  }

  const html = await res.text();
  const jobs = [];

  // Match message texts
  const msgRegex = /<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
  let m;

  while ((m = msgRegex.exec(html)) !== null) {
    const rawMsg = cleanText(m[1]);
    const lower = rawMsg.toLowerCase();

    // Check if it's an actual job posting
    if (
      (lower.includes('hiring') || lower.includes('lowongan') || lower.includes('magang') || lower.includes('internship') || lower.includes('kualifikasi')) &&
      !lower.includes('paid promote') && !lower.includes('slot terbatas')
    ) {
      const lines = rawMsg.split('. ').map(l => l.trim()).filter(Boolean);
      const title = lines[0] ? lines[0].substring(0, 60) : 'Internship Opportunity';
      
      let company = 'Perusahaan Mitra';
      if (lines[1] && lines[1].length < 40) {
        company = lines[1];
      }

      jobs.push({
        id: 'tg-' + Math.random().toString(36).substring(2, 9),
        title,
        company,
        category: lower.includes('it') || lower.includes('developer') ? 'Technology & IT' : 'Marketing & Content',
        type: lower.includes('magang') ? 'Magang (Internship)' : 'Fresh Graduate',
        workMode: lower.includes('wfh') ? 'Remote (WFH)' : 'WFO',
        location: 'Indonesia',
        salary: 'Sesuai Standar',
        deadline: 'Batas Pendaftaran Segera',
        postedAt: new Date().toISOString(),
        source: `Telegram: @${channelUsername}`,
        sourceUrl: url,
        description: rawMsg.substring(0, 180) + '...',
        requirements: [
          'Kualifikasi sesuai pengumuman resmi di channel Telegram',
          'Fresh graduate / mahasiswa tingkat akhir dipersilakan melamar',
          'Siap mengikuti proses seleksi administrasi'
        ],
        applyUrl: url,
        applyEmail: '',
        status: 'Available'
      });
    }
  }

  return jobs;
}

async function runLiveScraper() {
  console.log('=== MEMULAI SCRAPING DATA ASLI DARI INTERNET ===');
  const allScraped = [];

  try {
    // 1. Scrape LinkedIn for Fresh Grad & Internships in Indonesia
    const linkedInInterns = await scrapeLinkedInJobs('internship Indonesia');
    console.log(`-> Ditemukan ${linkedInInterns.length} lowongan magang asli dari LinkedIn.`);
    allScraped.push(...linkedInInterns);

    const linkedInFresh = await scrapeLinkedInJobs('fresh graduate Indonesia');
    console.log(`-> Ditemukan ${linkedInFresh.length} lowongan fresh graduate asli dari LinkedIn.`);
    allScraped.push(...linkedInFresh);
  } catch (err) {
    console.error('LinkedIn Scraper error:', err.message);
  }

  if (allScraped.length > 0) {
    // Read existing jobs first to never wipe them out
    let currentJobs = [];
    try {
      currentJobs = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
    } catch (e) {
      currentJobs = [];
    }

    const uniqueMap = new Map();
    // 1. Preserve existing jobs first, verifying LinkedIn ones aren't closed
    let checkedExisting = 0;
    for (const job of currentJobs) {
      if ((job.sourceUrl || '').includes('linkedin.com') && checkedExisting < 10) {
        checkedExisting++;
        const stillOpen = await isLinkedInJobOpen(job.sourceUrl);
        await new Promise(r => setTimeout(r, 800));
        if (!stillOpen) {
          console.log(`[CLOSED REMOVED] ${job.title} (${job.company})`);
          continue;
        }
      }
      const key = job.sourceUrl || `${job.title.toLowerCase()}_${job.company.toLowerCase()}`;
      uniqueMap.set(key, job);
    }

    // 2. Verify & merge newly scraped jobs
    for (const job of allScraped) {
      const key = job.sourceUrl || `${job.title.toLowerCase()}_${job.company.toLowerCase()}`;
      if (!uniqueMap.has(key)) {
        const stillOpen = await isLinkedInJobOpen(job.sourceUrl);
        await new Promise(r => setTimeout(r, 800));
        if (stillOpen) {
          uniqueMap.set(key, job);
        } else {
          console.log(`[SKIP CLOSED] ${job.title} (${job.company})`);
        }
      }
    }

    const finalJobs = Array.from(uniqueMap.values());
    console.log(`-> Menyimpan ${finalJobs.length} data lowongan ASLI (merged) ke ${JOBS_FILE}...`);
    fs.writeFileSync(JOBS_FILE, JSON.stringify(finalJobs, null, 2), 'utf-8');
    console.log('=== SELESAI! DATA ASLI BERHASIL DISIMPAN ===');
  } else {
    console.log('[PERINGATAN] Tidak ada data yang berhasil ditarik dari jaringan.');
  }
}

if (require.main === module) {
  runLiveScraper();
}

module.exports = { runLiveScraper, scrapeLinkedInJobs, cleanText };
