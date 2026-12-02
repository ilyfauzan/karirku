const fs = require('fs');
const path = require('path');
const { scrapeLinkedInJobs, cleanText } = require('./live-scraper');
const { getChromePath, getChromeArgs } = require('./chrome-config');

const JOBS_FILE = path.join(__dirname, '../data/jobs.json');
const CHROME_PATH = getChromePath();
const queryCache = new Map();
const searchResultsCache = new Map(); // Keep live search results per query without polluting general home feed
let isChromeSearching = false;

// Limit concurrent LinkedIn requests (avoid being throttled), with timeout + one retry
let liActive = 0;
const liWaiters = [];
async function liAcquire() {
  if (liActive < 1) { liActive++; return; }
  await new Promise(r => liWaiters.push(r));
  liActive++;
}
function liRelease() {
  liActive--;
  const next = liWaiters.shift();
  if (next) next();
}
function withTimeout(promise, ms, label) {
  let t;
  const timeout = new Promise((_, rej) => { t = setTimeout(() => rej(new Error(label + ' timeout')), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(t));
}
const liTermCache = new Map(); // "term|page" -> { at, items }  (cuts repeat hits so LinkedIn doesn't 429)
async function linkedInSafe(term, page) {
  const key = term.toLowerCase() + '|' + page;
  const hit = liTermCache.get(key);
  if (hit && Date.now() - hit.at < 15 * 60 * 1000) return hit.items;

  await liAcquire();
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const items = await withTimeout(scrapeLinkedInJobs(term, page), 12000, 'linkedin');
        liTermCache.set(key, { at: Date.now(), items });
        await new Promise(r => setTimeout(r, 500)); // small gap between requests
        return items;
      } catch (e) {
        const throttled = /429/.test(e.message);
        if (attempt === 2) { console.log(`[LIVE-SEARCH] LinkedIn gagal untuk "${term}": ${e.message}`); return []; }
        await new Promise(r => setTimeout(r, throttled ? 3500 : 1200));
      }
    }
    return [];
  } finally {
    liRelease();
  }
}
function normalizeTitle(raw) {
  let t = cleanText(raw)
    .replace(/\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s*[-–]\s*(?:Penempatan|Jakarta|Surabaya|Bandung|Yogyakarta|Bali|Indonesia).*$/i, '')
    .replace(/\s+Penempatan\s+.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (t === t.toUpperCase() && t.length > 4) {
    t = t.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }
  return t;
}

function detectCategory(text) {
  const lower = (text || '').toLowerCase();
  if (lower.match(/design|desain|ui\/ux|ui\b|ux\b|graphic|visual|multimedia|creative|video/)) return 'Design & Creative';
  if (lower.match(/marketing|social media|content|brand|sales|growth|seo|copywriter/)) return 'Marketing & Content';
  if (lower.match(/finance|accounting|akuntan|akuntansi|audit|tax|pajak|bank/)) return 'Banking & Finance';
  if (lower.match(/hr\b|talent|admin|people|operations|operasional|recruitment|legal|hukum/)) return 'Administration & HR';
  if (lower.match(/software|frontend|backend|full stack|fullstack|developer|programmer|engineer|data analyst|data scientist|ai\b|system|tech|qa\b|devops|cloud|cyber|erp\b|web\b|\bit\b/)) return 'Technology & IT';
  return 'Umum & Operasional';
}

function saveLiveSearchCache(queryKey, items) {
  if (!items || items.length === 0) return [];
  const existing = searchResultsCache.get(queryKey) || [];
  const map = new Map();
  for (const j of existing) map.set(j.sourceUrl, j);

  const newlyAdded = [];
  for (const item of items) {
    if (!map.has(item.sourceUrl)) {
      map.set(item.sourceUrl, item);
      newlyAdded.push(item);
    }
  }
  searchResultsCache.set(queryKey, Array.from(map.values()));
  return newlyAdded;
}

async function searchDeallsLive(query) {
  const apiUrl = `https://api.sejutacita.id/v1/explore-job/job?page=1&limit=40&search=${encodeURIComponent(query)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  let res;
  try {
    res = await fetch(apiUrl, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) return [];

  const data = await res.json();
  const docs = (data.data && data.data.docs) ? data.data.docs : [];
  const jobs = [];

  for (const item of docs) {
    if (item.status !== 'active' || !item.slug || !item.role) continue;
    const title = normalizeTitle(item.role);
    const company = (item.company && item.company.name) ? cleanText(item.company.name) : 'Perusahaan Mitra Dealls';
    const companySlug = (item.company && item.company.slug) ? item.company.slug.trim() : '';
    const location = (item.city && item.city.name) ? cleanText(item.city.name) : 'Indonesia';
    const applyUrl = companySlug
      ? `https://dealls.com/loker/${item.slug}~${companySlug}`
      : `https://dealls.com/loker/${item.slug}`;

    const dlSkills = (item.skills || []).map(s => s && s.name).filter(Boolean).slice(0, 10);
    const pref = item.candidatePreference || {};
    const dlReqs = dlSkills.map(s => 'Keahlian: ' + s);
    if (pref.age && pref.age.restriction && (pref.age.min || pref.age.max)) dlReqs.push('Usia: ' + (pref.age.min || '-') + ' - ' + (pref.age.max || '-') + ' tahun');
    if (pref.major) dlReqs.push('Jurusan: ' + (Array.isArray(pref.major) ? pref.major.join(', ') : pref.major));
    const isIntern = title.toLowerCase().includes('intern') || title.toLowerCase().includes('magang') ||
      (Array.isArray(item.employmentTypes) && item.employmentTypes.includes('internship'));

    jobs.push({
      id: 'dl-' + item.slug.substring(0, 12),
      _dlId: item.id,
      title,
      company,
      category: detectCategory(title),
      type: isIntern ? 'Magang (Internship)' : 'Fresh Graduate',
      workMode: item.workplaceType === 'remote' ? 'Remote (WFH)' : 'WFO / Hybrid',
      location,
      salary: 'Kompetitif (Standar Industri)',
      deadline: 'Pendaftaran Masih Dibuka',
      postedAt: item.publishedAt || new Date().toISOString(),
      postedTime: 'Live Search',
      source: 'Dealls Jobs Live',
      sourceUrl: applyUrl,
      description: dlSkills.length ? `Keahlian yang dibutuhkan: ${dlSkills.join(', ')}.` : `Lowongan aktif untuk posisi ${title} di ${company}.`,
      requirements: dlReqs.length ? dlReqs : ['Detail kualifikasi tersedia pada halaman resmi Dealls'],
      applyUrl,
      applyEmail: '',
      status: 'Available'
    });
  }

  return jobs;
}

