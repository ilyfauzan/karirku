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
  if (lower.match(/marketing|social media|content|brand|sales|growth|seo|copywriter|business development/)) return 'Marketing & Content';
  if (lower.match(/finance|accounting|audit|tax|bank/)) return 'Banking & Finance';
  if (lower.match(/hr|talent|admin|people|operations|recruitment/)) return 'Administration & HR';
  return 'Technology & IT';
}

async function scrapeJobstreet() {
  console.log('=== SCRAPER JOBSTREET INDONESIA (REAL CHROME) ===');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: getChromeArgs()
  });

  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');

  const targets = [
    { url: 'https://id.jobstreet.com/id/internship-jobs', defaultType: 'Magang (Internship)' },
    { url: 'https://id.jobstreet.com/id/fresh-graduate-jobs', defaultType: 'Fresh Graduate' }
  ];

  const collected = [];
  const seenKeys = new Set();

  try {
    for (const target of targets) {
      console.log('Membuka:', target.url);
      await page.goto(target.url, { waitUntil: 'networkidle2', timeout: 55000 });
      await new Promise(r => setTimeout(r, 4000));
      console.log('Page title:', await page.title());

      const cards = await page.evaluate(() => {
        const articles = Array.from(document.querySelectorAll('article'));
        const items = [];

        for (const art of articles) {
          const allLinks = Array.from(art.querySelectorAll('a'));
          const titleEl = allLinks.find(a => (a.getAttribute('href') || '').includes('/job/') && (a.innerText || a.textContent || '').trim().length > 2);
          if (!titleEl) continue;

          const rawHref = titleEl.getAttribute('href') || '';
          const idMatch = rawHref.match(/\/job\/(\d+)/);
          if (!idMatch) continue;

          const fullUrl = `https://id.jobstreet.com/id/job/${idMatch[1]}`;
          const rawTitle = (titleEl.innerText || titleEl.textContent || '').trim();
          if (!rawTitle || rawTitle.length < 3) continue;

          const compEl = art.querySelector('a[data-automation="jobCompany"], span[data-automation="jobCompany"], a[href*="-jobs"]');
          const locEl = art.querySelector('a[data-automation="jobLocation"], span[data-automation="jobLocation"], a[href*="/in-"]');
          const salEl = art.querySelector('span[data-automation="jobSalary"]');

          const company = compEl ? (compEl.innerText || '').trim() : 'Perusahaan Mitra Jobstreet';
          const location = locEl ? (locEl.innerText || '').trim() : 'Indonesia';
          const salary = salEl ? (salEl.innerText || '').trim() : 'Kompetitif (Standar Industri)';

          items.push({ jobId: idMatch[1], rawTitle, company, location, salary, fullUrl });
          if (items.length >= 12) break;
        }
        return { articleCount: articles.length, items };
      });
      console.log('Articles found on page:', cards.articleCount);
      const cardItems = cards.items;

      console.log(`Ditemukan ${cardItems.length} lowongan dari ${target.defaultType}`);

      for (const c of cardItems) {
        const title = cleanTitle(c.rawTitle);
        if (!title || title.length < 3) continue;

        const dedupeKey = `${c.company.toLowerCase()}__${title.toLowerCase().slice(0, 18)}`;
        if (seenKeys.has(dedupeKey)) continue;
        seenKeys.add(dedupeKey);

        const isIntern = title.toLowerCase().includes('intern') || title.toLowerCase().includes('magang') || target.defaultType.includes('Magang');

        collected.push({
          id: 'js-' + c.jobId,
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
          source: 'Jobstreet Indonesia',
          sourceUrl: c.fullUrl,
          description: `Lowongan aktif untuk posisi ${title} di ${c.company}.`,
          requirements: ['Detail kualifikasi tersedia pada halaman resmi Jobstreet'],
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
      console.log(`Sukses menambahkan ${added} lowongan Jobstreet asli! Total sekarang: ${merged.length}`);
    }
  } catch (err) {
    console.error('Error scraping Jobstreet:', err.message);
  } finally {
    await browser.close();
  }
}

scrapeJobstreet();
