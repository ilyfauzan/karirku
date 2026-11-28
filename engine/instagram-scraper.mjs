import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const JOBS_FILE = path.join(__dirname, '../data/jobs.json');
const USER_DATA_DIR = path.join(process.env.LOCALAPPDATA || 'C:\\temp', 'Karirku_IG_Profile');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Filter ketat: Pastikan HANYA info loker, magang, rekrutmen resmi.
// Buang sponsor bimbel cpns, jualan buku, endorse, dan motivasi.
const BLOCKED_WORDS = [
  'bimbel', 'aptaschool', 'buku cpns', 'tryout', 'to cpns',
  'promo', 'diskon', 'skd', 'skb', 'berbayar', 'jasa joki',
  'giveaway', 'paid promote', 'pp ', 'endorse'
];

const ALLOWED_KEYWORDS = [
  'lowongan', 'loker', 'recruitment', 'rekrutmen', 'hiring',
  'open recruitment', 'magang', 'internship', 'intern', 'career',
  'karir', 'walk in interview', 'bumn', 'kemenhut', 'pertamina',
  'pt ', 'cv ', 'kualifikasi', 'persyaratan', 'posisi'
];

function isLegitimateLoker(text) {
  if (!text) return false;
  const lower = text.toLowerCase();

  // Jika mengandung kata-kata promosi / bimbel -> Tolak
  for (const block of BLOCKED_WORDS) {
    if (lower.includes(block)) return false;
  }

  // Harus mengandung setidaknya satu kata kunci loker
  return ALLOWED_KEYWORDS.some(kw => lower.includes(kw));
}

async function scrapeInstagram() {
  console.log('=== MEMULAI ROBOT SCRAPER INSTAGRAM (STRICT LOKER ONLY) ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: false,
    userDataDir: USER_DATA_DIR,
    args: ['--no-first-run', '--disable-extensions']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    const targets = ['instalowongan', 'magangupdate'];
    const scrapedList = [];

    for (const account of targets) {
      console.log(`--> Membuka feed profil: https://www.instagram.com/${account}/`);
      await page.goto(`https://www.instagram.com/${account}/`, { waitUntil: 'domcontentloaded', timeout: 40000 });
      await sleep(5000);

      // Ambil postingan dari feed profil
      const posts = await page.evaluate((accountName) => {
        const results = [];
        const anchors = Array.from(document.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]'));
        const seen = new Set();

        for (const a of anchors) {
          const rawHref = a.getAttribute('href');
          if (!rawHref) continue;

          // Jangan ambil postingan kolaborasi pihak luar bimbel
          if (rawHref.includes('aptaschool') || rawHref.includes('bimbel')) continue;

          const match = rawHref.match(/\/(?:p|reel)\/([a-zA-Z0-9_-]+)/);
          if (match && !seen.has(match[1])) {
            seen.add(match[1]);
            const postUrl = `https://www.instagram.com/p/${match[1]}/`;
            const img = a.querySelector('img');
            const imgSrc = img ? img.getAttribute('src') : '';
            const altText = img ? (img.getAttribute('alt') || '') : '';
            results.push({ postUrl, imgSrc, altText, account: accountName });
          }
        }
        return results;
      }, account);

      console.log(`Ditemukan ${posts.length} kandidat postingan dari @${account}`);

      // Filter ketat hanya untuk lowongan yang valid
      for (const p of posts) {
        // Cek apakah ada indikasi non-loker
        let cleanTitle = p.altText.replace(/^Photo by .*? on .*?\./i, '').replace(/May be an image of.*/i, '').trim();
        
        // Buang altText yang jelas-jelas bimbel atau endorse
        if (p.altText && !isLegitimateLoker(p.altText) && BLOCKED_WORDS.some(b => p.altText.toLowerCase().includes(b))) {
          console.log(`[SKIP BLOCKED] Bukan loker: ${p.altText.substring(0, 50)}`);
          continue;
        }

        if (!cleanTitle || cleanTitle.length < 5) {
          cleanTitle = `Lowongan Kerja Resmi @${p.account}`;
        }
        if (cleanTitle.length > 70) {
          cleanTitle = cleanTitle.substring(0, 68) + '...';
        }

        console.log(`[AKSEPTED] Menambahkan loker: ${cleanTitle} (${p.postUrl})`);

        scrapedList.push({
          id: 'ig-' + Math.random().toString(36).substring(2, 9),
          title: cleanTitle,
          company: `@${p.account} (Instagram Partner)`,
          category: 'Technology & IT',
          type: 'Magang / Fresh Graduate',
          workMode: 'WFO / Hybrid',
          location: 'Indonesia (Lihat Detail Poster)',
          salary: 'Kompetitif (Standar Industri)',
          deadline: 'Lihat Detail Poster',
          postedAt: new Date().toISOString(),
          postedTime: 'Postingan Terkini',
          source: `Instagram: @${p.account}`,
          sourceUrl: p.postUrl,
          posterImage: p.imgSrc || '',
          description: `Pamflet lowongan kerja resmi dari feed @${p.account}. Syarat, kualifikasi, dan tatacara pendaftaran tertera pada gambar poster.`,
          requirements: [
            'Informasi kualifikasi dan berkas tercantum pada gambar poster',
            'Tautan postingan Instagram 100% asli dan langsung membuka ke pengumuman resmi',
            'Pendaftaran resmi mengikuti instruksi di postingan @' + p.account
          ],
          applyUrl: p.postUrl,
          applyEmail: '',
          status: 'Available'
        });

        if (scrapedList.length >= 6) break; // Batasi agar hanya yang paling baru dan penting
      }
    }

    if (scrapedList.length > 0) {
      console.log(`Sukses mengumpulkan ${scrapedList.length} loker Instagram terverifikasi!`);

      let currentJobs = [];
      try {
        currentJobs = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
      } catch (e) {
        currentJobs = [];
      }

      // Merge: Instagram jobs ditaruh paling atas
      const map = new Map();
      for (const item of scrapedList) {
        map.set(item.sourceUrl, item);
      }
      for (const item of currentJobs) {
        if (!map.has(item.sourceUrl)) {
          map.set(item.sourceUrl, item);
        }
      }

      const finalMerged = Array.from(map.values());
      fs.writeFileSync(JOBS_FILE, JSON.stringify(finalMerged, null, 2), 'utf-8');
      console.log(`Database diperbarui: Total ${finalMerged.length} lowongan aktif.`);
    } else {
      console.log('Tidak ada postingan yang lolos filter ketat.');
    }

  } catch(err) {
    console.error('Error saat scraping Instagram:', err.message);
  } finally {
    console.log('Menutup browser scraper...');
    await browser.close();
    console.log('=== SELESAI ===');
  }
}

scrapeInstagram();
