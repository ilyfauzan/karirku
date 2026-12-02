const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const { runCrawlerSync, triggerInstagramScrape, getSyncStatus, readJobs, saveJobs } = require('./engine/crawler');
const { searchJobsLive } = require('./engine/live-search');

const JOBS_FILE = path.join(__dirname, 'data/jobs.json');
const sseClients = new Set();

function broadcastJobsUpdated(reason = 'sync') {
  const payload = JSON.stringify({
    type: 'jobs-updated',
    reason,
    totalJobs: readJobs().length,
    updatedAt: new Date().toISOString()
  });
  for (const client of sseClients) {
    try {
      client.write(`data: ${payload}\n\n`);
    } catch (e) {
      sseClients.delete(client);
    }
  }
}

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const CHANNELS_FILE = path.join(__dirname, 'data/channels.json');
const TRACKING_FILE = path.join(__dirname, 'data/tracking.json');

// Ensure tracking file exists
if (!fs.existsSync(TRACKING_FILE)) {
  fs.writeFileSync(TRACKING_FILE, JSON.stringify({}, null, 2), 'utf-8');
}

function getTrackingData() {
  try {
    return JSON.parse(fs.readFileSync(TRACKING_FILE, 'utf-8'));
  } catch (e) {
    return {};
  }
}