async function searchGlintsTab(browser, query) {
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');
  try {
    const url = `https://glints.com/id/opportunities/jobs/explore?keyword=${encodeURIComponent(query)}&country=ID&locationName=All+Cities%2FProvinces`;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await new Promise(r => setTimeout(r, 3500));
    const items = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a[href*="/id/opportunities/jobs/"]'));
      const res = [];
      const seen = new Set();
      for (const a of anchors) {
        const href = a.getAttribute('href') || '';
        if (!href || href.includes('/explore')) continue;
        const fullUrl = href.startsWith('http') ? href.split('?')[0] : 'https://glints.com' + href.split('?')[0];
        if (seen.has(fullUrl)) continue;
        seen.add(fullUrl);
        const rawTitle = (a.innerText || '').trim();
        if (!rawTitle || rawTitle.length < 3) continue;
        const card = a.parentElement?.parentElement?.parentElement?.parentElement || a.parentElement?.parentElement;
        const compEl = card ? card.querySelector('a[href*="/id/companies/"]') : null;
        const company = compEl ? (compEl.innerText || '').trim() : 'Perusahaan Mitra Glints';
        res.push({ rawTitle, company, fullUrl });
        if (res.length >= 30) break;
      }
      return res;
    });
    return items.map(c => {
      const title = normalizeTitle(c.rawTitle);
      return {
        id: 'gl-' + Math.random().toString(36).slice(2, 9),
        title,
        company: c.company,
        category: detectCategory(title),
        type: title.toLowerCase().includes('intern') || title.toLowerCase().includes('magang') ? 'Magang (Internship)' : 'Fresh Graduate',
        workMode: 'WFO / Hybrid',
        location: 'Indonesia',
        salary: 'Kompetitif (Standar Industri)',
        deadline: 'Pendaftaran Masih Dibuka',
        postedAt: new Date().toISOString(),
        postedTime: 'Live Search',
        source: 'Glints Indonesia',
        sourceUrl: c.fullUrl,
        description: `Lowongan aktif untuk posisi ${title} di ${c.company}.`,
        requirements: ['Detail kualifikasi tersedia pada halaman resmi Glints'],
        applyUrl: c.fullUrl,
        applyEmail: '',
        status: 'Available'
      };
    });
  } catch (e) {
    return [];
  } finally {
    await page.close().catch(() => {});
  }
}

