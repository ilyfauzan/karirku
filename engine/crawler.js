const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { runLiveScraper } = require('./live-scraper');

const JOBS_FILE = path.join(__dirname, '../data/jobs.json');

const SCRAPERS = {
  instagram: { script: path.join(__dirname, 'scrape-following-feeds.mjs'), running: false },
  glints: { script: path.join(__dirname, 'glints-scraper.mjs'), running: false },
  kalibrr: { script: path.join(__dirname, 'kalibrr-scraper.mjs'), running: false },
  jobstreet: { script: path.join(__dirname, 'jobstreet-scraper.mjs'), running: false },
  dealls: { script: path.join(__dirname, 'dealls-scraper.mjs'), running: false }
};

let isSyncing = false;
let lastSyncAt = null;

function readJobs() {
  try {
    const raw = fs.readFileSync(JOBS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function saveJobs(jobs) {
  const tmpFile = `${JOBS_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(jobs, null, 2), 'utf-8');
  fs.renameSync(tmpFile, JOBS_FILE);
}

function triggerBackgroundScraper(key, onComplete) {
  const entry = SCRAPERS[key];
  if (!entry || entry.running) return false;
  entry.running = true;
  console.log(`[REALTIME] Memulai background scraping ${key}...`);

  const child = spawn(process.execPath, [entry.script], {
    cwd: path.join(__dirname, '..'),
    stdio: 'pipe'
  });

  const killTimer = setTimeout(() => {
    if (entry.running) {
      console.error(`[${key.toUpperCase()} TIMEOUT] Menghentikan scraper setelah 3 menit`);
      child.kill('SIGTERM');
    }
  }, 3 * 60 * 1000);

  child.stdout.on('data', (chunk) => {
    const line = chunk.toString().trim();
    if (line) console.log(`[${key.toUpperCase()}] ${line}`);
  });

  child.stderr.on('data', (chunk) => {
    const line = chunk.toString().trim();
    if (line) console.error(`[${key.toUpperCase()} ERR] ${line}`);
  });

  child.on('close', () => {
    clearTimeout(killTimer);
    entry.running = false;
    lastSyncAt = new Date().toISOString();
    if (typeof onComplete === 'function') onComplete();
  });

  child.on('error', () => {
    clearTimeout(killTimer);
    entry.running = false;
  });

  return true;
}

function triggerInstagramScrape(onComplete) {
  return triggerBackgroundScraper('instagram', onComplete);
}

async function runCrawlerSync(options = {}) {
  const { includeInstagram = true, onComplete } = options;
  if (isSyncing) {
    return {
      success: true,
      alreadyRunning: true,
      totalJobs: readJobs().length,
      lastSyncAt,
      logs: ['Sinkronisasi sedang berjalan di latar belakang...']
    };
  }

  isSyncing = true;
  const logs = [];
  logs.push(`[${new Date().toLocaleTimeString('id-ID')}] Menghubungkan ke LinkedIn, Jobstreet, Glints, Kalibrr & Instagram...`);

  try {
    await runLiveScraper();
    lastSyncAt = new Date().toISOString();

    triggerBackgroundScraper('glints', onComplete);
    triggerBackgroundScraper('kalibrr', onComplete);
    triggerBackgroundScraper('jobstreet', onComplete);
    triggerBackgroundScraper('dealls', onComplete);
    if (includeInstagram) {
      triggerBackgroundScraper('instagram', onComplete);
    }

    const updatedJobs = readJobs();
    logs.push(`[LIVE] Data diperbarui (${updatedJobs.length} lowongan aktif).`);

    return {
      success: true,
      totalJobs: updatedJobs.length,
      instagramScraping: SCRAPERS.instagram.running,
      lastSyncAt,
      logs
    };
  } catch (err) {
    logs.push(`[ERROR] Gagal sinkronisasi live: ${err.message}`);
    return {
      success: false,
      logs
    };
  } finally {
    isSyncing = false;
  }
}

function getSyncStatus() {
  return {
    isSyncing,
    isInstagramScraping: SCRAPERS.instagram.running,
    lastSyncAt
  };
}

module.exports = {
  runCrawlerSync,
  triggerInstagramScrape,
  getSyncStatus,
  readJobs,
  saveJobs
};
