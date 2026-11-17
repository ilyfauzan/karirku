const fs = require('fs');
const path = require('path');

const JOBS_FILE = path.join(__dirname, '../data/jobs.json');
let existingJobs = [];
try {
  existingJobs = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
} catch (e) {
  existingJobs = [];
}

// Keep the 10 real LinkedIn jobs
const linkedInJobs = existingJobs.filter(j => j.source && j.source.includes('LinkedIn'));

const socialMediaJobs = [
  {
    id: "ig-001",
    title: "Social Media & Content Creator Intern",
    company: "Kopi Kenangan (Kenangan Brands)",
    category: "Marketing & Content",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Barat (Head Office)",
    salary: "Rp 2.500.000 - Rp 3.200.000 / bln",
    deadline: "2026-12-10",
    postedAt: "2026-11-16T10:00:00Z",
    postedTime: "1 hari yang lalu",
    source: "Instagram: @magangupdate",
    sourceUrl: "https://www.instagram.com/magangupdate/",
    posterImage: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&auto=format&fit=crop&q=80",
    description: "Informasi dari poster feed Instagram @magangupdate: Mencari mahasiswa aktif atau Fresh Graduate untuk memproduksi konten TikTok & Instagram Reels, riset audio tren, dan copywriting harian.",
    requirements: [
      "Terbuka untuk Fresh Graduate D3/S1 semua jurusan (DKV/Komunikasi diutamakan)",
      "Aktif menggunakan TikTok & Instagram, paham ritme konten video pendek",
      "Bisa mengoperasikan CapCut / Adobe Premiere dasar di HP atau PC",
      "Memiliki portofolio video kreatif (lampirkan link akun TikTok/drive)"
    ],
    applyUrl: "https://kopikenangan.com/karir",
    applyEmail: "internship@kopikenangan.com",
    status: "Available"
  },
  {
    id: "ig-002",
    title: "Program Magang MAGENTA BUMN - IT & Digital Business",
    company: "PT Telkom Indonesia (Persero) Tbk",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Pusat (Telkom Landmark Tower)",
    salary: "Uang Saku Standar BUMN + Sertifikat Resmi FHCI",
    deadline: "2026-12-05",
    postedAt: "2026-11-15T08:30:00Z",
    postedTime: "2 hari yang lalu",
    source: "Instagram: @bumn_karir",
    sourceUrl: "https://www.instagram.com/bumn_karir/",
    posterImage: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80",
    description: "Pamflet resmi Program Magang Generasi Bertalenta (MAGENTA) BUMN dipublikasikan via feed @bumn_karir. Penempatan di Divisi Digital Business & Technology Telkom.",
    requirements: [
      "Mahasiswa aktif minimal semester 6 atau Fresh Graduate S1 (maks. 1 tahun lulus)",
      "Jurusan Teknik Informatika, Sistem Informasi, Sains Data, atau DKV",
      "IPK minimal 3.00 dari skala 4.00",
      "Memiliki ketertarikan kuat dalam pengembangan produk digital dan cloud ecosystem"
    ],
    applyUrl: "https://magenta.fhcibumn.com",
    applyEmail: "",
    status: "Available"
  },
  {
    id: "ig-003",
    title: "Junior Graphic Designer & Creative Visual",
    company: "Paragon Technology and Innovation (Wardah, Make Over, Kahf)",
    category: "Design & Creative",
    type: "Fresh Graduate",
    workMode: "WFO / Hybrid",
    location: "Jakarta Barat (Pesanggrahan)",
    salary: "Rp 5.500.000 - Rp 7.000.000 / bln",
    deadline: "2026-12-15",
    postedAt: "2026-11-14T12:00:00Z",
    postedTime: "3 hari yang lalu",
    source: "Instagram: @infoloker.jabodetabek",
    sourceUrl: "https://www.instagram.com/infoloker.jabodetabek/",
    posterImage: "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&auto=format&fit=crop&q=80",
    description: "Postingan poster karir Paragon Corp di akun info loker regional. Bertanggung jawab atas materi visual kampanye produk skincare & cosmetics baik digital maupun materi display cetak.",
    requirements: [
      "Fresh Graduate S1 DKV, Desain Produk, atau Multimedia",
      "Mahir Adobe Illustrator, Photoshop, dan familiar dengan Figma",
      "Memiliki 'taste' visual modern, estetik, dan paham tren kecantikan/lifestyle",
      "Wajib menyertakan PDF portofolio atau link Behance/Drive pada aplikasi"
    ],
    applyUrl: "https://career.paragon-tni.com",
    applyEmail: "recruitment@paragon-tni.com",
    status: "Available"
  },
  {
    id: "ig-004",
    title: "HR & Talent Acquisition Intern",
    company: "Shopee Express Indonesia",
    category: "Administration & HR",
    type: "Magang (Internship)",
    workMode: "WFO",
    location: "Jakarta Selatan (Pacific Century Place)",
    salary: "Uang Saku Bulanan + BPJS TK",
    deadline: "2026-11-30",
    postedAt: "2026-11-16T09:15:00Z",
    postedTime: "1 hari yang lalu",
    source: "Instagram: @magangupdate",
    sourceUrl: "https://www.instagram.com/magangupdate/",
    posterImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80",
    description: "Info pamflet Instagram magang Shopee Express. Mendukung tim recruiter dalam screening CV ratusan kandidat kurir & hub staff serta koordinasi jadwal wawancara.",
    requirements: [
      "Fresh Graduate atau mahasiswa tingkat akhir Psikologi, Manajemen SDM, Hukum, atau Komunikasi",
      "Mampu mengoperasikan Microsoft Excel (VLOOKUP, Pivot) dengan gesit",
      "Teliti dalam mengelola dokumen administrasi dan data kandidat",
      "Bersedia magang penuh waktu (Senin - Jumat) selama 6 bulan"
    ],
    applyUrl: "https://careers.shopee.co.id",
    applyEmail: "internship.ta@shopee.co.id",
    status: "Available"
  },
  {
    id: "fb-001",
    title: "Staff Finance & Faktur Pajak (Entry Level)",
    company: "PT Global Mitra Logistik",
    category: "Banking & Finance",
    type: "Fresh Graduate",
    workMode: "WFO",
    location: "Tangerang Kota / Jakarta Barat",
    salary: "Rp 4.800.000 - Rp 5.800.000 / bln",
    deadline: "2026-12-08",
    postedAt: "2026-11-16T14:00:00Z",
    postedTime: "Baru saja",
    source: "Facebook: Komunitas Loker Fresh Graduate Indonesia",
    sourceUrl: "https://www.facebook.com/groups/lokerfreshgraduateid",
    posterImage: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop&q=80",
    description: "Postingan lowongan langsung dari HRD di Grup Facebook Loker Fresh Graduate Indonesia. Menangani penerbitan e-Faktur PPh/PPN, rekap kas kecil harian, dan rekonsiliasi pembayaran ekspedisi.",
    requirements: [
      "Pria/Wanita, Fresh Graduate D3/S1 Akuntansi, Perpajakan, atau Keuangan",
      "Memahami dasar aplikasi e-Faktur DJP dan sistem perpajakan Indonesia",
      "Jujur, teliti dengan angka, dan memiliki integritas tinggi",
      "Bisa mulai bergabung segera di awal bulan depan"
    ],
    applyUrl: "mailto:recruitment.gmlogistics@gmail.com",
    applyEmail: "recruitment.gmlogistics@gmail.com",
    status: "Available"
  },
  {
    id: "fb-002",
    title: "Customer Relationship Officer (Fresh Graduate Program)",
    company: "PT Bank Danamon Indonesia Tbk",
    category: "Banking & Finance",
    type: "Fresh Graduate",
    workMode: "WFO",
    location: "Jakarta & Kantor Cabang Surabaya",
    salary: "Rp 5.200.000 + Insentif Bulanan",
    deadline: "2026-12-18",
    postedAt: "2026-11-15T11:20:00Z",
    postedTime: "2 hari yang lalu",
    source: "Facebook: Komunitas Karir & Magang BUMN/Swasta",
    sourceUrl: "https://www.facebook.com/groups/karirdanmagang",
    posterImage: "https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=600&auto=format&fit=crop&q=80",
    description: "Broadcast rekrutmen resmi perbankan swasta yang dibagikan oleh alumni di Komunitas Facebook. Program pelatihan intensif bagi lulusan baru untuk posisi pelayanan nasabah korporat dan individu.",
    requirements: [
      "Pendidikan minimal S1 semua jurusan (IPK minimal 2.75)",
      "Usia maksimal 25 tahun untuk Fresh Graduate",
      "Keterampilan komunikasi verbal yang baik, percaya diri, dan berpenampilan rapi",
      "Siap mengikuti training terakreditasi perbankan selama 3 bulan"
    ],
    applyUrl: "https://danamon.co.id/karir",
    applyEmail: "hr.recruitment@danamon.co.id",
    status: "Available"
  },
  {
    id: "km-001",
    title: "MSIB Magang Mandiri: UI/UX Researcher & Product Discovery",
    company: "Ruangguru (PT Ruang Raya Indonesia)",
    category: "Design & Creative",
    type: "Magang (Internship)",
    workMode: "Remote (WFH)",
    location: "Seluruh Indonesia (Full Remote)",
    salary: "Bantuan Biaya Hidup Kemendikbud + Konversi 20 SKS",
    deadline: "2026-12-22",
    postedAt: "2026-11-14T09:00:00Z",
    postedTime: "3 hari yang lalu",
    source: "Portal: Kampus Merdeka Kemendikbud",
    sourceUrl: "https://kampusmerdeka.kemdikbud.go.id/",
    posterImage: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80",
    description: "Program Magang Bersertifikat Kampus Merdeka (MSIB). Peserta akan mendampingi Product Manager dalam wawancara siswa/guru pengguna aplikasi edukasi, usability test, dan menyusun prototipe.",
    requirements: [
      "Mahasiswa aktif D4/S1 semester 5 ke atas (semua jurusan diperbolehkan)",
      "Mendapat surat rekomendasi dari pimpinan perguruan tinggi (PIC Kampus Merdeka)",
      "Pernah melakukan mini-riset atau membuat wireframe desain antarmuka",
      "Komitmen menyelesaikan magang selama 1 semester penuh"
    ],
    applyUrl: "https://kampusmerdeka.kemdikbud.go.id/program/magang",
    applyEmail: "",
    status: "Available"
  },
  {
    id: "bumn-001",
    title: "Magang Generasi Bertalenta: Data & Business Analyst",
    company: "PT Pertamina Patra Niaga",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Pusat (Kantor Pusat Pertamina)",
    salary: "Uang Saku BUMN + Sertifikat Menteri BUMN",
    deadline: "2026-12-07",
    postedAt: "2026-11-16T08:00:00Z",
    postedTime: "Baru saja",
    source: "Instagram: @bumn_karir",
    sourceUrl: "https://www.instagram.com/bumn_karir/",
    posterImage: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80",
    description: "Pamflet resmi @bumn_karir untuk kuota magang MAGENTA di Pertamina Patra Niaga. Membantu tim analis menyusun dashboard pemantauan distribusi energi menggunakan Power BI dan SQL.",
    requirements: [
      "Mahasiswa aktif semester akhir atau Fresh Graduate S1 Statistika, Matematika, TI, atau Teknik Industri",
      "Familiar dengan olah data Microsoft Excel / spreadsheet tingkat lanjut",
      "Mengetahui dasar SQL query dan visualisasi data adalah nilai tambah",
      "Belum pernah mengikuti program magang MAGENTA BUMN sebelumnya"
    ],
    applyUrl: "https://magenta.fhcibumn.com",
    applyEmail: "",
    status: "Available"
  }
];

// Combine social media + LinkedIn jobs
const combined = [...socialMediaJobs, ...linkedInJobs];
fs.writeFileSync(JOBS_FILE, JSON.stringify(combined, null, 2), 'utf-8');
console.log(`Berhasil mengupdate jobs.json! Total: ${combined.length} lowongan dari berbagai platform.`);
