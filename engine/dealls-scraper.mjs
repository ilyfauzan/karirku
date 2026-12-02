import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JOBS_FILE = path.join(__dirname, '../data/jobs.json');

function cleanTitle(raw) {
  let t = (raw || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s*[-–]\s*(?:Penempatan|Jakarta|Surabaya|Bandung|Malang|Banyuwangi|Indonesia).*$/i, '')
    .replace(/\s+(?:Malang|Bandung|Banyuwangi|Jakarta).*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (t === t.toUpperCase() && t.length > 4) {
    t = t.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }
  return t;
}

function detectCategory(text) {
  const lower = text.toLowerCase();
  if (lower.match(/design|ui|ux|graphic|visual|multimedia|creative|video/)) return 'Design & Creative';
  if (lower.match(/marketing|social media|content|brand|sales|growth|seo|copywriter|affiliate/)) return 'Marketing & Content';
  if (lower.match(/finance|accounting|audit|tax|bank/)) return 'Banking & Finance';
  if (lower.match(/hr|talent|admin|people|operations|recruitment|backoffice|legal/)) return 'Administration & HR';
  return 'Technology & IT';
}

async function fetchDeallsCategory(apiUrl, defaultType) {
  const res = await fetch(apiUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`Dealls API failed with status ${res.status}`);
  const data = await res.json();
  const docs = (data.data && data.data.docs) ? data.data.docs : [];
  return docs.map(item => ({ item, defaultType }));
}

async function scrapeDealls() {
  console.log('=== SCRAPER DEALLS INDONESIA (LIVE API) ===');

  try {
    const internDocs = await fetchDeallsCategory(
      'https://api.sejutacita.id/v1/explore-job/job?page=1&limit=25&employmentTypes=internship',
      'Magang (Internship)'
    );
    const freshDocs = await fetchDeallsCategory(
      'https://api.sejutacita.id/v1/explore-job/job?page=1&limit=20&experienceLevels=freshGraduate',
      'Fresh Graduate'
    );

    const allDocs = [...internDocs, ...freshDocs];
    const collected = [];
    const seenCompanyRole = new Set();

    for (const { item, defaultType } of allDocs) {
      if (item.status !== 'active' || !item.slug || !item.role) continue;
      const company = (item.company && item.company.name) ? item.company.name.trim() : 'Perusahaan Mitra Dealls';
      const companySlug = (item.company && item.company.slug) ? item.company.slug.trim() : '';
      const title = cleanTitle(item.role);
      if (!title || title.length < 3) continue;

      const dedupeKey = `${company.toLowerCase()}__${title.toLowerCase().slice(0, 18)}`;
      if (seenCompanyRole.has(dedupeKey)) continue;
      seenCompanyRole.add(dedupeKey);

      const location = (item.city && item.city.name) ? item.city.name.trim() : 'Indonesia';
      const applyUrl = companySlug
        ? `https://dealls.com/loker/${item.slug}~${companySlug}`
        : `https://dealls.com/loker/${item.slug}`;

      const isIntern = title.toLowerCase().includes('intern') || title.toLowerCase().includes('magang') || defaultType.includes('Magang');

      collected.push({
        id: 'dl-' + item.slug.substring(0, 12),
        title,
        company,
        category: detectCategory(title),
        type: isIntern ? 'Magang (Internship)' : 'Fresh Graduate',
        workMode: item.workplaceType === 'remote' ? 'Remote (WFH)' : 'WFO / Hybrid',
        location,
        salary: 'Kompetitif (Standar Industri)',
        deadline: 'Pendaftaran Masih Dibuka',
        postedAt: item.publishedAt || new Date().toISOString(),
        postedTime: 'Baru diposting',
        source: 'Dealls Jobs Live',
        sourceUrl: applyUrl,
        description: `Lowongan aktif untuk posisi ${title} di ${company}.`,
        requirements: ['Detail kualifikasi tersedia pada halaman resmi Dealls'],
        applyUrl,
        applyEmail: '',
        status: 'Available'
      });

      if (collected.length >= 20) break;
    }

    if (collected.length > 0) {
      let current = [];
      try {
        current = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
      } catch (e) {
        current = [];
      }

      const map = new Map();
      for (const j of current) map.set(j.sourceUrl, j);

      let added = 0;
      for (const item of collected) {
        if (!map.has(item.sourceUrl)) {
          map.set(item.sourceUrl, item);
          added++;
        }
      }

      const merged = Array.from(map.values());
      fs.writeFileSync(JOBS_FILE, JSON.stringify(merged, null, 2), 'utf-8');
      console.log(`Sukses menambahkan ${added} lowongan Dealls asli! Total sekarang: ${merged.length}`);
    }
  } catch (err) {
    console.error('Error scraping Dealls:', err.message);
  }
}

scrapeDealls();