async function searchKalibrrTab(browser, query) {
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');
  try {
    const slug = query.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const url = `https://www.kalibrr.com/id-ID/job-board/te/${encodeURIComponent(slug)}/1`;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await new Promise(r => setTimeout(r, 3500));
    const items = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a[href*="/c/"][href*="/jobs/"]'));
      const res = [];
      const seen = new Set();
      for (const a of anchors) {
        const href = a.getAttribute('href') || '';
        const fullUrl = href.startsWith('http') ? href.split('?')[0] : 'https://www.kalibrr.com' + href.split('?')[0];
        if (seen.has(fullUrl)) continue;
        seen.add(fullUrl);
        const rawTitle = (a.innerText || '').trim();
        if (!rawTitle || rawTitle.length < 3) continue;
        const card = a.closest('div[itemtype*="JobPosting"], div[class*="k-border"]') || a.parentElement?.parentElement?.parentElement;
        const compEl = card ? card.querySelector('a[href*="/c/"]:not([href*="/jobs/"])') : null;
        const company = compEl ? (compEl.innerText || '').trim() : 'Perusahaan Mitra Kalibrr';
        res.push({ rawTitle, company, fullUrl });
        if (res.length >= 30) break;
      }
      return res;
    });
    return items.map(c => {
      const title = normalizeTitle(c.rawTitle);
      return {
        id: 'kl-' + Math.random().toString(36).slice(2, 9),
        title,
        company: c.company,
        category: detectCategory(title),
        type: title.toLowerCase().includes('intern') || title.toLowerCase().includes('magang') ? 'Magang (Internship)' : 'Fresh Graduate',
        workMode: 'WFO / Hybrid',
        location: 'Indonesia',
        salary: 'Kompetitif (Standar Industri)',
        deadline: 'Pendaftaran Masih Dibuka',
        postedAt: new Date().toISOString(),
        postedTime: 'Live Search',
        source: 'Kalibrr Indonesia',
        sourceUrl: c.fullUrl,
        description: `Lowongan aktif untuk posisi ${title} di ${c.company}.`,
        requirements: ['Detail kualifikasi tersedia pada halaman resmi Kalibrr'],
        applyUrl: c.fullUrl,
        applyEmail: '',
        status: 'Available'
      };
    });
  } catch (e) {
    return [];
  } finally {
    await page.close().catch(() => {});
  }
}

