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

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const BLOCKED_WORDS = [
  'bimbel', 'aptaschool', 'buku cpns', 'tryout', 'to cpns',
  'promo', 'diskon', 'skd', 'skb', 'berbayar', 'jasa joki',
  'giveaway', 'paid promote', 'endorse'
];

function cleanPostCaption(caption, postUrl, posterImage, account) {
  // Jika caption diawali nama akun atau username, buang bagian header akunnya
  let text = caption;
  // Contoh format: "instalowongan\n2d\n#Lowongan..." atau "instalowongan and jobsid.co..."
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  
  // Cari baris pertama yang memuat info lowongan sebenarnya (misal ada '#Lowongan', 'PT', 'Kementerian', 'Open', dsb)
  let contentLines = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    // Lewati baris nama akun atau waktu seperti "2d", "1w", "instalowongan"
    if (l.toLowerCase() === account.toLowerCase() || l.match(/^[0-9]+[dwmhy]$/) || l.includes('and jobsid.co')) {
      continue;
    }
    contentLines.push(l);
  }

  const mainText = contentLines.join('\n');
  let firstLine = contentLines[0] || lines[0] || `Lowongan Kerja @${account}`;

  // Bersihkan hashtag dan prefix #Lowongan
  firstLine = firstLine.replace(/^#Lowongan\s+/i, '').replace(/#\w+/g, '').replace(/^[\*•\-\s]+/, '').trim();

  // Ekstrak nama instansi / perusahaan
  let company = `@${account} (Instagram Partner)`;
  const compMatch = firstLine.match(/(PT\s+[A-Za-z0-9\s&()]+|Kementerian\s+[A-Za-z0-9\s&()]+|BUMN\s+[A-Za-z0-9\s&()]+|Bank\s+[A-Za-z0-9\s&()]+|RS\s+[A-Za-z0-9\s&()]+)/i);
  if (compMatch) {
    company = compMatch[1].split(',')[0].split('(')[0].trim();
  }

  // Format judul agar singkat, padat, dan scannable (Anti-Slop)
  let title = firstLine;
  title = title.replace(/\.\.\.$/, '');
  title = title.replace(/,\s*(?:Info Terbaru|Dibuka Mulai|Rekrutmen|Terbuka|Total).*$/i, '');
  title = title.replace(/\([^)]*$/i, ''); // buang kurung gantung
  title = title.replace(/\s*\((?:Total|Info|Terbuka|Min\.|Group|Per|SMA|D3|S1)[^)]*\)/gi, '');
  title = title.replace(/\s*\|.*$/i, '');
  title = title.replace(/,\s*$/, '').trim();

  if (title.length > 55) {
    title = title.substring(0, 52).trim() + '...';
  }

  // Tautan pendaftaran resmi
  let applyUrl = postUrl;
  const linkMatch = mainText.match(/(https?:\/\/[^\s]+)/i);
  if (linkMatch && !linkMatch[1].includes('instagram.com')) {
    applyUrl = linkMatch[1];
  }

  // Kualifikasi pendidikan
  const reqs = [];
  const eduMatch = mainText.match(/\b(SMA\/SMK|SMA|SMK|D3|S1|Fresh Graduate|Semua Jurusan)\b/gi);
  if (eduMatch) {
    const uniq = Array.from(new Map(eduMatch.map(v => [v.toLowerCase(), v])).values());
    reqs.push(`Kualifikasi Pendidikan: ${uniq.join(', ')}`);
  }
  reqs.push('Kualifikasi lengkap & tatacara melamar tertera pada poster postingan');
  reqs.push(`Pendaftaran resmi: ${applyUrl}`);

  // Tipe & Kategori
  const lowerText = mainText.toLowerCase();
  let type = 'Fresh Graduate';
  if (lowerText.includes('magang') || lowerText.includes('intern')) {
    type = 'Magang (Internship)';
  } else if (lowerText.includes('cpns') || lowerText.includes('bumn')) {
    type = 'BUMN / Instansi';
  }

  let category = 'Technology & Business';
  if (lowerText.includes('cpns') || lowerText.includes('kementerian') || lowerText.includes('bumn')) {
    category = 'Operasional & Bisnis';
  } else if (lowerText.includes('desain') || lowerText.includes('design') || lowerText.includes('creative')) {
    category = 'Design & Creative';
  }

  const description = contentLines.slice(0, 3).join(' ') || mainText.substring(0, 240);

  return {
    id: 'ig-' + Math.random().toString(36).substring(2, 9),
    title: title || `Lowongan Kerja @${account}`,
    company: company,
    category: category,
    type: type,
    workMode: 'WFO / Hybrid',
    location: 'Indonesia (Lihat Detail Poster)',
    salary: 'Kompetitif (Standar Industri)',
    deadline: 'Lihat Detail Poster',
    postedAt: new Date().toISOString(),
    postedTime: 'Postingan Terkini',
    source: `Instagram: @${account}`,
    sourceUrl: postUrl,
    posterImage: posterImage || '',
    description: description.substring(0, 280),
    requirements: reqs,
    applyUrl: applyUrl,
    applyEmail: '',
    status: 'Available'
  };
}

