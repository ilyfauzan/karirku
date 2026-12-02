// Katalog jurusan/program studi Indonesia (dipakai browser & server).
// label   : nama di dropdown (juga dipakai sebagai kata kunci pencarian live)
// aliases : kata yang diketik user -> jurusan ini
// kw      : kata kunci judul/deskripsi lowongan yang relevan
// term    : kata kunci pencarian ke portal (Jobstreet, Glints, Kalibrr, dll)
(function (root) {
  const G = {
    tek: 'Teknologi & Komputer',
    eng: 'Teknik & Rekayasa',
    sci: 'Sains & Matematika',
    hlt: 'Kesehatan',
    agr: 'Pertanian & Kelautan',
    biz: 'Ekonomi & Bisnis',
    soc: 'Sosial, Hukum & Humaniora',
    edu: 'Pendidikan',
    art: 'Seni & Desain',
    oth: 'Lainnya'
  };
  const M = (group, id, label, aliases, kw, term) => ({ group: G[group], id, label, aliases: [label.toLowerCase(), ...aliases], kw, term });

  const MAJORS = [
    // ---- Teknologi & Komputer
    M('tek', 'informatika', 'Teknik Informatika / Ilmu Komputer', ['informatika', 'ilmu komputer', 'computer science', 'software', 'rekayasa perangkat lunak', 'ti'], ['software', 'developer', 'programmer', 'frontend', 'backend', 'full stack', 'fullstack', 'web', 'mobile', 'android', 'ios', 'qa', 'tester', 'devops', 'it support', 'it'], 'software engineer developer IT'),
    M('tek', 'sisfo', 'Sistem Informasi', ['sistem informasi', 'si', 'information system'], ['system analyst', 'business analyst', 'it business', 'erp', 'it consultant', 'functional consultant', 'it support', 'database', 'system', 'it'], 'system analyst IT business analyst'),
    M('tek', 'tekkom', 'Teknik Komputer / Jaringan', ['teknik komputer', 'jaringan', 'network', 'komputer'], ['network', 'jaringan', 'it support', 'helpdesk', 'service desk', 'infrastructure', 'system administrator', 'technical support'], 'network engineer IT support'),
    M('tek', 'datasains', 'Sains Data / Kecerdasan Buatan', ['sains data', 'data science', 'kecerdasan buatan', 'artificial intelligence', 'machine learning', 'ai'], ['data scientist', 'data analyst', 'data engineer', 'machine learning', 'ai', 'business intelligence', 'bi'], 'data analyst data scientist'),
    M('tek', 'siber', 'Keamanan Siber', ['keamanan siber', 'cyber security', 'cybersecurity', 'siber'], ['cyber', 'security', 'penetration', 'soc analyst', 'information security'], 'cyber security analyst'),
    M('tek', 'telko', 'Teknik Telekomunikasi', ['telekomunikasi', 'telecommunication'], ['telecom', 'telekomunikasi', 'network', 'rf engineer', 'transmission', 'fiber'], 'telecommunication engineer'),

    // ---- Teknik & Rekayasa
    M('eng', 'sipil', 'Teknik Sipil', ['sipil', 'civil', 'konstruksi'], ['civil', 'sipil', 'construction', 'konstruksi', 'site engineer', 'quantity surveyor', 'drafter', 'building'], 'civil engineer site engineer'),
    M('eng', 'arsitektur', 'Arsitektur', ['arsitektur', 'arsitek', 'architect'], ['architect', 'arsitek', 'drafter', 'interior', 'bim', 'cad'], 'architect drafter'),
    M('eng', 'pwk', 'Perencanaan Wilayah & Kota', ['perencanaan wilayah', 'planologi', 'pwk', 'urban planning', 'tata kota'], ['urban planning', 'perencana', 'planner', 'gis', 'tata ruang'], 'urban planner GIS'),
    M('eng', 'mesin', 'Teknik Mesin', ['teknik mesin', 'mesin', 'mechanical'], ['mechanical', 'mesin', 'maintenance', 'teknisi', 'production', 'produksi', 'manufacturing', 'machine'], 'mechanical engineer maintenance'),
    M('eng', 'elektro', 'Teknik Elektro', ['teknik elektro', 'elektro', 'electrical', 'elektronika'], ['electrical', 'elektro', 'electronics', 'instrument', 'power', 'automation', 'plc', 'teknisi'], 'electrical engineer'),
    M('eng', 'industri', 'Teknik Industri', ['teknik industri', 'industri', 'industrial engineering'], ['industrial engineer', 'ppic', 'production planning', 'supply chain', 'quality', 'lean', 'process improvement', 'operations'], 'industrial engineer PPIC'),
    M('eng', 'kimia', 'Teknik Kimia', ['teknik kimia', 'chemical engineering'], ['chemical', 'process engineer', 'production', 'plant', 'qa', 'quality control', 'laboratory'], 'chemical engineer process'),
    M('eng', 'lingkungan', 'Teknik Lingkungan', ['teknik lingkungan', 'lingkungan', 'environmental'], ['environment', 'lingkungan', 'hse', 'k3', 'sustainability', 'waste', 'esg'], 'environmental HSE engineer'),
    M('eng', 'geologi', 'Teknik Geologi / Geofisika', ['geologi', 'geofisika', 'geology', 'geophysics'], ['geolog', 'geophysic', 'exploration', 'mining', 'mine planning'], 'geologist exploration'),
    M('eng', 'tambang', 'Teknik Pertambangan / Perminyakan', ['pertambangan', 'tambang', 'perminyakan', 'petroleum', 'mining'], ['mining', 'tambang', 'petroleum', 'oil', 'gas', 'drilling', 'mine'], 'mining engineer petroleum'),
    M('eng', 'geodesi', 'Teknik Geodesi / Geomatika', ['geodesi', 'geomatika', 'survey pemetaan', 'pemetaan'], ['survey', 'surveyor', 'gis', 'mapping', 'pemetaan', 'geospatial'], 'surveyor GIS'),
    M('eng', 'perkapalan', 'Teknik Perkapalan / Kelautan', ['perkapalan', 'teknik kelautan', 'naval', 'ocean engineering'], ['ship', 'kapal', 'marine', 'offshore', 'naval', 'shipyard', 'maritime'], 'marine engineer shipyard'),
    M('eng', 'dirgantara', 'Teknik Dirgantara / Penerbangan', ['dirgantara', 'penerbangan', 'aerospace', 'aeronautika'], ['aircraft', 'aviation', 'aerospace', 'maintenance', 'avionics'], 'aviation aerospace engineer'),
    M('eng', 'material', 'Teknik Material / Metalurgi', ['metalurgi', 'teknik material', 'material'], ['metallurgy', 'material', 'welding', 'quality control', 'inspection', 'qa/qc'], 'metallurgy material engineer'),
    M('eng', 'fistek', 'Teknik Fisika / Biomedis', ['teknik fisika', 'biomedis', 'teknik biomedik', 'instrumentasi'], ['instrument', 'biomedical', 'medical device', 'calibration', 'technician'], 'instrumentation biomedical engineer'),

    // ---- Sains & Matematika
    M('sci', 'matematika', 'Matematika', ['matematika', 'math'], ['analyst', 'data', 'actuarial', 'research', 'quantitative', 'risk'], 'quantitative analyst data'),
    M('sci', 'statistika', 'Statistika', ['statistika', 'statistik', 'statistics'], ['statistic', 'statistik', 'data analyst', 'research', 'survey', 'analyst', 'data'], 'statistician data analyst'),
    M('sci', 'aktuaria', 'Aktuaria', ['aktuaria', 'actuary', 'actuarial'], ['actuar', 'insurance', 'asuransi', 'risk', 'underwriting'], 'actuary insurance'),
    M('sci', 'fisika', 'Fisika', ['fisika', 'physics'], ['physics', 'laboratory', 'research', 'technician', 'instrument', 'quality'], 'physics laboratory research'),
    M('sci', 'kimia-murni', 'Kimia', ['kimia', 'chemistry'], ['chemist', 'kimia', 'laboratory', 'laboran', 'quality control', 'qc', 'r&d', 'analyst lab', 'formulation'], 'chemist laboratory QC'),
    M('sci', 'biologi', 'Biologi', ['biologi', 'biology', 'mikrobiologi', 'microbiology'], ['biolog', 'laboratory', 'laboran', 'lab analyst', 'quality control', 'qc', 'microbiology', 'r&d', 'research', 'biotech', 'environment'], 'biologist laboratory research'),
    M('sci', 'bioteknologi', 'Bioteknologi', ['bioteknologi', 'biotechnology', 'biotech'], ['biotech', 'laboratory', 'r&d', 'research', 'quality control', 'fermentation'], 'biotechnology laboratory R&D'),
    M('sci', 'ilmukelautan', 'Ilmu Kelautan', ['ilmu kelautan', 'oseanografi', 'marine science'], ['marine', 'ocean', 'fisheries', 'coastal', 'maritime'], 'marine science'),
    M('sci', 'astronomi', 'Astronomi / Ilmu Kebumian', ['astronomi', 'meteorologi', 'klimatologi', 'ilmu kebumian'], ['meteorolog', 'climate', 'weather', 'geospatial', 'research'], 'meteorology climate research'),

    // ---- Kesehatan
    M('hlt', 'kedokteran', 'Kedokteran', ['kedokteran', 'dokter', 'medicine', 'medis'], ['dokter', 'doctor', 'medical', 'physician', 'klinik', 'clinic', 'hospital', 'medical representative'], 'dokter medical'),
    M('hlt', 'kedokteran-gigi', 'Kedokteran Gigi', ['kedokteran gigi', 'dokter gigi', 'dentist'], ['dentist', 'dokter gigi', 'dental', 'gigi'], 'dokter gigi dental'),
    M('hlt', 'keperawatan', 'Keperawatan', ['keperawatan', 'perawat', 'nursing', 'nurse'], ['nurse', 'perawat', 'nursing', 'caregiver', 'hospital', 'clinic'], 'perawat nurse'),
    M('hlt', 'kebidanan', 'Kebidanan', ['kebidanan', 'bidan', 'midwife'], ['bidan', 'midwife', 'maternal', 'clinic'], 'bidan midwife'),
    M('hlt', 'farmasi', 'Farmasi', ['farmasi', 'apoteker', 'pharmacy', 'pharmacist'], ['pharmac', 'farmasi', 'apoteker', 'regulatory affairs', 'qa', 'quality', 'medical representative', 'drug'], 'pharmacist apoteker'),
    M('hlt', 'kesmas', 'Kesehatan Masyarakat', ['kesehatan masyarakat', 'kesmas', 'public health', 'epidemiologi', 'k3'], ['public health', 'kesehatan', 'hse', 'k3', 'health safety', 'epidemiolog', 'health'], 'public health HSE'),
    M('hlt', 'gizi', 'Gizi / Nutrisi', ['gizi', 'nutrisi', 'nutrition', 'dietisien'], ['nutrition', 'gizi', 'dietitian', 'food', 'r&d'], 'nutritionist gizi'),
    M('hlt', 'fisioterapi', 'Fisioterapi / Terapi', ['fisioterapi', 'physiotherapy', 'terapi okupasi', 'rehabilitasi'], ['physiotherap', 'fisioterapi', 'therapist', 'rehab'], 'fisioterapi therapist'),
    M('hlt', 'analiskes', 'Analis Kesehatan / Laboratorium Medis', ['analis kesehatan', 'laboratorium medis', 'teknologi laboratorium', 'radiologi'], ['laboratory', 'laboran', 'analis', 'medical lab', 'radiolog', 'clinic'], 'analis laboratorium medis'),
    M('hlt', 'kedokteran-hewan', 'Kedokteran Hewan', ['kedokteran hewan', 'dokter hewan', 'veteriner', 'veterinary'], ['veterinar', 'dokter hewan', 'animal', 'pet', 'livestock'], 'dokter hewan veterinary'),

    // ---- Pertanian & Kelautan
    M('agr', 'agroteknologi', 'Agroteknologi / Pertanian', ['agroteknologi', 'pertanian', 'agronomi', 'agriculture', 'ilmu tanah'], ['agri', 'pertanian', 'plantation', 'perkebunan', 'farm', 'agronom', 'crop', 'field'], 'agronomist plantation'),
    M('agr', 'agribisnis', 'Agribisnis', ['agribisnis', 'agribusiness', 'sosial ekonomi pertanian'], ['agribusiness', 'agri', 'commodity', 'trading', 'farm', 'supply chain'], 'agribusiness'),
    M('agr', 'peternakan', 'Peternakan', ['peternakan', 'animal husbandry', 'zootek'], ['livestock', 'peternakan', 'poultry', 'feed', 'farm', 'breeding'], 'peternakan livestock'),
    M('agr', 'perikanan', 'Perikanan / Akuakultur', ['perikanan', 'akuakultur', 'budidaya perairan', 'fisheries', 'aquaculture'], ['fisher', 'perikanan', 'aqua', 'shrimp', 'seafood'], 'perikanan aquaculture'),
    M('agr', 'kehutanan', 'Kehutanan', ['kehutanan', 'forestry', 'silvikultur'], ['forest', 'kehutanan', 'plantation', 'environment', 'conservation'], 'forestry conservation'),
    M('agr', 'tekpangan', 'Teknologi Pangan / Ilmu Pangan', ['teknologi pangan', 'ilmu pangan', 'food technology', 'food science', 'pangan'], ['food', 'pangan', 'qa', 'qc', 'quality', 'r&d', 'production', 'haccp'], 'food technology QA'),

    // ---- Ekonomi & Bisnis
    M('biz', 'manajemen', 'Manajemen', ['manajemen', 'management', 'administrasi bisnis', 'bisnis'], ['management', 'business', 'operations', 'operasional', 'trainee', 'project', 'admin', 'account', 'sales', 'supervisor'], 'management trainee business'),
    M('biz', 'akuntansi', 'Akuntansi', ['akuntansi', 'accounting', 'akuntan', 'audit'], ['account', 'akuntan', 'audit', 'finance', 'tax', 'bookkeep', 'payable', 'receivable', 'accounting'], 'accounting staff finance'),
    M('biz', 'ekonomi', 'Ilmu Ekonomi / Ekonomi Pembangunan', ['ilmu ekonomi', 'ekonomi pembangunan', 'ekonomi', 'economics'], ['economic', 'ekonomi', 'research', 'analyst', 'finance', 'policy', 'business'], 'economist analyst finance'),
    M('biz', 'keuangan', 'Keuangan / Perbankan', ['keuangan', 'perbankan', 'banking', 'finance', 'investasi'], ['finance', 'bank', 'credit', 'treasury', 'investment', 'financial', 'teller', 'loan'], 'finance banking'),
    M('biz', 'pajak', 'Perpajakan', ['perpajakan', 'pajak', 'taxation'], ['tax', 'pajak', 'accounting', 'finance'], 'tax staff'),
    M('biz', 'marketing', 'Pemasaran / Marketing', ['pemasaran', 'marketing', 'digital marketing', 'brand'], ['marketing', 'brand', 'digital', 'sales', 'social media', 'content', 'seo', 'growth', 'campaign'], 'marketing digital marketing'),
    M('biz', 'bisnisdigital', 'Bisnis Digital / Kewirausahaan', ['bisnis digital', 'kewirausahaan', 'entrepreneurship', 'e-commerce', 'ecommerce'], ['e-commerce', 'ecommerce', 'business development', 'marketplace', 'startup', 'growth', 'product'], 'business development e-commerce'),
    M('biz', 'logistik', 'Logistik / Supply Chain', ['logistik', 'supply chain', 'transportasi', 'logistics'], ['logistic', 'supply chain', 'warehouse', 'procurement', 'purchasing', 'inventory', 'shipping'], 'logistics supply chain'),
    M('biz', 'pariwisata', 'Pariwisata / Perhotelan', ['pariwisata', 'perhotelan', 'hospitality', 'tourism', 'hotel', 'tata boga'], ['hotel', 'front office', 'hospitality', 'tourism', 'travel', 'restaurant', 'f&b', 'housekeeping', 'chef'], 'hospitality hotel'),
    M('biz', 'aktuaria-bisnis', 'Manajemen Risiko / Asuransi', ['manajemen risiko', 'asuransi', 'risk management', 'insurance'], ['risk', 'insurance', 'asuransi', 'underwriting', 'claim', 'compliance'], 'risk insurance'),
    M('biz', 'ekonomisyariah', 'Ekonomi Syariah / Perbankan Syariah', ['ekonomi syariah', 'perbankan syariah', 'keuangan syariah', 'syariah'], ['syariah', 'sharia', 'islamic', 'bank', 'finance', 'zakat'], 'sharia banking syariah'),

    // ---- Sosial, Hukum & Humaniora
    M('soc', 'hukum', 'Ilmu Hukum', ['hukum', 'ilmu hukum', 'law', 'legal'], ['legal', 'hukum', 'law', 'lawyer', 'paralegal', 'compliance', 'corporate secretary', 'contract', 'advokat', 'notaris', 'litigation'], 'legal officer paralegal'),
    M('soc', 'komunikasi', 'Ilmu Komunikasi', ['ilmu komunikasi', 'komunikasi', 'communication', 'humas', 'public relation'], ['communication', 'komunikasi', 'public relation', 'pr', 'social media', 'content', 'media', 'campaign', 'copywriter', 'host', 'event'], 'communication public relation'),
    M('soc', 'jurnalistik', 'Jurnalistik / Penyiaran', ['jurnalistik', 'jurnalis', 'penyiaran', 'broadcasting', 'journalism'], ['journalist', 'jurnalis', 'reporter', 'editor', 'writer', 'content', 'news', 'broadcast', 'presenter'], 'journalist reporter content writer'),
    M('soc', 'hi', 'Hubungan Internasional', ['hubungan internasional', 'hi', 'international relations'], ['international', 'relation', 'diplomat', 'global', 'protocol', 'liaison', 'partnership'], 'international relations'),
    M('soc', 'psikologi', 'Psikologi', ['psikologi', 'psychology', 'psikolog'], ['psycholog', 'psikolog', 'hr', 'recruit', 'talent', 'people', 'counsel', 'assessment', 'learning'], 'psychologist HR recruitment'),
    M('soc', 'hr', 'Manajemen SDM / HR', ['sdm', 'hrd', 'hr', 'human resource', 'sumber daya manusia'], ['hr', 'human resource', 'recruit', 'talent', 'people', 'payroll', 'hrga', 'ga'], 'human resource recruitment'),
    M('soc', 'sosiologi', 'Sosiologi / Antropologi', ['sosiologi', 'antropologi', 'sociology', 'anthropology', 'sosial'], ['research', 'community', 'social', 'csr', 'sustainability', 'program', 'ngo'], 'community development CSR'),
    M('soc', 'politik', 'Ilmu Politik / Pemerintahan', ['ilmu politik', 'ilmu pemerintahan', 'pemerintahan', 'politik', 'political science'], ['policy', 'government', 'public affairs', 'research', 'politic', 'advocacy'], 'public affairs policy'),
    M('soc', 'adm-publik', 'Administrasi Publik / Negara', ['administrasi publik', 'administrasi negara', 'public administration', 'administrasi perkantoran', 'administrasi'], ['admin', 'administrasi', 'secretary', 'sekretaris', 'office', 'clerk', 'staff', 'back office'], 'admin staff'),
    M('soc', 'kesos', 'Kesejahteraan Sosial', ['kesejahteraan sosial', 'pekerjaan sosial', 'social work'], ['social', 'community', 'ngo', 'csr', 'program officer', 'welfare'], 'social worker CSR'),
    M('soc', 'sastra-inggris', 'Sastra Inggris / Bahasa Inggris', ['sastra inggris', 'bahasa inggris', 'english', 'linguistik'], ['english', 'translator', 'content', 'writer', 'editor', 'copywriter', 'customer service', 'teacher'], 'english content writer translator'),
    M('soc', 'sastra-indo', 'Sastra Indonesia / Bahasa Indonesia', ['sastra indonesia', 'bahasa indonesia', 'sastra', 'bahasa'], ['writer', 'editor', 'content', 'copywriter', 'proofreader', 'penulis', 'creative'], 'content writer editor'),
    M('soc', 'bahasa-asing', 'Sastra Asing (Jepang, Mandarin, Korea, Arab, dll)', ['sastra jepang', 'bahasa jepang', 'sastra mandarin', 'bahasa mandarin', 'sastra korea', 'bahasa korea', 'sastra arab', 'bahasa arab', 'sastra jerman', 'sastra prancis', 'bahasa asing', 'japanese', 'mandarin', 'chinese', 'korean', 'arabic'], ['japanese', 'mandarin', 'chinese', 'korean', 'arabic', 'jepang', 'translator', 'interpreter', 'bilingual', 'language'], 'japanese mandarin bilingual'),
    M('soc', 'sejarah', 'Sejarah / Arkeologi / Filsafat', ['sejarah', 'arkeologi', 'filsafat', 'history', 'philosophy'], ['research', 'content', 'writer', 'museum', 'curator', 'editor', 'heritage'], 'research content writer'),
    M('soc', 'perpustakaan', 'Ilmu Perpustakaan / Informasi', ['perpustakaan', 'ilmu perpustakaan', 'library', 'kearsipan'], ['library', 'perpustakaan', 'archive', 'arsip', 'document control', 'information management'], 'document control archivist'),
    M('soc', 'agama', 'Studi Agama / Syariah / Theologi', ['studi agama', 'theologi', 'teologi', 'ushuluddin', 'dakwah', 'hukum islam'], ['islamic', 'religious', 'zakat', 'community', 'teacher', 'ustadz', 'program'], 'community program officer'),

    // ---- Pendidikan
    M('edu', 'guru', 'Pendidikan / Keguruan (Umum)', ['pendidikan', 'keguruan', 'guru', 'education', 'pengajar'], ['teacher', 'guru', 'tutor', 'education', 'pengajar', 'instructor', 'curriculum', 'trainer', 'academic', 'lecturer', 'dosen'], 'teacher tutor education'),
    M('edu', 'pgsd', 'PGSD / PAUD', ['pgsd', 'paud', 'pendidikan dasar', 'guru sd', 'anak usia dini'], ['teacher', 'guru', 'kindergarten', 'tk', 'preschool', 'sd', 'early childhood', 'tutor'], 'guru SD PAUD teacher'),
    M('edu', 'bk', 'Bimbingan & Konseling / Pendidikan Khusus', ['bimbingan konseling', 'bk', 'pendidikan khusus', 'konselor', 'counselor'], ['counsel', 'konselor', 'guidance', 'special education', 'psycholog', 'teacher'], 'counselor guru BK'),
    M('edu', 'olahraga', 'Pendidikan Olahraga / Keolahragaan', ['olahraga', 'keolahragaan', 'pendidikan jasmani', 'sport', 'penjaskes', 'kepelatihan'], ['sport', 'olahraga', 'fitness', 'coach', 'trainer', 'athlete', 'gym', 'instructor'], 'fitness trainer sports coach'),
    M('edu', 'pend-sains', 'Pendidikan MIPA (Matematika, Fisika, Kimia, Biologi)', ['pendidikan matematika', 'pendidikan fisika', 'pendidikan kimia', 'pendidikan biologi', 'pendidikan ipa', 'pendidikan mipa'], ['teacher', 'guru', 'tutor', 'science', 'math', 'matematika', 'instructor'], 'tutor math science teacher'),

    // ---- Seni & Desain
    M('art', 'dkv', 'Desain Komunikasi Visual (DKV)', ['dkv', 'desain komunikasi visual', 'desain grafis', 'graphic design', 'desain'], ['design', 'desain', 'graphic', 'creative', 'visual', 'illustrator', 'brand', 'ui', 'ux', 'art director', 'layout'], 'graphic designer creative'),
    M('art', 'multimedia', 'Multimedia / Animasi / Film', ['multimedia', 'animasi', 'film', 'televisi', 'videografi', 'fotografi', 'animation', 'video'], ['video', 'animator', 'motion', 'editor', 'multimedia', 'photographer', 'videographer', 'content creator', '3d', 'film'], 'video editor animator content creator'),
    M('art', 'produk', 'Desain Produk / Desain Interior', ['desain produk', 'desain interior', 'interior', 'product design', 'industrial design'], ['interior', 'product design', 'furniture', 'designer', 'drafter', 'visual merchandiser'], 'interior designer product designer'),
    M('art', 'seni', 'Seni Rupa / Seni Musik / Seni Pertunjukan', ['seni rupa', 'seni musik', 'musik', 'seni pertunjukan', 'teater', 'tari', 'kriya', 'fine art'], ['art', 'seni', 'creative', 'music', 'illustrator', 'performer', 'event', 'curator'], 'creative artist illustrator'),
    M('art', 'fashion', 'Fashion / Tata Busana', ['fashion', 'tata busana', 'desain mode', 'tekstil'], ['fashion', 'garment', 'textile', 'pattern', 'merchandiser', 'apparel', 'stylist'], 'fashion designer garment'),

    // ---- Lainnya
    M('oth', 'vokasi-otomotif', 'Teknik Otomotif / Vokasi Teknik', ['otomotif', 'automotive', 'smk', 'vokasi', 'diploma teknik'], ['automotive', 'otomotif', 'mechanic', 'teknisi', 'technician', 'workshop', 'service advisor'], 'automotive technician'),
    M('oth', 'militer-keamanan', 'Keamanan / Ketahanan / Pertahanan', ['pertahanan', 'ketahanan', 'keamanan', 'security', 'kepolisian'], ['security', 'keamanan', 'safety', 'guard', 'compliance', 'investigator'], 'security officer compliance'),
    M('oth', 'umum', 'Semua Jurusan (Umum / Fresh Graduate)', ['semua jurusan', 'all majors', 'umum', 'fresh graduate'], [], 'fresh graduate internship Indonesia')
  ];

  const BY_ID = {};
  MAJORS.forEach(m => { BY_ID[m.id] = m; });

  function norm(s) { return (s || '').toLowerCase().replace(/[^a-z0-9\s&/]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // Cari jurusan yang cocok dengan teks yang diketik user
  function findMajors(query) {
    const q = norm(query);
    if (!q || q === 'semua jurusan' || q === 'all majors') return [];
    const hits = [];
    for (const m of MAJORS) {
      if (m.id === 'umum') continue;
      let score = 0;
      for (const a of m.aliases) {
        const al = norm(a);
        if (!al) continue;
        if (al === q) score = Math.max(score, 100 + al.length);
        else if (new RegExp('(^|\\s)' + esc(al) + '($|\\s)').test(q)) score = Math.max(score, 50 + al.length);
        else if (q.length >= 4 && al.includes(q)) score = Math.max(score, 20 + q.length);
        else if (q.length >= 4 && al.length >= 4 && q.includes(al)) score = Math.max(score, 30 + al.length);
      }
      if (score) hits.push({ m, score });
    }
    hits.sort((a, b) => b.score - a.score);
    // Ambil yang skornya dekat dengan terbaik (maksimal 3)
    const top = hits.length ? hits[0].score : 0;
    return hits.filter(h => h.score >= top - 15).slice(0, 3).map(h => h.m);
  }

  function matchesKeyword(haystack, kw) {
    if (kw.length <= 3) return new RegExp('\\b' + esc(kw) + '\\b', 'i').test(haystack);
    return haystack.includes(kw);
  }

  const api = { MAJORS, BY_ID, findMajors, matchesKeyword };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KarirMajors = api;
})(typeof window !== 'undefined' ? window : globalThis);