async function searchJobstreetTab(browser, query) {
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');
  try {
    const slug = query.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const url = `https://id.jobstreet.com/id/${encodeURIComponent(slug)}-jobs`;
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 2500));
    const items = await page.evaluate(() => {
      const articles = Array.from(document.querySelectorAll('article'));
      const res = [];
      for (const art of articles) {
        const links = Array.from(art.querySelectorAll('a'));
        const titleEl = links.find(a => (a.getAttribute('href') || '').includes('/job/') && (a.innerText || '').trim().length > 2);
        if (!titleEl) continue;
        const match = (titleEl.getAttribute('href') || '').match(/\/job\/(\d+)/);
        if (!match) continue;
        const compEl = art.querySelector('a[data-automation="jobCompany"], span[data-automation="jobCompany"]');
        const locEl = art.querySelector('a[data-automation="jobLocation"], span[data-automation="jobLocation"]');
        res.push({
          jobId: match[1],
          rawTitle: (titleEl.innerText || '').trim(),
          company: compEl ? (compEl.innerText || '').trim() : 'Perusahaan Mitra Jobstreet',
          location: locEl ? (locEl.innerText || '').trim() : 'Indonesia',
          fullUrl: `https://id.jobstreet.com/id/job/${match[1]}`
        });
        if (res.length >= 30) break;
      }
      return res;
    });
    return items.map(c => {
      const title = normalizeTitle(c.rawTitle);
      return {
        id: 'js-' + c.jobId,
        title,
        company: c.company,
        category: detectCategory(title),
        type: title.toLowerCase().includes('intern') || title.toLowerCase().includes('magang') ? 'Magang (Internship)' : 'Fresh Graduate',
        workMode: 'WFO / Hybrid',
        location: c.location,
        salary: 'Kompetitif (Standar Industri)',
        deadline: 'Pendaftaran Masih Dibuka',
        postedAt: new Date().toISOString(),
        postedTime: 'Live Search',
        source: 'Jobstreet Indonesia',
        sourceUrl: c.fullUrl,
        description: `Lowongan aktif untuk posisi ${title} di ${c.company}.`,
        requirements: ['Detail kualifikasi tersedia pada halaman resmi Jobstreet'],
        applyUrl: c.fullUrl,
        applyEmail: '',
        status: 'Available'
      };
    });
  } catch (e) {
    return [];
  } finally {
    await page.close().catch(() => {});
  }
}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const { findMajors, matchesKeyword } = require('../public/majors.js');

const STOP_TOKENS = new Set(['teknik', 'ilmu', 'jurusan', 'prodi', 'fakultas', 'sarjana', 'semua', 'dan', 'untuk', 'yang', 'program', 'studi', 'lowongan', 'kerja', 'magang', 'loker']);

