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
const USER_DATA_DIR = path.join(process.env.LOCALAPPDATA || 'C:\\temp', 'Karirku_IG_Profile');
const FOLLOWING_FILE = path.join(__dirname, 'following.json');
const SESSION_ID = '23884669438%3AKgUTTaya8iQ1BN%3A29%3AAYmh3TOufa7ziB9g3uk1t7n31MSUfAiUDS11nZ0Xeg';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Kata kunci wajib agar postingan dianggap sah sebagai Lowongan, Magang, Pelatihan, atau Tes
const CAREER_KEYWORDS = [
  'loker', 'lowongan', 'magang', 'internship', 'intern', 'hiring',
  'rekrutmen', 'recruitment', 'pelatihan', 'sertifikasi', 'try out',
  'tryout', 'skd', 'cpns', 'bumn', 'trainee', 'engineer', 'officer',
  'analyst', 'staff', 'developer', 'designer', 'operator', 'asisten',
  'karyawan', 'open recruitment', 'walk in interview'
];

const BLOCKED_JUNK = [
  'edited', 'and', 'maganginfo_', 'hai, sobat',
  'sebelum klik apply', 'lets connect', 'judulnya kerja',
  'sehat-sehat yang lagi', 'kata mutiara', 'quotes', 'meme'
];

function isLegitCareerPost(title, desc) {
  const combined = `${title} ${desc}`.toLowerCase();
  
  // Tolak postingan basa-basi atau potongan kata
  if (BLOCKED_JUNK.some(b => combined.includes(b))) return false;

  // Wajib berkaitan dengan loker, magang, pelatihan, atau tes
  return CAREER_KEYWORDS.some(kw => combined.includes(kw));
}

function cleanPostCaption(caption, postUrl, posterImage, account) {
  const lines = caption.split('\n').map(l => l.trim()).filter(Boolean);
  
  let contentLines = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.toLowerCase() === account.toLowerCase() || l.match(/^[0-9]+[dwmhy]$/) || l.includes('and jobsid.co')) {
      continue;
    }
    contentLines.push(l);
  }

  const mainText = contentLines.join('\n') || caption;
  let firstLine = contentLines[0] || lines[0] || `Lowongan Kerja @${account}`;

  firstLine = firstLine
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/^#Lowongan\s+/i, '')
    .replace(/#\w+/g, '')
    .replace(/^(?:we are hiring[:\s]*|lowongan kerja terbaru[:\s]*|internship alert[!:\s]*|resmi[!:\s]*)/i, '')
    .replace(/[!]+/g, '')
    .replace(/^[\*•\-\s]+/, '')
    .trim();

  // Ekstrak nama perusahaan dari caption penuh agar tidak tampil @username
  let company = account.replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const compMatch = mainText.match(/(PT\.?\s+[A-Za-z0-9\s&]+|CV\.?\s+[A-Za-z0-9\s&]+|Kementerian\s+[A-Za-z0-9\s&]+|Bank\s+[A-Za-z0-9\s&]+)/i);
  if (compMatch) {
    company = compMatch[1].split(/[,\n(]/)[0].trim();
  }

  // Seragamkan format judul (singkat, rapi, tanpa emoji/tanda kurung/ALL CAPS)
  let title = firstLine;
  title = title.replace(/\.\.\.$/, '');
  title = title.replace(/,\s*(?:Info Terbaru|Dibuka Mulai|Rekrutmen|Terbuka|Total).*$/i, '');
  title = title.replace(/\([^)]*\)/g, '').replace(/\([^)]*$/i, '').replace(/\[[^\]]*\]/g, '');
  title = title.replace(/\s*\|.*$/i, '');
  title = title.replace(/,\s*$/, '').replace(/\s+/g, ' ').trim();

  if (title === title.toUpperCase() && title.length > 5) {
    title = title.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }
  if (title.length > 55) {
    title = title.substring(0, 52).trim();
  }

  // Apply url
  let applyUrl = postUrl;
  const linkMatch = mainText.match(/(https?:\/\/[^\s]+)/i);
  if (linkMatch && !linkMatch[1].includes('instagram.com')) {
    applyUrl = linkMatch[1];
  }

  const reqs = [];
  const eduMatch = mainText.match(/\b(SMA\/SMK|SMA|SMK|D3|S1|Fresh Graduate|Semua Jurusan)\b/gi);
  if (eduMatch) {
    const uniq = Array.from(new Map(eduMatch.map(v => [v.toLowerCase(), v])).values());
    reqs.push(`Kualifikasi: ${uniq.join(', ')}`);
  }
  reqs.push('Persyaratan & info lengkap tertera pada poster resmi');
  reqs.push(`Tautan pendaftaran: ${applyUrl}`);

  const lowerText = mainText.toLowerCase();
  let type = 'Fresh Graduate';
  if (lowerText.includes('magang') || lowerText.includes('intern') || account.includes('magang')) {
    type = 'Magang (Internship)';
  } else if (lowerText.includes('cpns') || lowerText.includes('bumn') || account.includes('bumn')) {
    type = 'BUMN / Instansi';
  }

  let category = 'Technology & Business';
  if (lowerText.includes('cpns') || lowerText.includes('kementerian') || lowerText.includes('bumn')) {
    category = 'Operasional & Bisnis';
  } else if (lowerText.includes('coding') || lowerText.includes('developer') || lowerText.includes('tech') || lowerText.includes('it')) {
    category = 'Technology & IT';
  } else if (lowerText.includes('desain') || lowerText.includes('design') || lowerText.includes('creative')) {
    category = 'Design & Creative';
  }

  return {
    id: 'ig-' + Math.random().toString(36).substring(2, 9),
    title: title || `Lowongan Kerja @${account}`,
    company: company,
    category: category,
    type: type,
    workMode: 'WFO / Hybrid',
    location: 'Indonesia (Lihat Pamflet)',
    salary: 'Kompetitif (Standar Industri)',
    deadline: 'Lihat Detail Poster',
    postedAt: new Date().toISOString(),
    postedTime: 'Postingan Terkini',
    source: `Instagram: @${account}`,
    sourceUrl: postUrl,
    posterImage: posterImage || '',
    description: contentLines.slice(0, 3).join(' ') || mainText.substring(0, 240),
    requirements: reqs,
    applyUrl: applyUrl,
    applyEmail: '',
    status: 'Available'
  };
}

