const fs = require('fs');
const path = require('path');

const JOBS_FILE = path.join(__dirname, '../data/jobs.json');

const MEGA_JOBS_DATABASE = [
  // ==========================================
  // 1. INSTAGRAM POSTER KARIR
  // ==========================================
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
    description: "Informasi dari poster feed Instagram @magangupdate: Mencari mahasiswa aktif atau Fresh Graduate untuk memproduksi konten TikTok & Instagram Reels, riset audio tren, dan copywriting kampanye harian.",
    requirements: [
      "Fresh Graduate D3/S1 semua jurusan (DKV/Ilmu Komunikasi diutamakan)",
      "Aktif menggunakan TikTok & Instagram, paham ritme dan format video viral",
      "Mampu mengoperasikan CapCut / Adobe Premiere dasar di HP atau PC",
      "Menyertakan link portofolio konten video kreatif"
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
    description: "Pamflet resmi Program Magang Generasi Bertalenta (MAGENTA) BUMN via feed @bumn_karir. Penempatan di Divisi Digital Business & Technology Telkom Indonesia.",
    requirements: [
      "Mahasiswa aktif minimal semester 6 atau Fresh Graduate S1 (maks. 1 tahun kelulusan)",
      "Jurusan Teknik Informatika, Sistem Informasi, Sains Data, atau DKV",
      "IPK minimal 3.00 dari skala 4.00",
      "Memiliki minat mendalam pada pengembangan produk digital dan cloud ecosystem"
    ],
    applyUrl: "https://magenta.fhcibumn.com",
    applyEmail: "",
    status: "Available"
  },
  {
    id: "ig-003",
    title: "Junior Graphic Designer & Creative Visual",
    company: "Paragon Technology and Innovation (Wardah, Kahf)",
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
    description: "Postingan poster karir Paragon Corp di feed akun info loker regional. Bertanggung jawab atas visual promosi digital dan display merchandising brand kosmetik.",
    requirements: [
      "Fresh Graduate S1 DKV, Desain Grafis, atau Multimedia",
      "Mahir Adobe Illustrator, Photoshop, dan dasar Figma",
      "Paham estetika visual modern, tren warna, dan tone brand kecantikan",
      "Wajib menyertakan PDF portofolio atau link Behance/Google Drive"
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
    description: "Pamflet rekrutmen magang divisi HR operasional Shopee Express. Mendukung proses screening CV massal, database kandidat kurir, dan koordinasi interview.",
    requirements: [
      "Fresh Graduate atau mahasiswa tingkat akhir Psikologi, Manajemen, Hukum, atau Komunikasi",
      "Mahir Microsoft Excel (VLOOKUP, Pivot Table) dengan kecepatan tinggi",
      "Komunikasi persuasif, teliti dalam pengarsipan data",
      "Siap komitmen magang full-time 6 bulan"
    ],
    applyUrl: "https://careers.shopee.co.id",
    applyEmail: "internship.ta@shopee.co.id",
    status: "Available"
  },
  {
    id: "ig-005",
    title: "Video Editor & TikTok Specialist Intern",
    company: "Somethinc (BeautyHaul Indonesia)",
    category: "Marketing & Content",
    type: "Magang (Internship)",
    workMode: "WFO",
    location: "Tangerang (Green Lake City)",
    salary: "Rp 3.000.000 - Rp 4.000.000 / bln",
    deadline: "2026-12-12",
    postedAt: "2026-11-16T15:00:00Z",
    postedTime: "Hari ini",
    source: "Instagram: @karirgram",
    sourceUrl: "https://www.instagram.com/karirgram/",
    posterImage: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&auto=format&fit=crop&q=80",
    description: "Info pamflet di @karirgram. Memproduksi konten video pendek skot, unboxing, dan review skincare untuk live shopping TikTok dan Reels.",
    requirements: [
      "Fresh Graduate atau mahasiswa D3/S1 Broadcasting, DKV, atau Multimedia",
      "Keahlian mengedit di CapCut PC / Premiere Pro dengan transisi dinamis",
      "Up-to-date dengan tren audio viral dan copywriting hook 3 detik pertama",
      "Kirimkan portofolio video buatan sendiri"
    ],
    applyUrl: "https://beautyhaul.com/careers",
    applyEmail: "recruitment@beautyhaul.com",
    status: "Available"
  },

  // ==========================================
  // 2. FACEBOOK GROUPS KOMUNITAS KARIR
  // ==========================================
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
    postedTime: "Kemarin",
    source: "Facebook: Komunitas Loker Fresh Graduate Indonesia",
    sourceUrl: "https://www.facebook.com/groups/lokerfreshgraduateid",
    posterImage: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop&q=80",
    description: "Postingan langsung HRD di Grup Facebook Komunitas Loker Fresh Graduate Indonesia. Menangani penerbitan e-Faktur PPh/PPN, rekonsiliasi kas operasional pengiriman ekspedisi.",
    requirements: [
      "Fresh Graduate D3/S1 Akuntansi, Manajemen Keuangan, atau Perpajakan",
      "Paham aplikasi e-Faktur DJP dan perpajakan dasar",
      "Teliti dengan hitungan angka, disiplin, dan jujur",
      "Bisa mulai bergabung segera"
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
    location: "Jakarta, Surabaya, Medan",
    salary: "Rp 5.200.000 + Insentif Bulanan",
    deadline: "2026-12-18",
    postedAt: "2026-11-15T11:20:00Z",
    postedTime: "2 hari yang lalu",
    source: "Facebook: Bursa Loker BUMN & Swasta Nasional",
    sourceUrl: "https://www.facebook.com/groups/bursalokerbumnswasta",
    posterImage: "https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=600&auto=format&fit=crop&q=80",
    description: "Broadcast resmi program rekrutmen perbankan nasional yang diunggah ke grup Facebook. Disediakan pelatihan bersertifikat perbankan selama 3 bulan.",
    requirements: [
      "Pendidikan minimal S1 semua jurusan (IPK minimal 2.75)",
      "Fresh Graduate atau usia maksimal 25 tahun",
      "Kemampuan komunikasi verbal yang percaya diri dan berpenampilan menarik",
      "Bersedia ditempatkan di unit kantor cabang pilihan"
    ],
    applyUrl: "https://danamon.co.id/karir",
    applyEmail: "hr.recruitment@danamon.co.id",
    status: "Available"
  },
  {
    id: "fb-003",
    title: "Junior Web Developer (PHP / Laravel / Vue)",
    company: "PT Kreatif Digital Solusindo",
    category: "Technology & IT",
    type: "Fresh Graduate",
    workMode: "Remote (WFH)",
    location: "Bandung / Remote WFH",
    salary: "Rp 4.500.000 - Rp 6.000.000 / bln",
    deadline: "2026-12-14",
    postedAt: "2026-11-17T06:00:00Z",
    postedTime: "Hari ini",
    source: "Facebook: Komunitas Programmer & IT Loker Indonesia",
    sourceUrl: "https://www.facebook.com/groups/programmerlokerid",
    posterImage: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop&q=80",
    description: "Postingan lowongan dari Software House di grup Facebook Programmer Indonesia. Mengembangkan aplikasi dashboard web klien menggunakan Laravel 10 dan Vue.js.",
    requirements: [
      "Fresh Graduate S1/D3 Teknik Informatika, Sistem Informasi, atau lulusan Bootcamp",
      "Memahami konsep OOP PHP, REST API, dan MySQL",
      "Pernah membangun project skripsi / portfolio dengan framework Laravel",
      "Bisa bekerja mandiri dalam mode full WFH"
    ],
    applyUrl: "mailto:karir@kreatifdigital.id",
    applyEmail: "karir@kreatifdigital.id",
    status: "Available"
  },

  // ==========================================
  // 3. TWITTER / X THREAD & MENFESS KARIR
  // ==========================================
  {
    id: "tw-001",
    title: "Brand Strategy & Copywriter Intern",
    company: "Makna Group (Creative Agency)",
    category: "Marketing & Content",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Selatan (Senopati)",
    salary: "Rp 3.000.000 / bln",
    deadline: "2026-12-09",
    postedAt: "2026-11-16T18:00:00Z",
    postedTime: "Kemarin",
    source: "X / Twitter: @worksfess (Loker Menfess)",
    sourceUrl: "https://twitter.com/worksfess",
    posterImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&auto=format&fit=crop&q=80",
    description: "Dicuitkan via Menfess Karir @worksfess: Creative Agency ternama di Jaksel membuka kuota magang untuk membantu tim konseptor menyusun deck ide kampanye brand ternama.",
    requirements: [
      "Mahasiswa tingkat akhir atau Fresh Graduate Komunikasi, Periklanan, Sastra, atau DKV",
      "Terbiasa menulis narasi kreatif, tagline, dan script iklan pendek",
      "Kritis dalam mengamati budaya pop dan tren media sosial anak muda",
      "Menyertakan tautan portfolio tulisan atau deck kreatif"
    ],
    applyUrl: "https://maknacreative.com/careers",
    applyEmail: "intern@maknacreative.com",
    status: "Available"
  },
  {
    id: "tw-002",
    title: "General Affairs & Operations Intern",
    company: "Flip Indonesia",
    category: "Administration & HR",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Depok / Jakarta Selatan",
    salary: "Uang Saku Kompetitif Startup + Makan Siang",
    deadline: "2026-12-04",
    postedAt: "2026-11-15T19:30:00Z",
    postedTime: "2 hari yang lalu",
    source: "X / Twitter: @hrdbacot Community",
    sourceUrl: "https://twitter.com/hrdbacot",
    posterImage: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=600&auto=format&fit=crop&q=80",
    description: "Broadcast verified loker komunitas @hrdbacot. Mendukung pengelolaan inventaris kantor, pengadaan perlengkapan kerja tim, dan logistik event internal perusahaan fintech.",
    requirements: [
      "Fresh Graduate D3/S1 Administrasi Perkantoran, Manajemen, atau Teknik Industri",
      "Cekatan, rapi dalam administrasi nota/reimbursement kantor",
      "Mampu berkomunikasi dengan vendor eksternal secara profesional",
      "Bersedia magang 3-6 bulan"
    ],
    applyUrl: "https://flip.id/karir",
    applyEmail: "talent@flip.id",
    status: "Available"
  },

  // ==========================================
  // 4. PORTAL GLINTS INDONESIA
  // ==========================================
  {
    id: "gl-001",
    title: "Junior UI/UX Designer (Fresh Graduate)",
    company: "Sirclo",
    category: "Design & Creative",
    type: "Fresh Graduate",
    workMode: "Remote (WFH)",
    location: "Indonesia (Full WFH)",
    salary: "Rp 5.500.000 - Rp 7.500.000 / bln",
    deadline: "2026-11-30",
    postedAt: "2026-11-14T14:15:00Z",
    postedTime: "3 hari yang lalu",
    source: "Glints Indonesia",
    sourceUrl: "https://glints.com/id/opportunities/jobs/sirclo-uiux",
    posterImage: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&auto=format&fit=crop&q=80",
    description: "Lowongan resmi terverifikasi di portal Glints. Merancang user flow, wireframe, dan prototype interaktif untuk ekosistem toko online dan omnichannel Sirclo.",
    requirements: [
      "Fresh Graduate D3/S1 DKV, Desain Produk, atau jurusan terkait",
      "Mahir menggunakan Figma (Auto-layout, Components, Variants)",
      "Paham tahapan user research dan pengujian prototipe dasar",
      "Portofolio studi kasus UI/UX adalah penentu utama"
    ],
    applyUrl: "https://glints.com/id/opportunities/jobs/sirclo-uiux",
    applyEmail: "people@sirclo.com",
    status: "Available"
  },
  {
    id: "gl-002",
    title: "Data Management & Quality Assurance Intern",
    company: "Astra International Tbk (Financial Division)",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Pusat",
    salary: "Rp 3.500.000 / bln + Asuransi",
    deadline: "2026-12-16",
    postedAt: "2026-11-16T11:00:00Z",
    postedTime: "Kemarin",
    source: "Glints Indonesia",
    sourceUrl: "https://glints.com/id/opportunities/jobs/astra-data-intern",
    posterImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80",
    description: "Dikutip dari listing resmi Glints. Membantu tim data engineer melakukan audit validitas database nasabah dan menyusun report cleansing data.",
    requirements: [
      "Fresh Graduate S1 Statistika, Sistem Informasi, Matematika, atau Komputer",
      "Menguasai dasar Microsoft Excel dan query SQL sederhana",
      "Teliti dengan anomali data, memiliki pola pikir analitis",
      "Periode magang 6 bulan dengan sertifikat resmi Astra"
    ],
    applyUrl: "https://glints.com/id/opportunities/jobs/astra-data-intern",
    applyEmail: "recruitment@astrafinancial.co.id",
    status: "Available"
  },

  // ==========================================
  // 5. PORTAL JOBSTREET INDONESIA
  // ==========================================
  {
    id: "js-001",
    title: "Management Trainee - Operational Banking (Fresh Graduate)",
    company: "PT Bank Central Asia Tbk (BCA)",
    category: "Banking & Finance",
    type: "Fresh Graduate",
    workMode: "WFO",
    location: "Jabodetabek / Kantor Cabang Utama",
    salary: "Rp 7.000.000 - Rp 9.000.000 / bln",
    deadline: "2026-12-25",
    postedAt: "2026-11-15T09:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Jobstreet Indonesia",
    sourceUrl: "https://www.jobstreet.co.id/id/job/bca-management-trainee",
    posterImage: "https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?w=600&auto=format&fit=crop&q=80",
    description: "Terdaftar resmi di Jobstreet Indonesia. Program kepemimpinan akselerasi BCA selama 1 tahun untuk dipersiapkan menjadi supervisor operasional perbankan.",
    requirements: [
      "Lulusan baru S1 semua jurusan (IPK minimal 3.00)",
      "Usia maksimal 24 tahun untuk S1 atau 26 tahun untuk S2",
      "Memiliki jiwa kepemimpinan, kemampuan analitis, dan interpersonal yang unggul",
      "Bersedia menjalani ikatan dinas setelah program selesai"
    ],
    applyUrl: "https://karir.bca.co.id/peluang-karir/fresh-graduate",
    applyEmail: "recruitment@bca.co.id",
    status: "Available"
  },
  {
    id: "js-002",
    title: "Administration & Logistik Warehouse Staff",
    company: "PT Mayora Indah Tbk",
    category: "Administration & HR",
    type: "Fresh Graduate",
    workMode: "WFO",
    location: "Daan Mogot, Tangerang / Jakarta Barat",
    salary: "Rp 5.100.000 - Rp 6.200.000 / bln (UMR + Tunjangan)",
    deadline: "2026-12-11",
    postedAt: "2026-11-14T08:00:00Z",
    postedTime: "3 hari yang lalu",
    source: "Jobstreet Indonesia",
    sourceUrl: "https://www.jobstreet.co.id/id/job/mayora-logistics",
    posterImage: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80",
    description: "Listing terverifikasi Jobstreet. Bertanggung jawab atas pencatatan surat jalan keluar-masuk barang, input data sistem gudang SAP, dan stock opname bulanan.",
    requirements: [
      "Fresh Graduate D3/S1 Manajemen Logistik, Administrasi, atau Akuntansi",
      "Mahir Excel (Lookup, Pivot, rumus dasar)",
      "Siap bekerja dengan ritme FMCG yang dinamis dan disiplin tinggi",
      "Penempatan di pabrik Mayora Daan Mogot"
    ],
    applyUrl: "https://mayorakarir.com",
    applyEmail: "recruitment.center@mayora.co.id",
    status: "Available"
  },

  // ==========================================
  // 6. PORTAL KALIBRR INDONESIA
  // ==========================================
  {
    id: "kl-001",
    title: "Junior Data Analyst (Fresh Graduate Track)",
    company: "Tiket.com",
    category: "Technology & IT",
    type: "Fresh Graduate",
    workMode: "Hybrid",
    location: "Jakarta Pusat",
    salary: "Rp 7.000.000 - Rp 9.000.000 / bln",
    deadline: "2026-12-15",
    postedAt: "2026-11-15T10:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Kalibrr Indonesia",
    sourceUrl: "https://www.kalibrr.com/c/tiket-com/jobs/data-analyst",
    posterImage: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80",
    description: "Listing lowongan resmi di Kalibrr. Mengolah data transaksi dan perilaku pelanggan untuk menghasilkan dashboard analitik di Metabase & Tableau.",
    requirements: [
      "Fresh Graduate S1 Matematika, Statistika, Informatika, atau Teknik Industri",
      "Menguasai SQL (query, JOIN, CTE, agregasi)",
      "Pernah menggunakan Python (Pandas) atau BI Tools (Tableau/Power BI)",
      "Kemampuan problem-solving kuantitatif yang kuat"
    ],
    applyUrl: "https://careers.tiket.com/data-analyst",
    applyEmail: "recruitment@tiket.com",
    status: "Available"
  },
  {
    id: "kl-002",
    title: "Product Marketing Intern (Growth & User Acquisition)",
    company: "Amartha Fintech Indonesia",
    category: "Marketing & Content",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Selatan",
    salary: "Rp 3.000.000 / bln",
    deadline: "2026-12-08",
    postedAt: "2026-11-16T13:00:00Z",
    postedTime: "Kemarin",
    source: "Kalibrr Indonesia",
    sourceUrl: "https://www.kalibrr.com/c/amartha/jobs/product-marketing-intern",
    posterImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80",
    description: "Lowongan magang di platform microfinance P2P Lending Amartha via Kalibrr. Membantu kampanye pemasaran digital inklusi keuangan UMKM perempuan pedesaan.",
    requirements: [
      "Mahasiswa tingkat akhir atau Fresh Graduate Manajemen Bisnis, Ekonomi, atau Komunikasi",
      "Familiar dengan metrik pertumbuhan (CAC, retention, conversion rate)",
      "Kemampuan riset pasar dan penyusunan presentasi deck",
      "Antusias pada industri social impact & fintech"
    ],
    applyUrl: "https://amartha.com/karir",
    applyEmail: "careers@amartha.com",
    status: "Available"
  },

  // ==========================================
  // 7. PORTAL DEALLS (DEALLS JOBS)
  // ==========================================
  {
    id: "dl-001",
    title: "Software Engineer Intern (Frontend Web)",
    company: "Dealls (YC W22)",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Remote (WFH)",
    location: "Seluruh Indonesia (Full Remote)",
    salary: "Rp 3.500.000 - Rp 5.000.000 / bln",
    deadline: "2026-12-20",
    postedAt: "2026-11-16T08:00:00Z",
    postedTime: "Kemarin",
    source: "Dealls Jobs Portal",
    sourceUrl: "https://dealls.com/jobs/frontend-engineer-intern",
    posterImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80",
    description: "Diumumkan langsung di platform Dealls. Mengembangkan komponen UI design system berbasis Next.js dan Tailwind CSS untuk jutaan jobseeker Indonesia.",
    requirements: [
      "Fresh Graduate atau mahasiswa semester akhir Ilmu Komputer / Informatika",
      "Mahir JavaScript modern, TypeScript, dan React.js / Next.js",
      "Paham version control Git dan responsive web design",
      "Memiliki project portofolio web yang dapat dicoba secara online"
    ],
    applyUrl: "https://dealls.com/jobs/frontend-engineer-intern",
    applyEmail: "hiring@dealls.com",
    status: "Available"
  },
  {
    id: "dl-002",
    title: "People & Culture (HR) Officer Entry Level",
    company: "eFishery",
    category: "Administration & HR",
    type: "Fresh Graduate",
    workMode: "Hybrid",
    location: "Bandung (HQ) / Jakarta",
    salary: "Rp 5.500.000 - Rp 7.000.000 / bln",
    deadline: "2026-12-14",
    postedAt: "2026-11-15T15:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Dealls Jobs Portal",
    sourceUrl: "https://dealls.com/jobs/efishery-hr-officer",
    posterImage: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600&auto=format&fit=crop&q=80",
    description: "Tersedia di portal Dealls. Mendukung program employee engagement, proses onboarding ratusan karyawan baru, dan administrasi benefit perusahaan agritech unicorn.",
    requirements: [
      "Fresh Graduate S1 Psikologi, Manajemen SDM, atau Hukum",
      "Memiliki ketertarikan tinggi pada pengembangan budaya kerja inovatif",
      "Komunikasi empati dan luwes berinteraksi dengan berbagai divisi",
      "Siap berkantor di Bandung/Jakarta"
    ],
    applyUrl: "https://efishery.com/karir",
    applyEmail: "people@efishery.com",
    status: "Available"
  },

  // ==========================================
  // 8. PORTAL RESMI BUMN MAGENTA & KAMPUS MERDEKA
  // ==========================================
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
    postedTime: "Kemarin",
    source: "Portal: BUMN MAGENTA FHCI",
    sourceUrl: "https://magenta.fhcibumn.com",
    posterImage: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80",
    description: "Pamflet resmi @bumn_karir untuk kuota magang MAGENTA di Pertamina Patra Niaga. Membantu tim analis menyusun dashboard pemantauan distribusi energi menggunakan Power BI dan SQL.",
    requirements: [
      "Mahasiswa aktif semester akhir atau Fresh Graduate S1 Statistika, Matematika, TI, atau Teknik Industri",
      "Familiar dengan olah data Microsoft Excel tingkat lanjut",
      "Mengetahui dasar SQL query dan visualisasi data adalah nilai tambah",
      "Belum pernah mengikuti program magang MAGENTA BUMN sebelumnya"
    ],
    applyUrl: "https://magenta.fhcibumn.com",
    applyEmail: "",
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
    id: "km-002",
    title: "MSIB Kampus Merdeka: Mobile Developer (Flutter / Android)",
    company: "Bank BTPN (Jenius)",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Jakarta Selatan (Menara BTPN)",
    salary: "Uang Saku Kemendikbud + Mentorship 1-on-1 Senior Engineer",
    deadline: "2026-12-24",
    postedAt: "2026-11-15T12:00:00Z",
    postedTime: "2 hari yang lalu",
    source: "Portal: Kampus Merdeka Kemendikbud",
    sourceUrl: "https://kampusmerdeka.kemdikbud.go.id/",
    posterImage: "https://images.unsplash.com/photo-1526498460520-4c246339dccb?w=600&auto=format&fit=crop&q=80",
    description: "Program MSIB Kemendikbud di tim Digital Banking Jenius. Mempelajari arsitektur clean code mobile application pada sistem perbankan terenkripsi.",
    requirements: [
      "Mahasiswa aktif S1 Teknik Informatika, Ilmu Komputer, atau Teknik Elektro",
      "Memahami dasar bahasa pemrograman Dart/Flutter atau Kotlin/Java",
      "Paham konsep OOP dan pemanggilan RESTful API",
      "Memiliki portofolio mini aplikasi di GitHub"
    ],
    applyUrl: "https://kampusmerdeka.kemdikbud.go.id/program/magang",
    applyEmail: "",
    status: "Available"
  },

  // ==========================================
  // 9. LINKEDIN JOBS LIVE REAL-TIME
  // ==========================================
  {
    id: "li-001",
    title: "Application Support Intern",
    company: "Kitameraki",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Daerah Istimewa Yogyakarta",
    salary: "Kompetitif (Standar Industri)",
    deadline: "Pendaftaran Masih Dibuka",
    postedAt: "2026-11-16T03:19:17Z",
    postedTime: "5 hari yang lalu",
    source: "LinkedIn Jobs Live",
    sourceUrl: "https://id.linkedin.com/jobs/view/application-support-intern-at-kitameraki-4487678675",
    posterImage: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&auto=format&fit=crop&q=80",
    description: "Lowongan aktif untuk posisi Application Support Intern di Kitameraki. Dipublikasikan secara resmi melalui portal LinkedIn Jobs.",
    requirements: [
      "Terbuka untuk mahasiswa tingkat akhir atau Fresh Graduate",
      "Memiliki pemahaman dasar terkait bidang troubleshooting sistem dan aplikasi",
      "Kemampuan komunikasi tim dan adaptasi yang cepat",
      "Portofolio atau pengalaman proyek terkait menjadi nilai plus"
    ],
    applyUrl: "https://id.linkedin.com/jobs/view/application-support-intern-at-kitameraki-4487678675",
    applyEmail: "",
    status: "Available"
  },
  {
    id: "li-002",
    title: "AI & Optimization Intern",
    company: "PT Onda Mega Integra",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "WFO / Hybrid",
    location: "Area DKI Jakarta",
    salary: "Kompetitif (Standar Industri)",
    deadline: "Pendaftaran Masih Dibuka",
    postedAt: "2026-11-16T03:19:17Z",
    postedTime: "1 minggu yang lalu",
    source: "LinkedIn Jobs Live",
    sourceUrl: "https://id.linkedin.com/jobs/view/ai-optimization-intern-at-pt-onda-mega-integra-4483637382",
    posterImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80",
    description: "Lowongan aktif untuk posisi AI & Optimization Intern di PT Onda Mega Integra via LinkedIn Jobs. Terlibat dalam automasi workflow model analitik.",
    requirements: [
      "Terbuka untuk mahasiswa tingkat akhir atau Fresh Graduate",
      "Memahami dasar Python, machine learning, atau prompt engineering",
      "Kemampuan riset mandiri dan kolaborasi teknis",
      "Sertakan link portofolio GitHub atau riset skripsi"
    ],
    applyUrl: "https://id.linkedin.com/jobs/view/ai-optimization-intern-at-pt-onda-mega-integra-4483637382",
    applyEmail: "",
    status: "Available"
  },
  {
    id: "li-003",
    title: "Product Analyst Intern (Reporting & Visualization)",
    company: "ilmuOne Data",
    category: "Technology & IT",
    type: "Magang (Internship)",
    workMode: "Hybrid",
    location: "Gambir, Jakarta Pusat",
    salary: "Kompetitif (Standar Industri)",
    deadline: "Pendaftaran Masih Dibuka",
    postedAt: "2026-11-16T03:19:17Z",
    postedTime: "3 hari yang lalu",
    source: "LinkedIn Jobs Live",
    sourceUrl: "https://id.linkedin.com/jobs/view/product-analyst-intern-at-ilmuone-data",
    posterImage: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=600&auto=format&fit=crop&q=80",
    description: "Lowongan resmi di LinkedIn. Membantu merancang dashboard reporting performa produk digital klien korporat menggunakan Google Analytics dan Looker Studio.",
    requirements: [
      "Fresh Graduate S1 Statistika, Matematika, Sistem Informasi, atau Bisnis",
      "Familiar dengan Google Analytics 4, Excel, atau Looker Studio",
      "Teliti dalam mengidentifikasi pola tren metrik website",
      "Mampu menyajikan insight data secara visual dan mudah dipahami"
    ],
    applyUrl: "https://id.linkedin.com/jobs/view/product-analyst-intern-at-ilmuone-data",
    applyEmail: "",
    status: "Available"
  }
];

fs.writeFileSync(JOBS_FILE, JSON.stringify(MEGA_JOBS_DATABASE, null, 2), 'utf-8');
console.log(`Mega Database siap! Total: ${MEGA_JOBS_DATABASE.length} lowongan dari 9 portal web & medsos berbeda.`);