async function scrapeInstagramDetail() {
  console.log('=== SCRAPER INSTAGRAM: MEMBACA CAPTION POSTINGAN SEBENARNYA ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: false,
    userDataDir: USER_DATA_DIR,
    args: getChromeArgs()
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    const targets = ['instalowongan'];
    const scrapedList = [];

    for (const account of targets) {
      console.log(`--> Membuka feed profil: https://www.instagram.com/${account}/`);
      await page.goto(`https://www.instagram.com/${account}/`, { waitUntil: 'domcontentloaded', timeout: 40000 });
      await sleep(4000);

      const postUrls = await page.evaluate(() => {
        const anchors = Array.from(document.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]'));
        const seen = new Set();
        const urls = [];

        for (const a of anchors) {
          const rawHref = a.getAttribute('href');
          if (!rawHref) continue;
          if (rawHref.includes('aptaschool') || rawHref.includes('bimbel')) continue;

          const match = rawHref.match(/\/(?:p|reel)\/([a-zA-Z0-9_-]+)/);
          if (match && !seen.has(match[1])) {
            seen.add(match[1]);
            const img = a.querySelector('img');
            urls.push({
              url: `https://www.instagram.com/p/${match[1]}/`,
              imgSrc: img ? img.getAttribute('src') : ''
            });
          }
        }
        return urls;
      });

      console.log(`Ditemukan ${postUrls.length} postingan di feed @${account}`);

      for (let i = 0; i < Math.min(6, postUrls.length); i++) {
        const item = postUrls[i];
        console.log(`\n[${i + 1}/6] Membuka postingan: ${item.url}`);

        try {
          await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          await sleep(3500);

          const postData = await page.evaluate(() => {
            const IG_NOISE = [
              'terms of use',
              'privacy policy',
              'never miss a post',
              'sign up',
              'log in',
              'more posts from',
              'contact uploading',
              'meta ©'
            ];

            const candidates = Array.from(document.querySelectorAll('span, div[dir="auto"], h1'))
              .map(el => el.innerText ? el.innerText.trim() : '')
              .filter(t => t.length > 25);

            let caption = '';
            for (const t of candidates) {
              const lower = t.toLowerCase();
              const isNoise = IG_NOISE.some(n => lower.includes(n));
              // Caption harus memiliki panjang > 40 dan memuat hashtag atau kata kunci loker
              if (!isNoise && (lower.includes('#lowongan') || lower.includes('pt ') || lower.includes('loker') || lower.includes('kementerian') || lower.includes('posisi') || lower.includes('kualifikasi'))) {
                caption = t;
                break;
              }
            }

            // Fallback jika tidak ada hashtag #lowongan
            if (!caption) {
              for (const t of candidates) {
                const lower = t.toLowerCase();
                const isNoise = IG_NOISE.some(n => lower.includes(n));
                if (!isNoise && t.length > 50 && !t.startsWith('instalowongan\nand')) {
                  caption = t;
                  break;
                }
              }
            }

            const mainImg = document.querySelector('article img[style*="object-fit"], article img');
            const fullImg = mainImg ? mainImg.getAttribute('src') : '';

            return { caption, fullImg };
          });

          if (!postData.caption) {
            console.log(`-> Caption spesifik tidak ditemukan, dilewati.`);
            continue;
          }

          const isBlocked = BLOCKED_WORDS.some(w => postData.caption.toLowerCase().includes(w));
          if (isBlocked) {
            console.log(`-> Dilewati (Terdeteksi promosi/bimbel non-loker).`);
            continue;
          }

          const parsedJob = cleanPostCaption(
            postData.caption,
            item.url,
            postData.fullImg || item.imgSrc,
            account
          );

          console.log(`-> Judul Asli: "${parsedJob.title}"`);
          console.log(`-> Perusahaan: "${parsedJob.company}"`);
          console.log(`-> Apply Link: "${parsedJob.applyUrl}"`);

          scrapedList.push(parsedJob);

        } catch (postErr) {
          console.error(`Gagal membaca postingan ${item.url}:`, postErr.message);
        }
      }
    }

    if (scrapedList.length > 0) {
      console.log(`\nSukses mengumpulkan ${scrapedList.length} postingan Instagram dengan detail LENGKAP!`);

      let currentJobs = [];
      try {
        currentJobs = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
      } catch (e) {
        currentJobs = [];
      }

      const nonIgJobs = currentJobs.filter(j => !j.id.startsWith('ig-'));
      const finalJobs = [...scrapedList, ...nonIgJobs];
      fs.writeFileSync(JOBS_FILE, JSON.stringify(finalJobs, null, 2), 'utf-8');
      console.log(`Database tersimpan: Total ${finalJobs.length} lowongan siap ditampilkan.`);
    }

  } catch (err) {
    console.error('Scraping error:', err.message);
  } finally {
    await browser.close();
    console.log('=== SELESAI ===');
  }
}

scrapeInstagramDetail();
