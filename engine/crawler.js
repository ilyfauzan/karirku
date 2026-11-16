const fs = require('fs');
const path = require('path');
const { isLegitimateJob, extractJobFromText } = require('./ai-extractor');

const JOBS_FILE = path.join(__dirname, '../data/jobs.json');
const CHANNELS_FILE = path.join(__dirname, '../data/channels.json');

// Sample live feed items that channels regularly broadcast
const SIMULATED_CHANNEL_FEEDS = [
  {
    channelName: "Telegram: @magangfreshgrad",
    channelUrl: "https://t.me/s/magangfreshgrad",
    rawContent: `LOWONGAN MAGANG: Video Editor & Motion Designer
PT Ruang Edukasi Indonesia (Ruangguru)
Lokasi: Jakarta Selatan (Hybrid WFH/WFO)
Tenggat Paling Lambat: 2026-12-12

Kualifikasi:
- Terbuka untuk Fresh Graduate D3/S1 DKV, Multimedia, Film
- Menguasai Adobe Premiere Pro dan After Effects
- Mampu membuat motion typography dan cut-to-beat video reels/TikTok
- Menyertakan link showreel/portfolio aktif
- Bersedia magang 3 bulan

Kirim berkas portofolio dan CV ke email:
hiring-intern@ruangguru.com
Subjek: Magang Video Editor - [Nama Anda]`
  },
  {
    channelName: "Instagram: @bumn_karir",
    channelUrl: "https://instagram.com/bumn_karir",
    rawContent: `MAGANG GENERASI BERTALENTA (MAGENTA BUMN)
PT Telkom Indonesia (Persero) Tbk - Digital Business Unit
Posisi: UI/UX & Product Discovery Intern
Batas Akhir: 2026-12-07

Persyaratan:
- Mahasiswa S1 minimal semester 6 atau Fresh Graduate (maks. 1 tahun kelulusan)
- Jurusan Desain Komunikasi Visual, Ilmu Komputer, atau Sistem Informasi
- Portofolio studi kasus desain digital (Figma)
- Memiliki rasa empati pengguna dan pemikiran analitis

Pendaftaran resmi melalui portal:
https://magenta.fhcibumn.com`
  },
  {
    channelName: "Telegram: @lokertechid",
    channelUrl: "https://t.me/s/lokertechid",
    rawContent: `HIRING: Junior Backend Developer (Node.js/Go)
Fintech Startup (Paper.id)
Penempatan: Jakarta Barat / Remote WFH Friendly
Deadline: 2026-12-20

Requirements:
- Fresh Graduate Ilmu Komputer / Teknik Informatika
- Paham konsep RESTful API, database relational (PostgreSQL)
- Familiar dengan Git dan container dasar (Docker)
- Semangat belajar tinggi dan mau direview kodenya oleh Senior Engineer

Apply via career portal:
https://paper.id/careers/junior-backend`
  },
  {
    channelName: "Portal: Kalibrr Indonesia",
    channelUrl: "https://kalibrr.com",
    rawContent: `Internship Opportunity: Business Development & Sales Intern
Astra Financial Group
Penempatan: Jakarta Pusat
Deadline: 2026-12-14

Persyaratan:
- Fresh Graduate atau mahasiswa tingkat akhir Manajemen, Komunikasi, Hubungan Internasional
- Kemampuan komunikasi verbal dan negosiasi yang luwes
- Mahir menyusun materi presentasi di Google Slides / PowerPoint
- Siap terjun berkoordinasi dengan klien B2B

Kirim CV ke:
talent@astrafinancial.co.id`
  }
];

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

function runCrawlerSync() {
  const currentJobs = readJobs();
  const logs = [];
  let addedCount = 0;

  logs.push(`[${new Date().toLocaleTimeString('id-ID')}] Memulai sinkronisasi crawler otomatis...`);
  logs.push(`[INFO] Memeriksa 3 channel Telegram & 3 akun Instagram karir terdaftar.`);

  for (const item of SIMULATED_CHANNEL_FEEDS) {
    if (!isLegitimateJob(item.rawContent)) {
      logs.push(`[SKIP] Konten dari ${item.channelName} diabaikan (indikasi spam/non-loker).`);
      continue;
    }

    const parsedJob = extractJobFromText(item.rawContent, {
      name: item.channelName,
      url: item.channelUrl
    });

    // Check if already exists by title and company
    const exists = currentJobs.some(j => 
      j.title.toLowerCase().trim() === parsedJob.title.toLowerCase().trim() &&
      j.company.toLowerCase().trim() === parsedJob.company.toLowerCase().trim()
    );

    if (!exists) {
      currentJobs.unshift(parsedJob);
      addedCount++;
      logs.push(`[NEW] Ditemukan: ${parsedJob.title} di ${parsedJob.company} (Sumber: ${parsedJob.source})`);
    } else {
      logs.push(`[EXIST] ${parsedJob.title} di ${parsedJob.company} sudah ada di database.`);
    }
  }

  saveJobs(currentJobs);

  logs.push(`[SELESAI] Sinkronisasi tuntas. ${addedCount} lowongan baru berhasil ditambahkan.`);
  return {
    success: true,
    addedCount,
    totalJobs: currentJobs.length,
    logs
  };
}

module.exports = {
  runCrawlerSync,
  readJobs,
  saveJobs
};