function saveTrackingData(data) {
  fs.writeFileSync(TRACKING_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API Routes
  if (pathname === '/api/jobs' && method === 'GET') {
    // Stale-while-revalidate: jika data > 10 menit sejak sync terakhir, otomatis refresh di background
    const status = getSyncStatus();
    const lastMs = status.lastSyncAt ? new Date(status.lastSyncAt).getTime() : 0;
    if (!status.isSyncing && (Date.now() - lastMs > 10 * 60 * 1000)) {
      runCrawlerSync({
        includeInstagram: true,
        onComplete: () => broadcastJobsUpdated('visit-auto-sync')
      }).then(() => broadcastJobsUpdated('visit-auto-sync')).catch(() => {});
    }

    let jobs = readJobs();
    const tracking = getTrackingData();

    // Attach tracking status to each job
    jobs = jobs.map(j => ({
      ...j,
      userStatus: tracking[j.id] || 'None'
    }));

    const { q, category, type, workMode, source } = parsedUrl.query;

    if (q) {
      const query = q.toLowerCase();
      jobs = jobs.filter(j => 
        j.title.toLowerCase().includes(query) ||
        j.company.toLowerCase().includes(query) ||
        j.location.toLowerCase().includes(query) ||
        (j.requirements && j.requirements.some(r => r.toLowerCase().includes(query)))
      );
    }

    if (category && category !== 'All') {
      jobs = jobs.filter(j => j.category === category);
    }

    if (type && type !== 'All') {
      jobs = jobs.filter(j => j.type === type);
    }

    if (workMode && workMode !== 'All') {
      jobs = jobs.filter(j => j.workMode.toLowerCase().includes(workMode.toLowerCase()));
    }

    if (source && source !== 'All') {
      jobs = jobs.filter(j => (j.source || '').toLowerCase().includes(source.toLowerCase()));
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ total: jobs.length, jobs }));
    return;
  }

  // Real-time live search across external sources
  if (pathname === '/api/search-live' && method === 'GET') {
    const q = (parsedUrl.query.q || '').trim();
    if (q.length < 2) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ query: q, addedCount: 0, liveJobs: [] }));
      return;
    }

    searchJobsLive(q, () => broadcastJobsUpdated('live-search-portals'))
      .then(result => {
        if (result.addedCount > 0) broadcastJobsUpdated('live-search');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      })
      .catch(err => {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      });
    return;
  }

  // Real-time Server-Sent Events stream
  if (pathname === '/api/events' && method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });
    res.write(`data: ${JSON.stringify({ type: 'connected', totalJobs: readJobs().length, ...getSyncStatus() })}\n\n`);
    sseClients.add(res);

    const keepAlive = setInterval(() => {
      try { res.write(': ping\n\n'); } catch (e) {}
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
    return;
  }

  // Sync status endpoint
  if (pathname === '/api/sync-status' && method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ totalJobs: readJobs().length, ...getSyncStatus() }));
    return;
  }

  // Trigger automated crawler (LinkedIn + Instagram real-time)
  if (pathname === '/api/sync' && method === 'POST') {
    runCrawlerSync({
      includeInstagram: true,
      onComplete: () => broadcastJobsUpdated('instagram-sync')
    })
      .then(result => {
        broadcastJobsUpdated('manual-sync');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      })
      .catch(err => {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      });
    return;
  }

  // Get monitored channels & sources
  if (pathname === '/api/channels' && method === 'GET') {
    try {
      const data = fs.readFileSync(CHANNELS_FILE, 'utf-8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Gagal membaca daftar channel' }));
    }
    return;
  }

  // Update application tracking status
  if (pathname === '/api/track' && method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { jobId, status } = JSON.parse(body);
        const tracking = getTrackingData();
        tracking[jobId] = status;
        saveTrackingData(tracking);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, jobId, status }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid payload' }));
      }
    });
    return;
  }

  // CV / Skills Matcher
  if (pathname === '/api/match-cv' && method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { userSkills, major } = JSON.parse(body);
        const jobs = readJobs();
        const skillTokens = (userSkills || '').toLowerCase().split(/[\s,]+/).filter(s => s.length > 2);
        const majorTokens = (major || '').toLowerCase().split(/[\s,]+/).filter(s => s.length > 2);
        const allUserTokens = [...new Set([...skillTokens, ...majorTokens])];

        const scoredJobs = jobs.map(job => {
          const reqText = (job.requirements || []).join(' ').toLowerCase();
          const titleText = job.title.toLowerCase();
          const descText = (job.description || '').toLowerCase();
          const haystack = `${titleText} ${descText} ${reqText}`;

          let matches = 0;
          const matchedKeywords = [];

          for (const token of allUserTokens) {
            if (haystack.includes(token)) {
              matches++;
              matchedKeywords.push(token);
            }
          }

          let score = Math.min(95, Math.round((matches / Math.max(3, (job.requirements || []).length)) * 100));
          if (score < 30 && matches > 0) score = 45;
          if (matches === 0) score = 15;

          return {
            id: job.id,
            matchScore: score,
            matchedKeywords
          };
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ results: scoredJobs }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid CV payload' }));
      }
    });
    return;
  }

  // Static file handler
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // Fallback to index.html for SPA
        fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (err2, fallbackContent) => {
          if (err2) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(fallbackContent);
          }
        });
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Server Error');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Karirku Engine aktif di http://localhost:${PORT}`);

  // Watch jobs.json for any updates and push real-time to connected browsers
  fs.watchFile(JOBS_FILE, { interval: 2000 }, (curr, prev) => {
    if (curr.mtimeMs !== prev.mtimeMs) {
      broadcastJobsUpdated('file-change');
    }
  });

  // Auto-sync LinkedIn real-time setiap 15 menit
  setInterval(() => {
    console.log('[AUTO-SYNC] Menjalankan sinkronisasi LinkedIn terjadwal...');
    runCrawlerSync({ includeInstagram: false })
      .then(() => broadcastJobsUpdated('auto-linkedin'))
      .catch(err => console.error('[AUTO-SYNC ERR]', err.message));
  }, 15 * 60 * 1000);

  // Auto-scrape Instagram following feeds setiap 60 menit
  setInterval(() => {
    console.log('[AUTO-SYNC] Menjalankan scraping Instagram terjadwal...');
    triggerInstagramScrape(() => broadcastJobsUpdated('auto-instagram'));
  }, 60 * 60 * 1000);

  // Warm sync saat server baru menyala (5 detik setelah boot)
  setTimeout(() => {
    runCrawlerSync({ includeInstagram: false })
      .then(() => broadcastJobsUpdated('startup-sync'))
      .catch(err => console.error('[STARTUP-SYNC ERR]', err.message));
  }, 5000);
});
