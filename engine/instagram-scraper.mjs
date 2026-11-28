import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const JOBS_FILE = path.join(__dirname, '../data/jobs.json');
const USER_DATA_DIR = path.join(process.env.LOCALAPPDATA || 'C:\\temp', 'Karirku_IG_Profile');

function parseEnv() {
  const envPath = path.join(__dirname, '../.env');
  const env = {};
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        let value = match[2] || '';
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        env[match[1]] = value.trim();
      }
    }
  }
  return env;
}

const env = parseEnv();
const IG_USERNAME = env.IG_USERNAME || 'kar1rku';
const IG_PASSWORD = env.IG_PASSWORD || 'Akunloker123';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function scrapeInstagram() {
  console.log('=== MEMULAI ROBOT SCRAPER INSTAGRAM ===');
  console.log(`Menggunakan akun: ${IG_USERNAME}`);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: false, // Buka browser agar login mulus
    userDataDir: USER_DATA_DIR,
    args: ['--no-first-run', '--disable-extensions', '--start-maximized']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    console.log('Membuka Instagram...');
    await page.goto('https://www.instagram.com/', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await sleep(4000);

    // Cek apakah ada input username
    const usernameInput = await page.$('input[name="username"]');
    if (usernameInput) {
      console.log('Menginput username dan password login...');
      await page.type('input[name="username"]', IG_USERNAME, { delay: 100 });
      await sleep(1000);
      await page.type('input[name="password"]', IG_PASSWORD, { delay: 100 });
      await sleep(1000);

      const loginButton = await page.$('button[type="submit"]');
      if (loginButton) {
        console.log('Mengklik tombol login Instagram...');
        await loginButton.click();
        await sleep(8000);
      }
    } else {
      console.log('Sesi login Instagram sudah tersimpan!');
    }

    // Dismiss pop-up "Save Your Login Info" / "Not Now"
    const buttons = await page.$$('button');
    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && (text.includes('Not Now') || text.includes('Lain Kali') || text.includes('Simpan'))) {
        try { await btn.click(); await sleep(2000); } catch(e) {}
      }
    }

    // Target akun info loker yang diikuti
    const targets = ['instalowongan', 'magangupdate'];
    const scrapedList = [];

    for (const account of targets) {
      console.log(`--> Membuka profil: https://www.instagram.com/${account}/`);
      await page.goto(`https://www.instagram.com/${account}/`, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await sleep(4000);

      // Ambil 6 post teratas - Instagram post link format is /[username]/p/[code]/ or /p/[code]/
      const posts = await page.evaluate((accountName) => {
        const results = [];
        const anchors = Array.from(document.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]'));
        const seenUrls = new Set();
        
        for (const a of anchors) {
          const rawHref = a.getAttribute('href');
          if (!rawHref) continue;
          const cleanHref = rawHref.startsWith('http') ? rawHref : 'https://www.instagram.com' + rawHref;
          
          // Only pick unique post urls
          const match = cleanHref.match(/instagram\.com(?:\/[^/]+)?\/(?:p|reel)\/([a-zA-Z0-9_-]+)/);
          if (match && !seenUrls.has(match[1])) {
            seenUrls.add(match[1]);
            const postUrl = `https://www.instagram.com/p/${match[1]}/`;
            const img = a.querySelector('img');
            const imgSrc = img ? img.getAttribute('src') : '';
            const altText = img ? (img.getAttribute('alt') || '') : '';
            results.push({ postUrl, imgSrc, altText, account: accountName });
            if (results.length >= 6) break;
          }
        }
        return results;
      }, account);

      console.log(`Ditemukan ${posts.length} postingan dari @${account}`);

      for (const p of posts) {
        let cleanTitle = p.altText.replace(/^Photo by .*? on .*?\./i, '').trim();
        if (!cleanTitle || cleanTitle.length < 5) {
          cleanTitle = `Lowongan Terbaru @${p.account}`;
        }
        if (cleanTitle.length > 70) {
          cleanTitle = cleanTitle.substring(0, 68) + '...';
        }

        scrapedList.push({
          id: 'ig-' + Math.random().toString(36).substring(2, 9),
          title: cleanTitle,
          company: `@${p.account} (Instagram Partner)`,
          category: 'Technology & IT',
          type: 'Magang (Internship)',
          workMode: 'WFO / Hybrid',
          location: 'Indonesia (Lihat Pamflet)',
          salary: 'Kompetitif (Standar Industri)',
          deadline: 'Lihat Detail Poster',
          postedAt: new Date().toISOString(),
          postedTime: 'Postingan Terkini',
          source: `Instagram: @${p.account}`,
          sourceUrl: p.postUrl, // Link asli 100% dari feed
          posterImage: p.imgSrc || '', // Gambar CDN Instagram asli
          description: p.altText ? p.altText.substring(0, 240) + '...' : `Postingan lowongan resmi dari feed @${p.account}.`,
          requirements: [
            'Informasi kualifikasi dan syarat tercantum pada gambar poster',
            'Buka tautan postingan Instagram resmi untuk melihat detail lengkap',
            'Pendaftaran resmi mengikuti instruksi di feed @' + p.account
          ],
          applyUrl: p.postUrl,
          applyEmail: '',
          status: 'Available'
        });
      }
    }

    if (scrapedList.length > 0) {
      console.log(`Berhasil menyedot ${scrapedList.length} postingan Instagram ASLI!`);

      let currentJobs = [];
      try {
        currentJobs = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
      } catch (e) {
        currentJobs = [];
      }

      // Merge by sourceUrl - Instagram posts placed on top!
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
      console.log(`Total lowongan sekarang: ${finalMerged.length} (termasuk postingan Instagram terbaru).`);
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
