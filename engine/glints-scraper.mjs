import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { getChromePath, getChromeArgs } = require('./chrome-config.js');
const CHROME_PATH = getChromePath();
const JOBS_FILE = path.join(__dirname, '../data/jobs.json');

function cleanTitle(raw) {
  let t = (raw || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s*[-–]\s*(?:Penempatan|Jakarta|Surabaya|Bandung|Yogyakarta|Bali|Indonesia).*$/i, '')
    .replace(/\s+Penempatan\s+.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (t === t.toUpperCase() && t.length > 4) {
    t = t.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }
  return t;
}

function detectCategory(text) {
  const lower = text.toLowerCase();
  if (lower.match(/design|ui|ux|graphic|visual|multimedia|creative/)) return 'Design & Creative';
  if (lower.match(/marketing|social media|content|brand|sales|growth|seo|copywriter/)) return 'Marketing & Content';
  if (lower.match(/finance|accounting|audit|tax|bank/)) return 'Banking & Finance';
  if (lower.match(/hr|talent|admin|people|operations|recruitment/)) return 'Administration & HR';
  return 'Technology & IT';
}

async function scrapeGlints() {
  console.log('=== SCRAPER GLINTS INDONESIA (REAL CHROME) ===');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: getChromeArgs()
  });

  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');

  const urls = [
    {
      url: 'https://glints.com/id/opportunities/jobs/explore?country=ID&locationName=All+Cities%2FProvinces&jobTypes=INTERNSHIP',
      defaultType: 'Magang (Internship)'
    },
    {
      url: 'https://glints.com/id/opportunities/jobs/explore?country=ID&locationName=All+Cities%2FProvinces&experienceLevels=LESS_THAN_A_YEAR',
      defaultType: 'Fresh Graduate'
    }
  ];

  const collected = [];
  const seenUrls = new Set();

  try {
    for (const target of urls) {
      console.log('Membuka:', target.url);
      await page.goto(target.url, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await new Promise(r => setTimeout(r, 4500));

      const cards = await page.evaluate(() => {
        const jobAnchors = Array.from(document.querySelectorAll('a[href*="/id/opportunities/jobs/"]'));
        const items = [];
        const seen = new Set();

        for (const a of jobAnchors) {
          const href = a.getAttribute('href') || '';
          if (!href || href.includes('/explore')) continue;
          const fullUrl = href.startsWith('http') ? href.split('?')[0] : 'https://glints.com' + href.split('?')[0];
          if (seen.has(fullUrl)) continue;
          seen.add(fullUrl);

          const rawTitle = (a.innerText || '').trim();
          if (!rawTitle || rawTitle.length < 3) continue;

          // Walk up to the job card container to extract company & location
          let card = a.parentElement?.parentElement?.parentElement?.parentElement || a.parentElement?.parentElement;
          const compLink = card ? card.querySelector('a[href*="/id/companies/"]') : null;
          let company = compLink ? (compLink.innerText || '').trim() : 'Perusahaan Mitra Glints';
          let cardText = card ? card.innerText : '';
          const lines = cardText.split('\n').map(l => l.trim()).filter(Boolean);

          let location = 'Indonesia';
          let salary = 'Kompetitif (Standar Industri)';

          for (const line of lines) {
            if (line === rawTitle || line === company) continue;
            if (line.match(/Rp\s*[\d.,]+/i)) {
              salary = line;
            } else if (line.match(/Jakarta|Bandung|Surabaya|Yogyakarta|Tangerang|Bekasi|Semarang|Medan|Bali|Makassar|Indonesia|Remote/i) && line.length < 45) {
              location = line;
            }
          }

          items.push({ rawTitle, company, location, salary, fullUrl });
          if (items.length >= 10) break;
        }
        return items;
      });

      console.log(`Ditemukan ${cards.length} lowongan dari ${target.defaultType}`);

      for (const c of cards) {
        if (seenUrls.has(c.fullUrl)) continue;
        seenUrls.add(c.fullUrl);

        const title = cleanTitle(c.rawTitle);
        if (!title || title.length < 3 || title.toLowerCase().includes('driver')) continue;

        // Deduplicate same role at same company across different branches
        const roleKey = `${c.company.toLowerCase()}__${title.toLowerCase().slice(0, 18)}`;
        if (seenUrls.has(roleKey)) continue;
        seenUrls.add(roleKey);

        const isIntern = c.rawTitle.toLowerCase().includes('intern') || c.rawTitle.toLowerCase().includes('magang') || target.defaultType.includes('Magang');
        const idMatch = c.fullUrl.match(/\/([a-f0-9-]{8,})$/);
        const idSuffix = idMatch ? idMatch[1].slice(0, 8) : Math.random().toString(36).slice(2, 8);

        collected.push({
          id: 'gl-' + idSuffix,
          title,
          company: c.company,
          category: detectCategory(title),
          type: isIntern ? 'Magang (Internship)' : 'Fresh Graduate',
          workMode: c.location.toLowerCase().includes('remote') ? 'Remote (WFH)' : 'WFO / Hybrid',
          location: c.location,
          salary: c.salary,
          deadline: 'Pendaftaran Masih Dibuka',
          postedAt: new Date().toISOString(),
          postedTime: 'Baru diposting',
          source: 'Glints Indonesia',
          sourceUrl: c.fullUrl,
          description: `Lowongan aktif untuk posisi ${title} di ${c.company}.`,
          requirements: ['Detail kualifikasi tersedia pada halaman resmi Glints'],
          applyUrl: c.fullUrl,
          applyEmail: '',
          status: 'Available'
        });
      }
    }

    if (collected.length > 0) {
      let current = [];
      try {
        current = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
      } catch (e) {
        current = [];
      }

      const map = new Map();
      for (const j of current) {
        map.set(j.sourceUrl, j);
      }

      let added = 0;
      for (const item of collected) {
        if (!map.has(item.sourceUrl)) {
          map.set(item.sourceUrl, item);
          added++;
        }
      }

      const merged = Array.from(map.values());
      fs.writeFileSync(JOBS_FILE, JSON.stringify(merged, null, 2), 'utf-8');
      console.log(`Sukses menambahkan ${added} lowongan Glints asli! Total sekarang: ${merged.length}`);
    }
  } catch (err) {
    console.error('Error scraping Glints:', err.message);
  } finally {
    await browser.close();
  }
}

scrapeGlints();