async function scrapeAllFollowingFeeds() {
  console.log('=== SCRAPER MULTI-AKUN INSTAGRAM FOLLOWING ===');

  let followingList = [];
  try {
    followingList = JSON.parse(fs.readFileSync(FOLLOWING_FILE, 'utf-8'));
  } catch (e) {
    followingList = ['instalowongan'];
  }

  // Filter akun yang relevan dengan loker & magang
  const prioritized = followingList.filter(isLokerAccount);
  const remaining = followingList.filter(a => !isLokerAccount(a));
  const targetAccounts = Array.from(new Set(['instalowongan', ...prioritized, ...remaining])).slice(0, 15);

  console.log(`Menargetkan ${targetAccounts.length} akun loker prioritas:`);
  console.log(targetAccounts);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    userDataDir: USER_DATA_DIR,
    args: getChromeArgs()
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  await page.setCookie({
    name: 'sessionid',
    value: SESSION_ID,
    domain: '.instagram.com',
    path: '/',
    httpOnly: true,
    secure: true
  });

  const scrapedList = [];

  try {
    for (const account of targetAccounts) {
      console.log(`\n--> Buka feed @${account}...`);
      try {
        await page.goto(`https://www.instagram.com/${account}/`, { waitUntil: 'domcontentloaded', timeout: 25000 });
        await sleep(3000);

        // Ambil 3 postingan teratas per akun
        const posts = await page.evaluate(() => {
          const anchors = Array.from(document.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]'));
          const seen = new Set();
          const items = [];
          for (const a of anchors) {
            const rawHref = a.getAttribute('href') || '';
            const match = rawHref.match(/\/(?:p|reel)\/([a-zA-Z0-9_-]+)/);
            if (match && !seen.has(match[1])) {
              seen.add(match[1]);
              const img = a.querySelector('img');
              items.push({
                url: `https://www.instagram.com/p/${match[1]}/`,
                imgSrc: img ? img.getAttribute('src') : '',
                alt: img ? (img.getAttribute('alt') || '') : ''
              });
              if (items.length >= 3) break;
            }
          }
          return items;
        });

        console.log(`Ditemukan ${posts.length} postingan dari @${account}`);

        for (const p of posts) {
          try {
            await page.goto(p.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
            await sleep(2500);

            const postData = await page.evaluate(() => {
              const IG_NOISE = ['terms of use', 'privacy policy', 'never miss a post', 'sign up', 'log in'];
              const candidates = Array.from(document.querySelectorAll('span, div[dir="auto"], h1'))
                .map(el => el.innerText ? el.innerText.trim() : '')
                .filter(t => t.length > 25);

              let caption = '';
              for (const t of candidates) {
                const lower = t.toLowerCase();
                if (!IG_NOISE.some(n => lower.includes(n))) {
                  caption = t;
                  break;
                }
              }

              const mainImg = document.querySelector('article img[style*="object-fit"], article img');
              const fullImg = mainImg ? mainImg.getAttribute('src') : '';

              return { caption, fullImg };
            });

            const parsed = cleanPostCaption(
              postData.caption || p.alt,
              p.url,
              postData.fullImg || p.imgSrc,
              account
            );

            // Validasi filter ketat: Hanya simpan jika benar-benar info loker, magang, pelatihan, atau tes
            if (!isLegitCareerPost(parsed.title, parsed.description)) {
              console.log(`[SKIP JUNK/NON-CAREER] @${account} -> "${parsed.title}"`);
              continue;
            }

            console.log(`[OK TERVERIFIKASI] @${account} -> "${parsed.title}"`);
            scrapedList.push(parsed);

          } catch (postErr) {
            console.log(`Gagal memuat post ${p.url}: ${postErr.message}`);
          }
        }

      } catch (accErr) {
        console.log(`Gagal memuat akun @${account}: ${accErr.message}`);
      }
    }

    if (scrapedList.length > 0) {
      console.log(`\nTOTAL POSTINGAN TERKUMPUL: ${scrapedList.length}`);

      let currentJobs = [];
      try {
        currentJobs = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
      } catch (e) {
        currentJobs = [];
      }

      // Pertahankan semua data yang sudah ada (termasuk judul yang sudah dirapikan),
      // hanya tambahkan postingan baru yang belum ada berdasarkan sourceUrl
      const map = new Map();
      for (const item of currentJobs) {
        map.set(item.sourceUrl, item);
      }

      const brandNew = [];
      for (const item of scrapedList) {
        if (!map.has(item.sourceUrl)) {
          map.set(item.sourceUrl, item);
          brandNew.push(item);
        }
      }

      const finalJobs = [...brandNew, ...currentJobs];
      fs.writeFileSync(JOBS_FILE, JSON.stringify(finalJobs, null, 2), 'utf-8');
      console.log(`Database diperbarui: +${brandNew.length} postingan baru. Total ${finalJobs.length} lowongan.`);
    }

  } catch (err) {
    console.error('Fatal scraping error:', err);
  } finally {
    await browser.close();
    console.log('=== SELESAI ===');
  }
}

scrapeAllFollowingFeeds();