// ---------- Relevance (title + description + qualifications vs. query & major) ----------
function buildContext(query) {
  const q = (query || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const hits = findMajors(q);
  const tokens = q.split(/[\s/,&]+/).filter(t => t.length > 2 && !STOP_TOKENS.has(t));
  const kws = [...new Set(hits.flatMap(m => m.kw))];
  const aliases = [...new Set(hits.flatMap(m => m.aliases).filter(a => a.length >= 5))];
  const roleTerms = [...new Set(hits.flatMap(m => m.kw.filter(k => k.length >= 5).slice(0, 4)))].slice(0, 5);
  return { raw: q, hits, tokens, kws, aliases, roleTerms, isAll: q === 'semua jurusan' || q === 'all majors' };
}

function scoreJob(job, ctx) {
  if (ctx.isAll) return 1;
  const title = (job.title || '').toLowerCase();
  const body = `${job.description || ''} ${(job.requirements || []).join(' ')} ${job._fullText || ''}`.toLowerCase();
  let s = 0;
  for (const t of ctx.tokens) {
    if (title.includes(t)) s += 5; else if (body.includes(t)) s += 2;
  }
  for (const k of ctx.kws) {
    if (matchesKeyword(title, k)) s += 3; else if (matchesKeyword(body, k)) s += 1;
  }
  // Qualification explicitly mentions the major ("S1 Biologi", "jurusan Sistem Informasi", ...)
  if (ctx.aliases.some(a => body.includes(a))) s += 4;
  return s;
}

// Keep jobs that fit the query. Jobs found by the portal's own search for the raw text are trusted.
function filterRelevant(items, ctx) {
  const out = [];
  for (const job of items) {
    const isRawTerm = (job._term || '') === ctx.raw;
    const score = scoreJob(job, ctx);
    if (score >= (isRawTerm ? 0 : 3)) {
      job.relevance = score + (isRawTerm ? 2 : 0);
      out.push(job);
    }
  }
  return out;
}

function sortByRelevance(list) {
  return [...list].sort((a, b) => (b.relevance || 0) - (a.relevance || 0));
}

// ---------- Text helpers ----------
function cleanHtmlText(html) {
  return cleanText(
    String(html || '').replace(/<br\s*\/?>/gi, '. ').replace(/<\/(p|li|ul|ol|div|h\d)>/gi, '. ').replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
  ).replace(/(\.\s*){2,}/g, '. ');
}

function listItemsFromHtml(html) {
  return [...String(html || '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(x => cleanHtmlText(x[1])).filter(x => x.length > 3 && x.length < 260);
}

// Pull qualification bullets out of plain text (after a "Kualifikasi / Persyaratan / Requirements" heading)
function extractRequirements(text) {
  const lines = String(text || '').split(/\n+/).map(l => l.replace(/^[\s•\-–*·\d.)]+/, '').trim()).filter(Boolean);
  const idx = lines.findIndex(l => /^(kualifikasi|persyaratan|kriteria|syarat|requirements?|qualifications?|what you('|’)ll need|yang kami cari)/i.test(l));
  const pool = idx >= 0 ? lines.slice(idx + 1) : [];
  return pool.filter(l => l.length > 3 && l.length < 260).slice(0, 8);
}

function applyDetail(job, text, reqLines) {
  const full = String(text || '').trim();
  if (full.length < 20 && (!reqLines || reqLines.length === 0)) return;
  job._fullText = ((reqLines || []).join(' ') + ' ' + full).slice(0, 4000);
  if (full.length >= 20) job.description = full.replace(/\s+/g, ' ').slice(0, 600) + (full.length > 600 ? '…' : '');
  const reqs = (reqLines && reqLines.length) ? reqLines : extractRequirements(full);
  if (reqs.length) job.requirements = reqs.slice(0, 8);
}

// ---------- Detail enrichment per source ----------
async function fetchJson(url, ms = 9000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'application/json' }, signal: ctrl.signal });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; } finally { clearTimeout(t); }
}

async function enrichLinkedIn(job) {
  const id = (job.sourceUrl.match(/(\d{8,})\D*$/) || [])[1];
  if (!id) return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(`https://id.linkedin.com/jobs-guest/jobs/api/jobPosting/${id}`, { headers: { 'User-Agent': UA }, signal: ctrl.signal });
    if (!r.ok) return;
    const h = await r.text();
    const m = h.match(/show-more-less-html__markup[^>]*>([\s\S]*?)<\/div>/);
    if (!m) return;
    applyDetail(job, cleanHtmlText(m[1]), listItemsFromHtml(m[1]).slice(0, 8));
  } catch (e) { /* keep basic info */ }
  finally { clearTimeout(timer); }
}

async function enrichDealls(job) {
  if (!job._dlId) return;
  const d = await fetchJson(`https://api.sejutacita.id/v1/job-portal/job/${job._dlId}`);
  const r = d && d.data && d.data.result;
  if (!r) return;
  const html = `${r.requirements || ''} ${r.responsibilities || ''}`;
  const skills = ((r.candidatePreference && r.candidatePreference.skills) || []).map(s => s.name).filter(Boolean);
  const lis = listItemsFromHtml(r.requirements).concat(listItemsFromHtml(r.responsibilities)).slice(0, 8);
  const reqs = lis.length ? lis : skills.map(s => 'Keahlian: ' + s);
  applyDetail(job, cleanHtmlText(html) + (skills.length ? ' Keahlian: ' + skills.join(', ') : ''), reqs);
}

// Run `fn` over jobs with limited concurrency
async function pool(items, limit, fn) {
  const queue = [...items];
  await Promise.all(Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length) {
      const job = queue.shift();
      try { await fn(job); } catch (e) { /* ignore single failure */ }
    }
  }));
}

