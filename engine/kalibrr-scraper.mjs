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
    .replace(/\s+(?:Brain Academy|English Academy).*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (t === t.toUpperCase() && t.length > 4) {
    t = t.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }
  return t;
}

function formatCompanyFromSlug(slug) {
  return (slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    .replace(/\bPt\b/g, 'PT')
    .replace(/\bTbk\b/g, 'Tbk')
    .trim();
}

function detectCategory(text) {
  const lower = text.toLowerCase();
  if (lower.match(/design|ui|ux|graphic|visual|multimedia|creative/)) return 'Design & Creative';
  if (lower.match(/marketing|social media|content|brand|sales|growth|seo|copywriter|campaign/)) return 'Marketing & Content';
  if (lower.match(/finance|accounting|audit|tax|bank|account payable/)) return 'Banking & Finance';
  if (lower.match(/hr|talent|admin|people|operations|recruitment/)) return 'Administration & HR';
  return 'Technology & IT';
}

async function scrapeKalibrr() {
  console.log('=== SCRAPER KALIBRR INDONESIA (REAL CHROME) ===');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: getChromeArgs()
  });

  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');

  const targets = [
    { url: 'https://www.kalibrr.com/id-ID/job-board/te/Internship/1', defaultType: 'Magang (Internship)' },
    { url: 'https://www.kalibrr.com/id-ID/job-board/te/Entry-Level/1', defaultType: 'Fresh Graduate' }
  ];

  const collected = [];
  const seenKeys = new Set();

  try {
    for (const target of targets) {
      console.log('Membuka:', target.url);
      await page.goto(target.url, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await new Promise(r => setTimeout(r, 4500));

      const cards = await page.evaluate(() => {
        const jobAnchors = Array.from(document.querySelectorAll('a[href*="/c/"][href*="/jobs/"]'));
        const items = [];
        const seen = new Set();

        for (const a of jobAnchors) {
          const href = a.getAttribute('href') || '';
          const fullUrl = href.startsWith('http') ? href.split('?')[0] : 'https://www.kalibrr.com' + href.split('?')[0];
          if (seen.has(fullUrl)) continue;
          seen.add(fullUrl);

          const rawTitle = (a.innerText || '').trim().replace(/\s+/g, ' ');
          if (!rawTitle || rawTitle.length < 3) continue;

          const card = a.closest('div[itemtype*="JobPosting"], div[class*="k-border"], div[class*="JobCard"]') || a.parentElement?.parentElement?.parentElement;
          const compEl = card ? card.querySelector('a[href*="/c/"]:not([href*="/jobs/"])') : null;
          const companyName = compEl ? (compEl.innerText || '').trim() : '';
          const cardText = card ? card.innerText : '';
          const lines = cardText.split('\n').map(l => l.trim()).filter(Boolean);

          let location = 'Indonesia';
          for (const line of lines) {
            if (line === rawTitle || line === companyName) continue;
            if (line.match(/(?:Jakarta|Bandung|Surabaya|Yogyakarta|Tangerang|Bekasi|Semarang|Medan|Bali|Makassar|Kudus|Sleman),\s*Indonesia|Remote/i) && line.length < 40) {
              location = line;
              break;
            }
          }

          items.push({ rawTitle, companyName, location, fullUrl });
          if (items.length >= 20) break;
        }
        return items;
      });

      console.log(`Ditemukan ${cards.length} kandidat dari ${target.defaultType}`);

      for (const c of cards) {
        const slugMatch = c.fullUrl.match(/\/c\/([^/]+)\/jobs\/(\d+)/);
        const companySlug = slugMatch ? slugMatch[1] : '';
        const jobId = slugMatch ? slugMatch[2] : Math.random().toString(36).slice(2, 8);
        const company = c.companyName || formatCompanyFromSlug(companySlug) || 'Perusahaan Mitra Kalibrr';
        const title = cleanTitle(c.rawTitle);
        if (!title || title.length < 3) continue;

        const dedupeKey = `${company.toLowerCase()}__${title.toLowerCase().slice(0, 18)}`;
        if (seenKeys.has(dedupeKey)) continue;
        seenKeys.add(dedupeKey);

        const isIntern = title.toLowerCase().includes('intern') || title.toLowerCase().includes('magang') || target.defaultType.includes('Magang');

        collected.push({
          id: 'kl-' + jobId,
          title,
          company,
          category: detectCategory(title),
          type: isIntern ? 'Magang (Internship)' : 'Fresh Graduate',
          workMode: c.location.toLowerCase().includes('remote') ? 'Remote (WFH)' : 'WFO / Hybrid',
          location: c.location,
          salary: 'Kompetitif (Standar Industri)',
          deadline: 'Pendaftaran Masih Dibuka',
          postedAt: new Date().toISOString(),
          postedTime: 'Baru diposting',
          source: 'Kalibrr Indonesia',
          sourceUrl: c.fullUrl,
          description: `Lowongan aktif untuk posisi ${title} di ${company}.`,
          requirements: ['Detail kualifikasi tersedia pada halaman resmi Kalibrr'],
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
      console.log(`Sukses menambahkan ${added} lowongan Kalibrr asli! Total sekarang: ${merged.length}`);
    }
  } catch (err) {
    console.error('Error scraping Kalibrr:', err.message);
  } finally {
    await browser.close();
  }
}

scrapeKalibrr();
