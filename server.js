const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const { runCrawlerSync, triggerInstagramScrape, getSyncStatus, readJobs } = require('./engine/crawler');
const { searchJobsLive } = require('./engine/live-search');

const JOBS_FILE = path.join(__dirname, 'data/jobs.json');
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const MAX_BODY_BYTES = 16 * 1024; // 16 KB
const MAX_SSE_CLIENTS = 100;

const sseClients = new Set();
const rateBuckets = new Map(); // "bucket:ip" -> { count, resetAt }

const ALLOWED_ORIGINS = new Set([
  'https://karirku.online',
  'https://www.karirku.online',
  'https://karirku-production.up.railway.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
]);

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(ip, bucket, limit, windowMs) {
  const now = Date.now();
  const key = `${bucket}:${ip}`;
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    if (rateBuckets.size > 2000) rateBuckets.clear();
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf-8') || '{}'));
      } catch (e) {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function setSecurityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
  );

  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
}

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

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname || '/';
  const method = req.method;
  const ip = getClientIp(req);

  setSecurityHeaders(req, res);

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

    // Urutkan dari lowongan paling baru, lalu selang-seling antar portal agar bervariasi
    const bySource = new Map();
    const sorted = [...jobs].sort((a, b) => (Date.parse(b.postedAt || 0) || 0) - (Date.parse(a.postedAt || 0) || 0));
    for (const j of sorted) {
      const s = (j.source || 'other').split(':')[0].trim().toLowerCase();
      if (!bySource.has(s)) bySource.set(s, []);
      bySource.get(s).push(j);
    }
    const mixed = [];
    const buckets = Array.from(bySource.values());
    let idx = 0;
    while (mixed.length < sorted.length) {
      let pushed = false;
      for (const b of buckets) {
        if (idx < b.length) {
          mixed.push(b[idx]);
          pushed = true;
        }
      }
      if (!pushed) break;
      idx++;
    }
    jobs = mixed;

    const { q, category, type, workMode, source } = parsedUrl.query;

    if (typeof q === 'string' && q.trim()) {
      const query = q.trim().slice(0, 80).toLowerCase();
      jobs = jobs.filter(j =>
        (j.title || '').toLowerCase().includes(query) ||
        (j.company || '').toLowerCase().includes(query) ||
        (j.location || '').toLowerCase().includes(query) ||
        (Array.isArray(j.requirements) && j.requirements.some(r => String(r).toLowerCase().includes(query)))
      );
    }

    if (category && category !== 'All') {
      jobs = jobs.filter(j => j.category === category);
    }

    if (type && type !== 'All') {
      jobs = jobs.filter(j => j.type === type);
    }

    if (workMode && workMode !== 'All') {
      jobs = jobs.filter(j => (j.workMode || '').toLowerCase().includes(String(workMode).toLowerCase()));
    }

    if (source && source !== 'All') {
      jobs = jobs.filter(j => (j.source || '').toLowerCase().includes(String(source).toLowerCase()));
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ total: jobs.length, jobs }));
    return;
  }

  // Real-time live search across external sources (rate-limited)
  if (pathname === '/api/search-live' && method === 'GET') {
    if (!checkRateLimit(ip, 'search', 25, 60 * 1000)) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Terlalu banyak pencarian. Coba lagi sebentar.' }));
      return;
    }

    const q = String(parsedUrl.query.q || '').trim().slice(0, 80);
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
        console.error('[API /search-live ERR]', err.message);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Gagal mencari lowongan saat ini.' }));
      });
    return;
  }

  // Real-time Server-Sent Events stream (bounded)
  if (pathname === '/api/events' && method === 'GET') {
    if (sseClients.size >= MAX_SSE_CLIENTS) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Server sibuk' }));
      return;
    }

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

  // Trigger automated crawler (rate-limited: max 2 per 5 min per IP)
  if (pathname === '/api/sync' && method === 'POST') {
    if (!checkRateLimit(ip, 'sync', 2, 5 * 60 * 1000)) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Sinkronisasi baru saja dijalankan. Tunggu beberapa menit.' }));
      return;
    }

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
        console.error('[API /sync ERR]', err.message);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Gagal sinkronisasi data.' }));
      });
    return;
  }

  // CV / Skills Matcher (bounded body + rate-limited)
  if (pathname === '/api/match-cv' && method === 'POST') {
    if (!checkRateLimit(ip, 'match', 20, 60 * 1000)) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Terlalu banyak permintaan.' }));
      return;
    }

    readJsonBody(req)
      .then(payload => {
        const userSkills = String(payload.userSkills || '').slice(0, 300);
        const major = String(payload.major || '').slice(0, 150);
        const jobs = readJobs();
        const skillTokens = userSkills.toLowerCase().split(/[\s,]+/).filter(s => s.length > 2).slice(0, 25);
        const majorTokens = major.toLowerCase().split(/[\s,]+/).filter(s => s.length > 2).slice(0, 15);
        const allUserTokens = [...new Set([...skillTokens, ...majorTokens])];

        const scoredJobs = jobs.map(job => {
          const reqText = (job.requirements || []).join(' ').toLowerCase();
          const titleText = (job.title || '').toLowerCase();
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
      })
      .catch(err => {
        const code = err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
        res.writeHead(code, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: code === 413 ? 'Payload terlalu besar' : 'Payload tidak valid' }));
      });
    return;
  }

  // Block unknown /api/* routes cleanly
  if (pathname.startsWith('/api/')) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
    return;
  }

  // Static file handler (strict Path Traversal protection)
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch (e) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad Request');
    return;
  }

  if (decodedPath.includes('\0')) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad Request');
    return;
  }

  const relPath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^[/\\]+/, '');
  const filePath = path.resolve(PUBLIC_DIR, relPath);

  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // Missing assets (.css, .js, images, etc.) -> return 404, never HTML
        if (ext && ext !== '.html') {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('404 Not Found');
          return;
        }
        // Old/unknown page URLs (e.g. /p/profil.html) -> 301 redirect to homepage
        res.writeHead(301, { 'Location': '/' });
        res.end();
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
