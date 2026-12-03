<p align="center">
  <img src="public/karirkupng.png" alt="Karirku Logo" width="220">
</p>

<h1 align="center">Karirku</h1>

<p align="center">
  <strong>Agregator Lowongan Magang &amp; Fresh Graduate Terpadu Indonesia</strong>
</p>

<p align="center">
  <a href="https://karirku.online"><strong>🌐 Kunjungi Website: karirku.online</strong></a>
</p>

---

## Ringkasan

**Karirku** adalah platform agregator lowongan magang dan kerja *fresh graduate* di Indonesia yang menggabungkan lowongan dari berbagai portal karir ke dalam satu antarmuka bersih, cepat, dan responsif.

Pengguna dapat mencari berdasarkan **jurusan**, **posisi**, **perusahaan**, **keahlian**, maupun **kota**, lalu langsung diarahkan ke halaman pendaftaran resmi di portal sumber.

**Live Website:** https://karirku.online

---

## Fitur Utama

- **Agregasi Multi-Sumber:** Mengambil lowongan aktif dari **Jobstreet, Glints, Kalibrr, Dealls, LinkedIn, dan Instagram**.
- **Pencarian Live Berbasis Kualifikasi:** Setiap pencarian menarik data langsung dari portal sumber, membaca deskripsi & kualifikasi asli, lalu mengurutkan hasil berdasarkan tingkat relevansi.
- **86 Jurusan Indonesia:** Katalog lengkap program studi di Indonesia ([`public/majors.js`](public/majors.js)) yang otomatis memetakan nama jurusan ke posisi jabatan terkait.
- **182 Kota & Kabupaten:** Filter lokasi seluruh Indonesia dari Aceh hingga Papua, termasuk opsi **Remote / WFH** ([`public/cities.js`](public/cities.js)).
- **Antarmuka Modern & Responsif:**
  - Desktop: layout 3 kolom (panel filter, daftar lowongan dengan pagination, dan panel detail *sticky*).
  - Mobile: kartu pencarian 2 baris, filter lipat dengan indikator jumlah filter aktif, dan *bottom-sheet* detail yang mendukung tombol *Back*.
- **Update Realtime (SSE):** Pembaruan daftar lowongan secara otomatis melalui Server-Sent Events (`/api/events`).
- **Keamanan Web:** Proteksi *path traversal*, sanitasi HTML/URL (anti-XSS), *rate limiting* per IP, batas ukuran request, security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`), dan container Docker non-root.

---

## Struktur Proyek

```text
karirku/
├── server.js                 # HTTP server, API endpoints, SSE, rate limiter & security headers
├── Dockerfile                # Image Node 20 + Chromium (non-root) untuk deployment
├── engine/
│   ├── live-search.js        # Pencarian live lintas portal + ekstraksi kualifikasi & relevansi
│   ├── live-scraper.js       # Scraper LinkedIn Guest API & normalisasi teks
│   ├── crawler.js            # Sinkronisasi background & atomic write ke jobs.json
│   ├── chrome-config.js      # Deteksi otomatis path Chrome/Chromium (Windows & Linux)
│   └── *-scraper.mjs         # Scraper per portal (Jobstreet, Glints, Kalibrr, Dealls, Instagram)
├── public/
│   ├── index.html            # Struktur halaman utama & metadata SEO
│   ├── styles.css            # Styling responsif (desktop, tablet, mobile)
│   ├── app.js                # Logika pencarian, filter, pagination, modal & SSE client
│   ├── majors.js             # Katalog 86 jurusan Indonesia
│   ├── cities.js             # Katalog 182 kota/kabupaten Indonesia
│   ├── robots.txt            # Konfigurasi crawler mesin pencari
│   └── sitemap.xml           # Peta situs untuk Google Search Console
└── data/
    └── jobs.json             # Penyimpanan lokal data lowongan
```

---

## Menjalankan Secara Lokal

**Prasyarat:** Node.js v20+ dan Google Chrome / Chromium terpasang.

```bash
# 1. Clone repository
git clone https://github.com/ilyfauzan/karirku.git
cd karirku

# 2. Install dependensi
npm install

# 3. Jalankan server
npm start
# atau mode auto-reload:
npm run dev
```

Buka `http://localhost:3000` di browser.

---

## Deployment (Docker)

Proyek sudah dilengkapi [`Dockerfile`](Dockerfile) berbasis `node:20-slim` + `chromium` sehingga siap dijalankan di Railway, Render, Fly.io, atau VPS Linux:

```bash
docker build -t karirku .
docker run -p 3000:3000 karirku
```

---

## Lisensi

Proyek ini dirilis dengan lisensi **ISC**.
