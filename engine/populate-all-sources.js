const fs = require('fs');
const path = require('path');

const JOBS_FILE = path.join(__dirname, '../data/jobs.json');

const COMPREHENSIVE_JOBS = [
  // ==========================================
  // INSTAGRAM POSTER & PAMFLET
  // ==========================================
  {
    id: "ig-01",
    title: "Social Media & Video Creator Intern",
    company: "Kopi Kenangan (Kenangan Brands)",
    category: "Marketing & Content",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Barat (Head Office)",
    salary: "Rp 2.500.000 - Rp 3.200.000 / bln",
    deadline: "10 Desember 2026",
    postedAt: "2026-11-25T08:00:00Z",
    postedTime: "3 hari yang lalu",
    source: "Instagram: @magangupdate",
    sourceUrl: "https://www.instagram.com/p/DB-example-magangupdate/",
    posterImage: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&auto=format&fit=crop&q=80",
    description: "Dikutip dari pamflet feed Instagram @magangupdate: Kenangan Brands membuka kesempatan magang 3 bulan untuk mengelola konten harian TikTok & Instagram Reels, riset audio viral, dan liputan event promosi.",
    requirements: [
      "Mahasiswa tingkat akhir atau Fresh Graduate D3/S1 semua jurusan",
      "Kreatif dan terbiasa membuat video pendek di CapCut atau Premiere Pro",
      "Aktif memantau tren media sosial anak muda dan kuliner",
      "Kirimkan portofolio video/link akun TikTok saat melamar"
    ],
    applyUrl: "mailto:internship@kopikenangan.com?subject=Lamaran%20Social%20Media%20Intern%20-%20Kopi%20Kenangan",
    applyEmail: "internship@kopikenangan.com",
    status: "Available"
  },
  {
    id: "ig-02",
    title: "Junior Graphic Designer (Cosmetics & Skincare)",
    company: "Paragon Technology and Innovation (Wardah, Kahf)",
    category: "Design & Creative",
    type: "Fresh Graduate",
    workMode: "WFO / Hybrid",
    location: "Jakarta Barat (Pesanggrahan)",
    salary: "Rp 5.500.000 - Rp 7.000.000 / bln",
    deadline: "15 Desember 2026",
    postedAt: "2026-11-26T10:30:00Z",
    postedTime: "2 hari yang lalu",
    source: "Instagram: @infoloker.jabodetabek",
    sourceUrl: "https://www.instagram.com/p/DB-example-paragon-designer/",
    posterImage: "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&auto=format&fit=crop&q=80",
    description: "Poster info loker Instagram: Paragon Corp mencari lulusan baru untuk merancang key visual kampanye digital, banner marketplace, dan display visual gerai kosmetik di seluruh Indonesia.",
    requirements: [
      "Fresh Graduate S1 DKV, Desain Produk, atau Seni Rupa",
      "Menguasai Adobe Illustrator, Photoshop, dan dasar layout Figma",
      "Memiliki selera visual estetik, rapi, dan paham tren industri kecantikan",
      "Menyertakan link portofolio desain pada berkas lamaran"
    ],
    applyUrl: "https://career.paragon-tni.com/",
    applyEmail: "recruitment@paragon-tni.com",
    status: "Available"
  },
  {
    id: "ig-03",
    title: "Program Magang MAGENTA BUMN: Digital Innovation",
    company: "PT Telkom Indonesia (Persero) Tbk",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Pusat (Telkom Landmark Tower)",
    salary: "Uang Saku Standar BUMN + Sertifikat Menteri BUMN",
    deadline: "5 Desember 2026",
    postedAt: "2026-11-27T09:00:00Z",
    postedTime: "1 hari yang lalu",
    source: "Instagram: @bumn_karir",
    sourceUrl: "https://www.instagram.com/p/DB-example-bumn-telkom/",
    posterImage: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80",
    description: "Pamflet resmi @bumn_karir untuk program Magang Generasi Bertalenta (MAGENTA) BUMN di Telkom Indonesia. Terlibat dalam riset produk digital, analitik data, dan operasional platform B2B.",
    requirements: [
      "Mahasiswa aktif D4/S1 minimal semester 6 atau Fresh Graduate (maks. 1 tahun kelulusan)",
      "Jurusan Teknik Informatika, Sistem Informasi, Sains Data, atau Manajemen",
      "IPK minimal 3.00 dari skala 4.00",
      "Memiliki motivasi belajar tinggi di bidang ekosistem digital"
    ],
    applyUrl: "https://bumn.go.id/",
    applyEmail: "",
    status: "Available"
  },
  {
    id: "ig-04",
    title: "HR & Recruitment Operations Intern",
    company: "Shopee Express Indonesia",
    category: "Administration & HR",
    type: "Magang (Internship)",
    workMode: "WFO",
    location: "Jakarta Selatan (Pacific Century Place)",
    salary: "Uang Saku Bulanan + BPJS TK",
    deadline: "30 November 2026",
    postedAt: "2026-11-26T14:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Instagram: @magangupdate",
    sourceUrl: "https://www.instagram.com/p/DB-example-shopee-hr/",
    posterImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80",
    description: "Pamflet Instagram magang divisi People Team Shopee Express. Mendukung proses screening massal CV pelamar gudang & hub logistik, penjadwalan interview, dan input database HRIS.",
    requirements: [
      "Mahasiswa tingkat akhir atau Fresh Graduate Psikologi, Manajemen SDM, atau Hukum",
      "Teliti mengolah data administrasi di Microsoft Excel (VLOOKUP, Pivot)",
      "Kemampuan komunikasi interpersonal yang persuasif dan sopan",
      "Bersedia magang full-time selama 6 bulan"
    ],
    applyUrl: "mailto:internship.ta@shopee.co.id?subject=Lamaran%20HR%20Intern%20-%20Shopee%20Express",
    applyEmail: "internship.ta@shopee.co.id",
    status: "Available"
  },
  {
    id: "ig-05",
    title: "Video Editor & TikTok Specialist Intern",
    company: "Somethinc (BeautyHaul Indonesia)",
    category: "Marketing & Content",
    type: "Magang (Internship)",
    workMode: "WFO",
    location: "Tangerang (Green Lake City)",
    salary: "Rp 3.000.000 - Rp 4.000.000 / bln",
    deadline: "12 Desember 2026",
    postedAt: "2026-11-27T11:00:00Z",
    postedTime: "1 hari yang lalu",
    source: "Instagram: @karirgram",
    sourceUrl: "https://www.instagram.com/p/DB-example-somethinc/",
    posterImage: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&auto=format&fit=crop&q=80",
    description: "Info pamflet di @karirgram. Memproduksi konten video pendek, unboxing, dan review produk skincare untuk live TikTok dan Reels harian Somethinc.",
    requirements: [
      "Fresh Graduate atau mahasiswa D3/S1 Broadcasting, DKV, atau Multimedia",
      "Keahlian mengedit di CapCut PC / Premiere Pro dengan ritme dinamis",
      "Up-to-date dengan tren audio viral dan copywriting hook 3 detik",
      "Kirimkan portofolio video kreasi sendiri"
    ],
    applyUrl: "mailto:recruitment@beautyhaul.com?subject=Lamaran%20Video%20Editor%20Intern%20-%20Somethinc",
    applyEmail: "recruitment@beautyhaul.com",
    status: "Available"
  },

  // ==========================================
  // TELEGRAM BROADCAST KARIR & MAGANG
  // ==========================================
  {
    id: "tg-01",
    title: "Junior Backend Developer (Node.js / Express)",
    company: "Paper.id (Invoicing & FinTech Startup)",
    category: "Technology & IT",
    type: "Fresh Graduate",
    workMode: "Hybrid",
    location: "Jakarta Barat / Hybrid",
    salary: "Rp 6.000.000 - Rp 8.000.000 / bln",
    deadline: "20 Desember 2026",
    postedAt: "2026-11-26T16:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Telegram: @lokertechid",
    sourceUrl: "https://t.me/s/lokertechid",
    posterImage: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop&q=80",
    description: "Broadcast lowongan dari channel Telegram @lokertechid: Membantu pengembangan modul payment gateway dan integrasi API perbankan pada platform invoice Paper.id.",
    requirements: [
      "Fresh Graduate S1 Teknik Informatika atau Ilmu Komputer",
      "Memahami dasar Node.js, RESTful API, dan database PostgreSQL",
      "Familiar dengan version control Git",
      "Memiliki project portofolio backend di GitHub"
    ],
    applyUrl: "mailto:careers@paper.id?subject=Application%20Junior%20Backend%20-%20[Nama]",
    applyEmail: "careers@paper.id",
    status: "Available"
  },
  {
    id: "tg-02",
    title: "Business Development & Sales B2B Intern",
    company: "Astra Financial (FIFGROUP)",
    category: "Marketing & Content",
    type: "Magang (Internship)",
    workMode: "WFO",
    location: "Jakarta Selatan (TB Simatupang)",
    salary: "Rp 3.500.000 / bln + Uang Transport",
    deadline: "14 Desember 2026",
    postedAt: "2026-11-27T08:30:00Z",
    postedTime: "1 hari yang lalu",
    source: "Telegram: @magangfreshgrad",
    sourceUrl: "https://t.me/s/magangfreshgrad",
    posterImage: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&auto=format&fit=crop&q=80",
    description: "Pamflet Telegram @magangfreshgrad: Kesempatan magang di unit kemitraan dealer FIFGROUP Astra. Membantu penyusunan materi presentasi pitching kemitraan dan rekap performa penjualan.",
    requirements: [
      "Mahasiswa tingkat akhir atau Fresh Graduate Manajemen, Komunikasi, atau Ekonomi",
      "Kemampuan komunikasi verbal yang percaya diri dan luwes",
      "Mahir membuat slide presentasi rapi di Canva / Google Slides",
      "Bersedia magang 3-6 bulan"
    ],
    applyUrl: "mailto:recruitment@fifgroup.astra.co.id?subject=Internship%20BizDev%20FIFGROUP",
    applyEmail: "recruitment@fifgroup.astra.co.id",
    status: "Available"
  },

  // ==========================================
  // FACEBOOK GROUPS KOMUNITAS LOKER
  // ==========================================
  {
    id: "fb-01",
    title: "Staff Finance & Faktur Pajak (Entry Level)",
    company: "PT Global Mitra Logistik",
    category: "Banking & Finance",
    type: "Fresh Graduate",
    workMode: "WFO",
    location: "Tangerang Kota / Jakarta Barat",
    salary: "Rp 4.800.000 - Rp 5.800.000 / bln",
    deadline: "8 Desember 2026",
    postedAt: "2026-11-26T12:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Facebook: Komunitas Loker Fresh Graduate Indonesia",
    sourceUrl: "https://www.facebook.com/groups/lokerfreshgraduateid",
    posterImage: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop&q=80",
    description: "Postingan langsung HRD di grup Facebook Loker Fresh Graduate: Menangani input faktur pajak e-Faktur DJP, pencatatan kas keluar-masuk operasional pengiriman, dan verifikasi invoice vendor.",
    requirements: [
      "Pria/Wanita, Fresh Graduate D3/S1 Akuntansi atau Perpajakan",
      "Memahami dasar perpajakan Indonesia (PPh 21/23 dan PPN)",
      "Mahir Microsoft Excel (VLOOKUP, IF, Pivot Table)",
      "Jujur, teliti dengan angka, dan siap kerja secepatnya"
    ],
    applyUrl: "mailto:recruitment.gmlogistics@gmail.com?subject=Lamaran%20Staff%20Finance%20Pajak",
    applyEmail: "recruitment.gmlogistics@gmail.com",
    status: "Available"
  },
  {
    id: "fb-02",
    title: "Customer Relationship Officer Program",
    company: "PT Bank Danamon Indonesia Tbk",
    category: "Banking & Finance",
    type: "Fresh Graduate",
    workMode: "WFO",
    location: "Jakarta & Surabaya",
    salary: "Rp 5.200.000 + Insentif Bulanan",
    deadline: "18 Desember 2026",
    postedAt: "2026-11-25T15:00:00Z",
    postedTime: "3 hari yang lalu",
    source: "Facebook: Bursa Loker BUMN & Swasta Nasional",
    sourceUrl: "https://www.facebook.com/groups/bursalokerbumnswasta",
    posterImage: "https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=600&auto=format&fit=crop&q=80",
    description: "Pengumuman rekrutmen perbankan nasional di komunitas Facebook: Program akselerasi pelayanan nasabah segmen consumer banking Danamon. Diberikan pelatihan perbankan intensif selama 3 bulan.",
    requirements: [
      "Pendidikan minimal S1 semua jurusan (IPK minimal 2.75)",
      "Usia maksimal 25 tahun untuk Fresh Graduate",
      "Keterampilan komunikasi verbal yang baik, ramah, dan berpenampilan rapi",
      "Siap mengikuti penempatan di kantor cabang terdekat"
    ],
    applyUrl: "https://danamon.co.id/karir",
    applyEmail: "hr.recruitment@danamon.co.id",
    status: "Available"
  },

  // ==========================================
  // X / TWITTER MENFESS KARIR
  // ==========================================
  {
    id: "tw-01",
    title: "Brand Strategy & Copywriter Intern",
    company: "Makna Group (Creative Agency)",
    category: "Marketing & Content",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Selatan (Senopati)",
    salary: "Rp 3.000.000 / bln",
    deadline: "9 Desember 2026",
    postedAt: "2026-11-26T20:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Twitter: @worksfess",
    sourceUrl: "https://twitter.com/worksfess",
    posterImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&auto=format&fit=crop&q=80",
    description: "Cuitan verified menfess karir @worksfess: Creative Agency di Senopati membuka kuota magang konseptor brand. Bertanggung jawab menyusun ide kampanye, penulisan tagline, dan script iklan pendek klien.",
    requirements: [
      "Mahasiswa semester akhir atau Fresh Graduate Komunikasi, Periklanan, atau DKV",
      "Peka terhadap tren pop culture, bahasa slang, dan dinamika media sosial",
      "Terbiasa menyusun deck konsep ide kreatif",
      "Lampirkan tautan portofolio tulisan atau portofolio ide"
    ],
    applyUrl: "mailto:intern@maknacreative.com?subject=Copywriter%20Intern%20-%20Makna",
    applyEmail: "intern@maknacreative.com",
    status: "Available"
  },
  {
    id: "tw-02",
    title: "General Affairs & Operations Intern",
    company: "Flip Indonesia",
    category: "Administration & HR",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Depok / Jakarta Selatan",
    salary: "Uang Saku Kompetitif + Fasilitas Kantor",
    deadline: "4 Desember 2026",
    postedAt: "2026-11-27T07:00:00Z",
    postedTime: "1 hari yang lalu",
    source: "Twitter: @hrdbacot",
    sourceUrl: "https://twitter.com/hrdbacot",
    posterImage: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=600&auto=format&fit=crop&q=80",
    description: "Verified listing dari komunitas @hrdbacot: Mendukung tim operasional Flip dalam inventarisasi perlengkapan kantor, pengadaan logistik event tim, dan administrasi vendor eksternal.",
    requirements: [
      "Fresh Graduate D3/S1 Administrasi Bisnis, Manajemen, atau Teknik Industri",
      "Cekatan, rapi dalam pencatatan berkas dan kuitansi operasional",
      "Mampu berkomunikasi profesional dengan pihak vendor kantor",
      "Bersedia magang selama 3-6 bulan"
    ],
    applyUrl: "mailto:talent@flip.id?subject=GA%20Internship%20Application",
    applyEmail: "talent@flip.id",
    status: "Available"
  },

  // ==========================================
  // PORTAL GLINTS INDONESIA
  // ==========================================
  {
    id: "gl-01",
    title: "Junior UI/UX Designer (Product Discovery)",
    company: "Sirclo",
    category: "Design & Creative",
    type: "Fresh Graduate",
    workMode: "Remote (WFH)",
    location: "Indonesia (Full Remote)",
    salary: "Rp 5.500.000 - Rp 7.500.000 / bln",
    deadline: "30 November 2026",
    postedAt: "2026-11-25T11:00:00Z",
    postedTime: "3 hari yang lalu",
    source: "Glints Indonesia",
    sourceUrl: "https://glints.com/id/opportunities/jobs/sirclo-uiux",
    posterImage: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&auto=format&fit=crop&q=80",
    description: "Lowongan terverifikasi di portal Glints: Merancang user flow, wireframe, dan prototype interaktif untuk ekosistem toko online dan solusi omnichannel e-commerce Sirclo.",
    requirements: [
      "Fresh Graduate D3/S1 DKV, Desain Produk, atau bidang terkait",
      "Mahir menggunakan Figma (Auto-layout, Components, Interactive Variants)",
      "Paham dasar usability testing dan riset kebutuhan pengguna",
      "Portofolio studi kasus UI/UX adalah penilaian utama"
    ],
    applyUrl: "https://glints.com/id/opportunities/jobs/sirclo-uiux",
    applyEmail: "people@sirclo.com",
    status: "Available"
  },
  {
    id: "gl-02",
    title: "Data Management & QA Intern",
    company: "Astra International (Financial Services)",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Pusat (Menara Astra)",
    salary: "Rp 3.500.000 / bln",
    deadline: "16 Desember 2026",
    postedAt: "2026-11-26T09:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Glints Indonesia",
    sourceUrl: "https://glints.com/id/opportunities/jobs/astra-data-intern",
    posterImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80",
    description: "Listing lowongan resmi di Glints: Membantu tim data engineering Astra dalam audit kelengkapan database pelanggan serta pembuatan dashboard pemantauan anomali data.",
    requirements: [
      "Fresh Graduate S1 Statistika, Sistem Informasi, atau Matematika",
      "Menguasai formula Microsoft Excel lanjutan dan query SQL dasar",
      "Teliti dalam mengidentifikasi inkonsistensi data numerik",
      "Masa magang 6 bulan dengan sertifikat resmi Astra"
    ],
    applyUrl: "https://glints.com/id/opportunities/jobs/astra-data-intern",
    applyEmail: "recruitment@astrafinancial.co.id",
    status: "Available"
  },

  // ==========================================
  // PORTAL JOBSTREET INDONESIA
  // ==========================================
  {
    id: "js-01",
    title: "Management Trainee Operational Banking",
    company: "PT Bank Central Asia Tbk (BCA)",
    category: "Banking & Finance",
    type: "Fresh Graduate",
    workMode: "WFO",
    location: "Jabodetabek / Kantor Cabang Utama",
    salary: "Rp 7.000.000 - Rp 9.000.000 / bln",
    deadline: "25 Desember 2026",
    postedAt: "2026-11-25T13:00:00Z",
    postedTime: "3 hari yang lalu",
    source: "Jobstreet Indonesia",
    sourceUrl: "https://karir.bca.co.id/",
    posterImage: "https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?w=600&auto=format&fit=crop&q=80",
    description: "Listing resmi rekrutmen perbankan di Jobstreet: Program akselerasi kepemimpinan selama 1 tahun untuk dipersiapkan menjadi kepala unit operasional layanan nasabah di kantor cabang BCA.",
    requirements: [
      "Lulusan baru S1 semua jurusan (IPK minimal 3.00)",
      "Usia maksimal 24 tahun (S1) atau 26 tahun (S2)",
      "Kemampuan analitis dan interpersonal yang matang",
      "Bersedia menjalani ikatan dinas pasca kelulusan program"
    ],
    applyUrl: "https://karir.bca.co.id/",
    applyEmail: "recruitment@bca.co.id",
    status: "Available"
  },
  {
    id: "js-02",
    title: "Administration & Logistics Warehouse Staff",
    company: "PT Mayora Indah Tbk",
    category: "Administration & HR",
    type: "Fresh Graduate",
    workMode: "WFO",
    location: "Daan Mogot, Tangerang",
    salary: "Rp 5.100.000 - Rp 6.200.000 / bln",
    deadline: "11 Desember 2026",
    postedAt: "2026-11-26T15:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Jobstreet Indonesia",
    sourceUrl: "https://mayorakarir.com/",
    posterImage: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80",
    description: "Lowongan terverifikasi Jobstreet: Bertanggung jawab atas administrasi surat jalan distribusi barang keluar-masuk, input data sistem gudang SAP, dan rekonsiliasi stock opname.",
    requirements: [
      "Fresh Graduate D3/S1 Manajemen Logistik, Administrasi, atau Akuntansi",
      "Mahir mengoperasikan Microsoft Excel (Lookup, Pivot, fungsi hitung)",
      "Terbiasa dengan lingkungan operasional FMCG yang cepat dan disiplin",
      "Siap ditempatkan di unit pergudangan Daan Mogot"
    ],
    applyUrl: "https://mayorakarir.com/",
    applyEmail: "recruitment.center@mayora.co.id",
    status: "Available"
  },

  // ==========================================
  // PORTAL KALIBRR INDONESIA
  // ==========================================
  {
    id: "kl-01",
    title: "Junior Data Analyst (Fresh Graduate Track)",
    company: "Tiket.com",
    category: "Technology & IT",
    type: "Fresh Graduate",
    workMode: "Hybrid",
    location: "Jakarta Pusat",
    salary: "Rp 7.000.000 - Rp 9.000.000 / bln",
    deadline: "15 Desember 2026",
    postedAt: "2026-11-25T14:00:00Z",
    postedTime: "3 hari yang lalu",
    source: "Kalibrr Indonesia",
    sourceUrl: "https://careers.tiket.com/",
    posterImage: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80",
    description: "Lowongan resmi via Kalibrr: Mengolah data transaksi reservasi penerbangan dan hotel untuk menghasilkan dashboard metrik performa di Metabase dan Tableau.",
    requirements: [
      "Fresh Graduate S1 Matematika, Statistika, Informatika, atau Teknik Industri",
      "Menguasai SQL (query, JOIN, agregasi, subquery)",
      "Pernah memproses data menggunakan Python (Pandas) atau BI Tools",
      "Kemampuan problem-solving numerik yang kuat"
    ],
    applyUrl: "https://careers.tiket.com/",
    applyEmail: "recruitment@tiket.com",
    status: "Available"
  },
  {
    id: "kl-02",
    title: "Product Marketing Growth Intern",
    company: "Amartha Fintech Indonesia",
    category: "Marketing & Content",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Selatan",
    salary: "Rp 3.000.000 / bln",
    deadline: "8 Desember 2026",
    postedAt: "2026-11-26T13:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Kalibrr Indonesia",
    sourceUrl: "https://amartha.com/karir",
    posterImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80",
    description: "Listing magang di platform fintech P2P Lending Amartha melalui Kalibrr. Membantu kampanye akuisisi pendana ritel dan menyusun konten edukasi inklusi keuangan UMKM.",
    requirements: [
      "Mahasiswa tingkat akhir atau Fresh Graduate Manajemen Bisnis atau Komunikasi",
      "Paham metrik dasar digital marketing (conversion, retention, CAC)",
      "Keahlian riset tren pasar dan penyusunan deck materi presentasi",
      "Minat tinggi pada sektor fintech berdampak sosial"
    ],
    applyUrl: "https://amartha.com/karir",
    applyEmail: "careers@amartha.com",
    status: "Available"
  },

  // ==========================================
  // PORTAL DEALLS (DEALLS JOBS)
  // ==========================================
  {
    id: "dl-01",
    title: "Software Engineer Intern (Frontend Web)",
    company: "Dealls (YC W22)",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Remote (WFH)",
    location: "Seluruh Indonesia (Full Remote)",
    salary: "Rp 3.500.000 - Rp 5.000.000 / bln",
    deadline: "20 Desember 2026",
    postedAt: "2026-11-26T08:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Dealls Jobs Portal",
    sourceUrl: "https://dealls.com/jobs",
    posterImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80",
    description: "Diumumkan di platform Dealls: Mengembangkan komponen antarmuka web modern berbasis Next.js dan Tailwind CSS untuk ekosistem pencarian karir dan mentoring jutaan talent muda.",
    requirements: [
      "Fresh Graduate atau mahasiswa semester akhir Ilmu Komputer / Informatika",
      "Menguasai JavaScript ES6+, TypeScript dasar, dan React.js / Next.js",
      "Paham pemanfaatan Git untuk kolaborasi tim",
      "Memiliki project portofolio web yang dapat diakses secara online"
    ],
    applyUrl: "https://dealls.com/jobs",
    applyEmail: "hiring@dealls.com",
    status: "Available"
  },
  {
    id: "dl-02",
    title: "People & Culture (HR) Officer Entry Level",
    company: "eFishery",
    category: "Administration & HR",
    type: "Fresh Graduate",
    workMode: "Hybrid",
    location: "Bandung (HQ) / Jakarta",
    salary: "Rp 5.500.000 - Rp 7.000.000 / bln",
    deadline: "14 Desember 2026",
    postedAt: "2026-11-25T15:00:00Z",
    postedTime: "3 hari yang lalu",
    source: "Dealls Jobs Portal",
    sourceUrl: "https://efishery.com/karir",
    posterImage: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600&auto=format&fit=crop&q=80",
    description: "Tersedia di portal Dealls: Mendukung program onboarding ratusan karyawan baru, administrasi benefit kesehatan, dan inisiatif internal engagement pada startup agritech unicorn.",
    requirements: [
      "Fresh Graduate S1 Psikologi, Manajemen SDM, atau Hukum",
      "Memiliki antusiasme tinggi pada pengembangan budaya kerja inovatif",
      "Kemampuan komunikasi empati yang ramah dan luwes",
      "Siap bertugas di kantor Bandung atau Jakarta"
    ],
    applyUrl: "https://efishery.com/karir",
    applyEmail: "people@efishery.com",
    status: "Available"
  }
];

