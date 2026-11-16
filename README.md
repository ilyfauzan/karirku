# Karirku — Agregator Loker & Magang Fresh Graduate

Aplikasi web agregator otomatis yang mengumpulkan, menyaring, dan menyajikan lowongan kerja khusus **Fresh Graduate & Magang (Internship)** dari berbagai sumber (Telegram, Instagram Karir, dan Portal Web) dalam satu tempat.

Dibangun dengan prinsip **[Anti-Slop](https://github.com/miqdadbadjuber/Anti-Slop)**: desain fungsional, padat informasi, bebas dari gimmick visual generik, dan fokus mempermudah pencarian kerja.

---

## 🚀 Fitur Utama

1. **Mesin Pengumpul Otomatis (Crawler & AI Extractor)**
   - Menyisir postingan dari channel Telegram publik (`@magangfreshgrad`, `@lokertechid`, `@infolokerid`), akun Instagram karir BUMN/Kemdikbud, dan portal web.
   - Dilengkapi *Anti-Spam Filter* untuk membuang iklan seminar berbayar, promosi bimbel, atau paid promote.
   - Mengekstrak data penting secara otomatis: Posisi, Nama Perusahaan, Tipe (Magang/Fresh Grad), Sistem Kerja (WFH/WFO/Hybrid), Kualifikasi, Deadline, serta Link/Email pendaftaran.

2. **Pencarian Cepat & Multi-Filter**
   - Filter berdasarkan Kategori Bidang (Teknologi/IT, Desain, Marketing, Perbankan/Keuangan, Administrasi/HR).
   - Filter Tipe (Magang vs Fresh Graduate) dan Model Kerja (WFH, WFO, Hybrid).

3. **CV & Skill Matcher (Pencocokan Kualifikasi)**
   - Masukkan jurusan atau keahlian Anda (misal: *React, Figma, Excel, Akuntansi*).
   - Sistem akan menghitung persentase kecocokan (% Match) untuk setiap lowongan dan mengurutkan yang paling cocok ke urutan teratas.

4. **Pelacak Status Lamaran (Job Tracker)**
   - Tandai status lamaran Anda secara lokal: *Tersimpan*, *Sudah Dilamar*, *Interview*, *Diterima*, atau *Belum Berhasil*.

5. **Generator Draf Email Lamaran (Cold Email)**
   - Menghasilkan draf email pengantar profesional yang siap disalin untuk melamar via email HRD.

---

## 🛠️ Cara Menjalankan

1. Buka terminal di folder proyek ini (`c:\PROJECT_FAUZAN\karirku`).
2. Jalankan perintah:
   ```bash
   npm start
   ```
3. Buka browser dan kunjungi:
   ```
   http://localhost:3000
   ```

---

## 📂 Struktur Proyek

```
karirku/
├── data/
│   ├── channels.json   # Daftar target channel Telegram, akun IG, dan portal
│   ├── jobs.json       # Database lowongan yang tersimpan & ter-update
│   └── tracking.json   # Status pelacakan lamaran pengguna
├── engine/
│   ├── ai-extractor.js # Filter spam & parser cerdas untuk poster/teks mentah
│   └── crawler.js      # Background worker sinkronisasi data dari sumber
├── public/
│   ├── index.html      # Tampilan utama web dashboard
│   ├── styles.css      # Styling rapi, responsif, kontras tinggi (Anti-Slop)
│   └── app.js          # Logika filter, pencocokan CV, dan interaksi UI
├── server.js           # Server HTTP & REST API lokal (cepat & ringan)
└── package.json
```

---

## ⚙️ Menambah Sumber Pantauan Baru

Cukup edit file `data/channels.json` untuk menambahkan username Telegram atau target website yang ingin dipantau oleh crawler.