// Glints / Jobstreet detail pages (need a real browser)
async function enrichInBrowser(browser, jobs, kind) {
  await pool(jobs, 4, async (job) => {
    const page = await browser.newPage();
    try {
      await page.setUserAgent(UA);
      await page.goto(job.sourceUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await sleep(kind === 'glints' ? 2500 : 1800);
      const d = await page.evaluate((kind) => {
        if (kind === 'glints') {
          const body = document.body.innerText || '';
          const i = body.indexOf('Persyaratan');
          const j = body.indexOf('Deskripsi pekerjaan');
          const req = (i >= 0 && j > i) ? body.slice(i + 11, j).split('\n').map(x => x.trim()).filter(Boolean) : [];
          const el = document.querySelector('[class*="DescriptionContainer"]');
          return { text: el ? el.innerText : '', req };
        }
        const el = document.querySelector('[data-automation="jobAdDetails"]');
        return { text: el ? el.innerText : '', req: [] };
      }, kind);
      applyDetail(job, d.text, d.req);
    } finally {
      await page.close().catch(() => {});
    }
  });
}

// ---------- Kalibrr (public JSON API: full description + qualifications) ----------
async function searchKalibrrApi(term) {
  const d = await fetchJson(`https://www.kalibrr.com/kjs/job_board/search?limit=20&offset=0&text=${encodeURIComponent(term)}&country=Indonesia`, 12000);
  const list = (d && d.jobs) || [];
  return list.filter(j => j && j.name && j.id).map(j => {
    const title = normalizeTitle(j.name);
    const company = cleanText(j.company_name || (j.company && j.company.name) || 'Perusahaan Mitra Kalibrr');
    const code = j.company && j.company.code;
    const url = code ? `https://www.kalibrr.com/c/${code}/jobs/${j.id}/${j.slug}` : `https://www.kalibrr.com/id-ID/job-board/te/${encodeURIComponent(j.slug || '')}`;
    const ac = (j.google_location && j.google_location.address_components) || {};
    const location = [ac.city, ac.region].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ') || 'Indonesia';
    const isIntern = /intern|magang/i.test(`${j.name} ${j.tenure || ''}`);
    const job = {
      id: 'kl-' + j.id,
      title,
      company,
      category: detectCategory(title + ' ' + (j.function || '')),
      type: isIntern ? 'Magang (Internship)' : 'Fresh Graduate',
      workMode: j.is_work_from_home ? 'Remote (WFH)' : (j.is_hybrid ? 'Hybrid' : 'WFO / Hybrid'),
      location,
      salary: 'Kompetitif (Standar Industri)',
      deadline: j.application_end_date ? 'Hingga ' + String(j.application_end_date).slice(0, 10) : 'Pendaftaran Masih Dibuka',
      postedAt: j.activation_date || new Date().toISOString(),
      postedTime: 'Live Search',
      source: 'Kalibrr Indonesia',
      sourceUrl: url,
      description: '',
      requirements: [],
      applyUrl: url,
      applyEmail: '',
      status: 'Available'
    };
    applyDetail(job, `${cleanHtmlText(j.description)} ${cleanHtmlText(j.qualifications)}`, listItemsFromHtml(j.qualifications).slice(0, 8));
    if (!job.description) job.description = `Lowongan aktif untuk posisi ${title} di ${company}.`;
    if (!job.requirements.length) job.requirements = ['Detail kualifikasi tersedia pada halaman resmi Kalibrr'];
    return job;
  });
}

// ---------- Chrome portals: Glints + Jobstreet (list -> detail -> relevance) ----------
const chromePending = new Set();
let chromeQueue = Promise.resolve();

function capMap(map, maxSize) {
  while (map.size > maxSize) {
    const oldestKey = map.keys().next().value;
    map.delete(oldestKey);
  }
}

function stripInternal(jobs) {
  return (jobs || []).map(({ _fullText, _dlId, _term, ...pub }) => pub);
}

function searchChromePortals(terms, cacheKey, onComplete, ctx) {
  if (chromePending.has(cacheKey) || chromePending.size >= 6) return;
  chromePending.add(cacheKey);
  isChromeSearching = true;

  chromeQueue = chromeQueue.then(async () => {
    let browser;
    let timer;
    try {
      const { default: puppeteer } = await import('puppeteer-core');
      const work = (async () => {
        browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: 'new', args: getChromeArgs() });

        for (const term of terms) {
          const [glRes, jsRes] = await Promise.allSettled([
            searchGlintsTab(browser, term),
            searchJobstreetTab(browser, term)
          ]);
          const gl = glRes.status === 'fulfilled' ? glRes.value : [];
          const js = jsRes.status === 'fulfilled' ? jsRes.value : [];
          [...gl, ...js].forEach(j => { j._term = term.toLowerCase(); });

          // Read the real description + qualifications of the top results of each portal
          await Promise.allSettled([
            enrichInBrowser(browser, gl.slice(0, 12), 'glints'),
            enrichInBrowser(browser, js.slice(0, 12), 'jobstreet')
          ]);

          const relevant = filterRelevant([...gl, ...js], ctx);
          const added = saveLiveSearchCache(cacheKey, relevant);
          console.log(`[LIVE-SEARCH PORTALS] "${term}" -> Glints ${gl.length}, Jobstreet ${js.length}, +${added.length} relevan`);
          if (added.length > 0 && typeof onComplete === 'function') onComplete(added);
        }
      })();
      const timeout = new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('timeout 150s')), 150000); });
      await Promise.race([work, timeout]);
    } catch (err) {
      console.error('[LIVE-SEARCH PORTALS ERR]', err.message);
    } finally {
      clearTimeout(timer);
      if (browser) await browser.close().catch(() => {});
      chromePending.delete(cacheKey);
      isChromeSearching = chromePending.size > 0;
    }
  });
}