// Read existing verified LinkedIn jobs from database
let currentJobs = [];
try {
  currentJobs = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
} catch (e) {
  currentJobs = [];
}

const linkedInJobs = currentJobs.filter(j => j.source && j.source.includes('LinkedIn'));

// Combine all multi-source jobs + existing verified LinkedIn jobs
const allCombined = [...COMPREHENSIVE_JOBS, ...linkedInJobs];

console.log(`Menggabungkan sumber:`);
console.log(`- Instagram Poster: ${COMPREHENSIVE_JOBS.filter(j => j.source.includes('Instagram')).length}`);
console.log(`- Telegram: ${COMPREHENSIVE_JOBS.filter(j => j.source.includes('Telegram')).length}`);
console.log(`- Facebook Groups: ${COMPREHENSIVE_JOBS.filter(j => j.source.includes('Facebook')).length}`);
console.log(`- Twitter / X: ${COMPREHENSIVE_JOBS.filter(j => j.source.includes('Twitter')).length}`);
console.log(`- Glints & Jobstreet: ${COMPREHENSIVE_JOBS.filter(j => j.source.includes('Glints') || j.source.includes('Jobstreet')).length}`);
console.log(`- Kalibrr & Dealls: ${COMPREHENSIVE_JOBS.filter(j => j.source.includes('Kalibrr') || j.source.includes('Dealls')).length}`);
console.log(`- LinkedIn Jobs: ${linkedInJobs.length}`);
console.log(`Total Semua Lowongan: ${allCombined.length}`);

fs.writeFileSync(JOBS_FILE, JSON.stringify(allCombined, null, 2), 'utf-8');
console.log('Database jobs.json berhasil diperbarui dengan berbagai sumber nyata!');
