# HANDOFF — Proyek Karirku

Dokumen ini berisi ringkasan progres, arsitektur, aturan desain, dan status terakhir proyek **Karirku** agar obrolan/akun AI berikutnya bisa langsung melanjutkan tanpa kehilangan konteks.

---

## 1. Gambaran Proyek
- **Nama:** Karirku (Magang & Fresh Graduate Hub)
- **Lokasi Workspace:** `c:\PROJECT_FAUZAN\karirku`
- **Cara Menjalankan:**
  ```powershell
  npm start
  ```
  Server berjalan di `http://localhost:3000` (didefinisikan di `server.js`).

---

## 2. Struktur File Penting
- `server.js` — HTTP server (`localhost:3000`) dengan endpoint:
  - `/api/jobs` — Mengambil daftar lowongan dari `data/jobs.json`
  - `/api/search-live` — Live search progresif lintas sumber
  - `/api/events` — Server-Sent Events (SSE) untuk update realtime
  - `/api/sync`, `/api/sync-status` — Sinkronisasi background
  - `/api/channels` — Daftar channel/sumber
  - `/api/match-cv` — Pencocokan profil/CV
- `public/` (Frontend):
  - `public/index.html` — Layout header, search bar, filter pills, dropdown Kota (`#filter-city`), Jurusan (`#filter-major`), Status, grid lowongan (`#job-grid`), pagination (`#pagination`), modal detail (`#job-modal`), dan modal CV match (`#match-modal`).
  - `public/app.js` — State & logika UI (`currentPage`, `PAGE_SIZE = 12`, `MAJOR_KEYWORDS`, `QUERY_MAJOR_ALIASES`, `applyFilters()`, `renderJobs()`, `renderPagination()`, `openJobDetail()`, `triggerLiveSearch()`, `connectRealtimeEvents()`).
  - `public/styles.css` — Styling modern dengan grid kartu 3 kolom (`.job-list`), header glassmorphic, pagination, modal, dan responsif mobile (`@media (max-width: 640px)`).
- `engine/` (Scraper & Aggregator):
  - `engine/live-search.js` — Live search progresif (fase cepat LinkedIn + Dealls, fase paralel headless Chrome untuk Glints + Kalibrr + Jobstreet) dengan cache per query (`searchResultsCache`).
  - `engine/live-scraper.js`, `engine/crawler.js` — Orkestrasi scraping.
  - `engine/dealls-scraper.mjs`, `engine/glints-scraper.mjs`, `engine/kalibrr-scraper.mjs`, `engine/jobstreet-scraper.mjs`, `engine/instagram-scraper.mjs`, `engine/scrape-following-feeds.mjs` — Scraper masing-masing sumber.
- `data/`:
  - `data/jobs.json` — Penyimpanan data lowongan lokal.
  - `data/channels.json`, `data/tracking.json` — Konfigurasi channel dan tracking.

---

## 3. Fitur & Perubahan Terakhir yang Sudah Selesai
1. **Integrasi 6 Sumber Lowongan Live:** LinkedIn, Dealls, Glints, Kalibrr, Jobstreet, dan Instagram (`engine/`).
2. **Pencarian & Filter Cerdas Semua Jurusan:**
   - Mendukung filter Semua Jurusan (`#filter-major`), Kota (`#filter-city`), dan pencarian yang sadar jurusan (`MAJOR_KEYWORDS` & `QUERY_MAJOR_ALIASES` di `public/app.js`).
   - Live search mengambil banyak hasil dari sumber lalu menampilkannya dengan pagination agar halaman tidak memanjang ke bawah (`PAGE_SIZE = 12` per halaman).
3. **Rombak UI Modern (3-Column Card Grid):**
   - Menggunakan palet warna 4 warna pilihan user:
     - Hitam: `#000000`
     - Aksen Merah/Magenta: `#CB2957`
     - Abu-abu Border/Secondary: `#DDDDDD`
     - Abu-abu Background/Surface: `#EEEEEE`
   - Tampilan bukan lagi daftar kotak memanjang ke bawah, melainkan grid kartu 3 kolom yang modern dengan pagination halaman 1, 2, 3, dst.
4. **Penghapusan Tampilan Gaji (`gaji gausa`):**
   - Tampilan gaji (`cleanSalary`, `modal-salary`, label `Gaji:`) sudah dihapus dari kartu lowongan (`public/app.js`) dan dari modal detail lowongan (`public/index.html` & `public/app.js`).
   - Sudah diverifikasi dengan `node -c public/app.js` (exit code `0`) dan pengecekan string tidak ada lagi referensi `cleanSalary`, `modal-salary`, atau `Gaji:`.

---

## 4. Catatan untuk Obrolan / Akun Baru
Jika berpindah ke obrolan baru, cukup beri instruksi awal ke AI:
> "Baca `HANDOFF.md` di workspace ini (`c:\PROJECT_FAUZAN\karirku`) untuk memahami konteks proyek Karirku sebelum kita lanjut."

Catatan preferensi user:
- Gunakan bahasa Indonesia yang ringkas dan jelas.
- Pertahankan palet warna `#000000`, `#CB2957`, `#DDDDDD`, `#EEEEEE` dan tampilan grid modern (bukan list memanjang ke bawah).
- Jangan tampilkan info gaji di UI.