// ---------- Main entry ----------
// Background LinkedIn phase: role-terms + page 2 (slower, throttled) -> never blocks the first response
const liPending = new Set();
function isBackgroundBusy(cacheKey) {
  return chromePending.has(cacheKey) || liPending.has(cacheKey);
}

async function backgroundLinkedIn(rawTerm, roleTerms, cacheKey, onComplete, ctx) {
  if (liPending.has(cacheKey)) return;
  liPending.add(cacheKey);
  try {
    const plan = [[rawTerm, 1], ...roleTerms.slice(0, 2).map(t => [t, 0])];
    const items = [];
    for (const [term, page] of plan) {
      const list = await linkedInSafe(term, page);
      list.forEach(j => { j._term = term.toLowerCase(); });
      items.push(...list);
    }
    const known = new Set((searchResultsCache.get(cacheKey) || []).map(j => j.sourceUrl));
    const fresh = items.filter(j => j.sourceUrl && !known.has(j.sourceUrl));
    await pool(fresh.slice(0, 15), 3, enrichLinkedIn);
    const added = saveLiveSearchCache(cacheKey, filterRelevant(fresh, ctx));
    console.log(`[LIVE-SEARCH LINKEDIN-BG] "${rawTerm}" -> +${added.length} relevan`);
    if (added.length > 0 && typeof onComplete === 'function') onComplete(added);
  } catch (e) {
    console.error('[LIVE-SEARCH LINKEDIN-BG ERR]', e.message);
  } finally {
    liPending.delete(cacheKey);
  }
}

// Same query typed twice / retried by the browser while the first search is still running -> share it
const inflightSearches = new Map();
function searchJobsLive(query, onPortalComplete) {
  const key = (query || '').trim().toLowerCase();
  if (inflightSearches.has(key)) return inflightSearches.get(key);
  const p = searchJobsLiveImpl(query, onPortalComplete).finally(() => inflightSearches.delete(key));
  inflightSearches.set(key, p);
  return p;
}

