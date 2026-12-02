---
title: Karirku
emoji: 💼
colorFrom: red
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
---

# Karirku

Agregator lowongan magang dan *fresh graduate* yang mengumpulkan data dari berbagai platform (LinkedIn, portal karir, media sosial) ke dalam satu dashboard bersih tanpa distraksi.

Masalah yang diselesaikan sederhana: info lowongan awal karir di Indonesia tercecer di banyak tempat dengan format berantakan. Karirku menyisir sumber-sumber tersebut, membuang spam, dan menyajikan tautan langsung ke halaman pendaftaran resmi.

UI dan copywriting dirancang mengikuti panduan [Anti-Slop](https://github.com/miqdadbadjuber/anti-slop): minim teks berulang, bebas gimmick visual, dan langsung ke inti informasi.

## Fitur

- **Agregasi Multi-Platform**: Menarik lowongan aktif dari LinkedIn Guest API, portal karir, dan kurasi komunitas.
- **Tautan Langsung (Direct URL)**: Setiap kartu mengarah ke postingan spesifik lowongan, bukan homepage portal.
- **Filter Cepat**: Pemilahan berdasarkan tipe (Magang vs Fresh Grad), sistem kerja (Remote/WFH, Hybrid, WFO), bidang kerja, dan status lamaran.
- **Pencocokan Profil**: Perhitungan skor relevansi (%) berbasis keahlian atau jurusan pengguna terhadap kualifikasi lowongan.
- **Pelacak Lamaran**: Penyimpanan status lokal (*Tersimpan*, *Sudah Dilamar*, *Interview*).
- **Template Cold Email**: Draf pengantar email singkat yang disesuaikan dengan posisi target.

## Menjalankan Proyek

Kebutuhan: Node.js (v18 ke atas).

```bash
# Jalankan server lokal
npm start
```

Buka `http://localhost:3000` di browser. Proyek menggunakan modul bawaan Node.js tanpa dependensi framework berat.

## Pipeline Pengambilan Data

1. `engine/fetch-real-jobs.js`: Mengambil lowongan aktif dari LinkedIn Guest API berdasarkan kata kunci posisi entry-level dan internship di Indonesia.
2. `engine/live-scraper.js`: Normalisasi teks, pembersihan entitas HTML, dan ekstraksi kualifikasi.
3. `data/jobs.json`: Penyimpanan lokal untuk lowongan terverifikasi (hanya menyimpan entri yang memiliki URL postingan langsung).

Untuk memperbarui data lowongan secara manual:

```bash
node engine/fetch-real-jobs.js
```

## Struktur Direktori

```
karirku/
├── data/
│   ├── channels.json       # Daftar sumber dan channel yang dipantau
│   ├── jobs.json           # Database lowongan aktif
│   └── tracking.json       # Data status lamaran lokal pengguna
├── engine/
│   ├── fetch-real-jobs.js  # Script crawler utama lowongan terverifikasi
│   ├── live-scraper.js     # Parser dan pembersih teks
│   └── crawler.js          # Modul sinkronisasi background
├── public/
│   ├── index.html          # Markup antarmuka utama
│   ├── styles.css          # Desain minimalis tanpa framework berat
│   └── app.js              # State filter, pencocokan profil, dan modal detail
└── server.js               # HTTP server & REST API lokal
```
