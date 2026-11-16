const fs = require('fs');
const path = require('path');
const { runLiveScraper } = require('./live-scraper');

const JOBS_FILE = path.join(__dirname, '../data/jobs.json');

function readJobs() {
  try {
    const raw = fs.readFileSync(JOBS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function saveJobs(jobs) {
  fs.writeFileSync(JOBS_FILE, JSON.stringify(jobs, null, 2), 'utf-8');
}

async function runCrawlerSync() {
  const logs = [];
  logs.push(`[${new Date().toLocaleTimeString('id-ID')}] Menghubungkan ke Guest API LinkedIn Indonesia...`);
  
  try {
    await runLiveScraper();
    const updatedJobs = readJobs();
    logs.push(`[LIVE] Sukses menyedot lowongan asli dari LinkedIn Jobs Indonesia.`);
    logs.push(`[INFO] Total ${updatedJobs.length} lowongan aktif terverifikasi saat ini.`);
    return {
      success: true,
      totalJobs: updatedJobs.length,
      logs
    };
  } catch (err) {
    logs.push(`[ERROR] Gagal sinkronisasi live: ${err.message}`);
    return {
      success: false,
      logs
    };
  }
}

module.exports = {
  runCrawlerSync,
  readJobs,
  saveJobs
};