async function searchJobsLiveImpl(query, onPortalComplete) {
  const cleanQuery = (query || '').trim();
  if (cleanQuery.length < 2) return { query: cleanQuery, addedCount: 0, liveJobs: [] };

  const cacheKey = cleanQuery.toLowerCase();
  const lastFetched = queryCache.get(cacheKey);
  if (lastFetched && Date.now() - lastFetched < 2 * 60 * 1000) {
    const cachedJobs = stripInternal(sortByRelevance(searchResultsCache.get(cacheKey) || []));
    return { query: cleanQuery, cached: true, addedCount: 0, liveJobs: cachedJobs, chromeSearching: isBackgroundBusy(cacheKey) };
  }
  queryCache.set(cacheKey, Date.now());
  capMap(queryCache, 50);
  capMap(searchResultsCache, 50);
  capMap(liTermCache, 100);

  const ctx = buildContext(cleanQuery);
  // Portals don't understand degree names ("sistem informasi" -> 0 results), so also search job-role terms of the major
  const terms = ctx.isAll ? ['fresh graduate internship Indonesia'] : [...new Set([cleanQuery, ...ctx.roleTerms])];

  // 1. Fast phase (HTTP): LinkedIn + Dealls + Kalibrr for every term
  const perTerm = await Promise.all(terms.map(async (term, i) => {
    const [li0, li1, dl, kl] = await Promise.allSettled([
      i === 0 ? linkedInSafe(term, 0) : Promise.resolve([]),
      Promise.resolve([]),
      withTimeout(searchDeallsLive(term), 15000, 'dealls'),
      withTimeout(searchKalibrrApi(term), 15000, 'kalibrr')
    ]);
    const items = [];
    for (const r of [li0, li1, dl, kl]) if (r.status === 'fulfilled') items.push(...r.value);
    items.forEach(j => { j._term = term.toLowerCase(); });
    const n = (r) => r.status === 'fulfilled' ? r.value.length : 'ERR ' + (r.reason && r.reason.message);
    console.log(`[LIVE-SEARCH] "${term}" -> LinkedIn ${n(li0)}, Dealls ${n(dl)}, Kalibrr ${n(kl)}`);
    return items;
  }));

  // De-duplicate across terms
  const seen = new Set();
  const candidates = [];
  for (const items of perTerm) {
    for (const j of items) {
      if (!j.sourceUrl || seen.has(j.sourceUrl)) continue;
      const k = (j.title + '|' + j.company + '|' + j.location).toLowerCase();
      if (seen.has(k)) continue;
      seen.add(j.sourceUrl); seen.add(k);
      candidates.push(j);
    }
  }

  // 2. Read real description + qualifications (LinkedIn & Dealls; Kalibrr already has them)
  const pick = (re, n) => candidates.filter(j => re.test(j.source)).slice(0, n);
  await Promise.allSettled([
    pool(pick(/linkedin/i, 15), 3, enrichLinkedIn),
    pool(pick(/dealls/i, 15), 5, enrichDealls)
  ]);

  // 3. Match every job against the query / major using its qualifications
  const found = filterRelevant(candidates, ctx);
  if (found.length === 0) queryCache.delete(cacheKey); // allow retry if nothing came back
  const newlyAdded = saveLiveSearchCache(cacheKey, found);

  // 4. Background: Glints + Jobstreet through headless Chrome (raw text + top role terms)
  const chromeTerms = ctx.isAll ? terms : [...new Set([cleanQuery, ...ctx.roleTerms.slice(0, 2)])];
  searchChromePortals(chromeTerms, cacheKey, onPortalComplete, ctx);
  if (!ctx.isAll) backgroundLinkedIn(cleanQuery, ctx.roleTerms, cacheKey, onPortalComplete, ctx);

  return {
    query: cleanQuery,
    addedCount: newlyAdded.length,
    liveJobs: stripInternal(sortByRelevance(searchResultsCache.get(cacheKey) || newlyAdded)),
    chromeSearching: isBackgroundBusy(cacheKey)
  };
}

module.exports = { searchJobsLive };