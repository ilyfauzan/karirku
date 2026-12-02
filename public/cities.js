// Katalog seluruh kota & kabupaten utama di Indonesia (38 provinsi)
(function (root) {
  const CITIES = [
    {
      group: 'Fleksibel',
      items: [
        { value: 'remote', label: 'Remote / WFH', aliases: ['remote', 'wfh', 'work from home'] }
      ]
    },
    {
      group: 'DKI Jakarta',
      items: [
        { value: 'jakarta', label: 'Jakarta (Semua)', aliases: ['jakarta', 'dki jakarta'] },
        { value: 'jakarta pusat', label: 'Jakarta Pusat', aliases: ['jakarta pusat', 'central jakarta'] },
        { value: 'jakarta selatan', label: 'Jakarta Selatan', aliases: ['jakarta selatan', 'south jakarta'] },
        { value: 'jakarta barat', label: 'Jakarta Barat', aliases: ['jakarta barat', 'west jakarta'] },
        { value: 'jakarta timur', label: 'Jakarta Timur', aliases: ['jakarta timur', 'east jakarta'] },
        { value: 'jakarta utara', label: 'Jakarta Utara', aliases: ['jakarta utara', 'north jakarta'] },
        { value: 'kepulauan seribu', label: 'Kepulauan Seribu', aliases: ['kepulauan seribu'] }
      ]
    },
    {
      group: 'Banten',
      items: [
        { value: 'tangerang', label: 'Tangerang', aliases: ['tangerang', 'cikupa'] },
        { value: 'tangerang selatan', label: 'Tangerang Selatan / BSD', aliases: ['tangerang selatan', 'south tangerang', 'bsd', 'serpong', 'bintaro'] },
        { value: 'serang', label: 'Serang', aliases: ['serang'] },
        { value: 'cilegon', label: 'Cilegon', aliases: ['cilegon'] },
        { value: 'lebak', label: 'Lebak / Rangkasbitung', aliases: ['lebak', 'rangkasbitung'] },
        { value: 'pandeglang', label: 'Pandeglang', aliases: ['pandeglang'] }
      ]
    },
    {
      group: 'Jawa Barat',
      items: [
        { value: 'bandung', label: 'Bandung', aliases: ['bandung'] },
        { value: 'bekasi', label: 'Bekasi', aliases: ['bekasi'] },
        { value: 'cikarang', label: 'Cikarang', aliases: ['cikarang'] },
        { value: 'bogor', label: 'Bogor', aliases: ['bogor', 'cibinong'] },
        { value: 'depok', label: 'Depok', aliases: ['depok'] },
        { value: 'cimahi', label: 'Cimahi', aliases: ['cimahi'] },
        { value: 'cirebon', label: 'Cirebon', aliases: ['cirebon'] },
        { value: 'karawang', label: 'Karawang', aliases: ['karawang'] },
        { value: 'purwakarta', label: 'Purwakarta', aliases: ['purwakarta'] },
        { value: 'sukabumi', label: 'Sukabumi', aliases: ['sukabumi'] },
        { value: 'tasikmalaya', label: 'Tasikmalaya', aliases: ['tasikmalaya'] },
        { value: 'garut', label: 'Garut', aliases: ['garut'] },
        { value: 'sumedang', label: 'Sumedang', aliases: ['sumedang'] },
        { value: 'subang', label: 'Subang', aliases: ['subang'] },
        { value: 'indramayu', label: 'Indramayu', aliases: ['indramayu'] },
        { value: 'majalengka', label: 'Majalengka', aliases: ['majalengka'] },
        { value: 'kuningan', label: 'Kuningan', aliases: ['kuningan'] },
        { value: 'cianjur', label: 'Cianjur', aliases: ['cianjur'] },
        { value: 'ciamis', label: 'Ciamis', aliases: ['ciamis'] },
        { value: 'banjar', label: 'Banjar', aliases: ['banjar'] },
        { value: 'pangandaran', label: 'Pangandaran', aliases: ['pangandaran'] }
      ]
    },
    {
      group: 'Jawa Tengah',
      items: [
        { value: 'semarang', label: 'Semarang', aliases: ['semarang'] },
        { value: 'surakarta', label: 'Surakarta / Solo', aliases: ['surakarta', 'solo'] },
        { value: 'magelang', label: 'Magelang', aliases: ['magelang'] },
        { value: 'salatiga', label: 'Salatiga', aliases: ['salatiga'] },
        { value: 'pekalongan', label: 'Pekalongan', aliases: ['pekalongan'] },
        { value: 'tegal', label: 'Tegal', aliases: ['tegal'] },
        { value: 'purwokerto', label: 'Purwokerto / Banyumas', aliases: ['purwokerto', 'banyumas'] },
        { value: 'cilacap', label: 'Cilacap', aliases: ['cilacap'] },
        { value: 'kudus', label: 'Kudus', aliases: ['kudus'] },
        { value: 'jepara', label: 'Jepara', aliases: ['jepara'] },
        { value: 'pati', label: 'Pati', aliases: ['pati'] },
        { value: 'demak', label: 'Demak', aliases: ['demak'] },
        { value: 'kendal', label: 'Kendal', aliases: ['kendal'] },
        { value: 'batang', label: 'Batang', aliases: ['batang'] },
        { value: 'klaten', label: 'Klaten', aliases: ['klaten'] },
        { value: 'boyolali', label: 'Boyolali', aliases: ['boyolali'] },
        { value: 'sukoharjo', label: 'Sukoharjo', aliases: ['sukoharjo'] },
        { value: 'karanganyar', label: 'Karanganyar', aliases: ['karanganyar'] },
        { value: 'sragen', label: 'Sragen', aliases: ['sragen'] },
        { value: 'wonogiri', label: 'Wonogiri', aliases: ['wonogiri'] },
        { value: 'kebumen', label: 'Kebumen', aliases: ['kebumen'] },
        { value: 'purworejo', label: 'Purworejo', aliases: ['purworejo'] },
        { value: 'wonosobo', label: 'Wonosobo', aliases: ['wonosobo'] },
        { value: 'temanggung', label: 'Temanggung', aliases: ['temanggung'] },
        { value: 'pemalang', label: 'Pemalang', aliases: ['pemalang'] },
        { value: 'brebes', label: 'Brebes', aliases: ['brebes'] },
        { value: 'purbalingga', label: 'Purbalingga', aliases: ['purbalingga'] },
        { value: 'banjarnegara', label: 'Banjarnegara', aliases: ['banjarnegara'] },
        { value: 'grobogan', label: 'Grobogan / Purwodadi', aliases: ['grobogan', 'purwodadi'] },
        { value: 'blora', label: 'Blora', aliases: ['blora'] },
        { value: 'rembang', label: 'Rembang', aliases: ['rembang'] }
      ]
    },
    {
      group: 'DI Yogyakarta',
      items: [
        { value: 'yogyakarta', label: 'Yogyakarta / Jogja', aliases: ['yogyakarta', 'jogja', 'yogya', 'diy'] },
        { value: 'sleman', label: 'Sleman', aliases: ['sleman'] },
        { value: 'bantul', label: 'Bantul', aliases: ['bantul'] },
        { value: 'kulon progo', label: 'Kulon Progo', aliases: ['kulon progo'] },
        { value: 'gunungkidul', label: 'Gunungkidul', aliases: ['gunungkidul', 'gunung kidul'] }
      ]
    },
    {
      group: 'Jawa Timur',
      items: [
        { value: 'surabaya', label: 'Surabaya', aliases: ['surabaya'] },
        { value: 'malang', label: 'Malang', aliases: ['malang'] },
        { value: 'sidoarjo', label: 'Sidoarjo', aliases: ['sidoarjo'] },
        { value: 'gresik', label: 'Gresik', aliases: ['gresik'] },
        { value: 'batu', label: 'Batu', aliases: ['kota batu', 'batu'] },
        { value: 'kediri', label: 'Kediri', aliases: ['kediri'] },
        { value: 'blitar', label: 'Blitar', aliases: ['blitar'] },
        { value: 'madiun', label: 'Madiun', aliases: ['madiun'] },
        { value: 'mojokerto', label: 'Mojokerto', aliases: ['mojokerto'] },
        { value: 'pasuruan', label: 'Pasuruan', aliases: ['pasuruan'] },
        { value: 'probolinggo', label: 'Probolinggo', aliases: ['probolinggo'] },
        { value: 'jember', label: 'Jember', aliases: ['jember'] },
        { value: 'banyuwangi', label: 'Banyuwangi', aliases: ['banyuwangi'] },
        { value: 'jombang', label: 'Jombang', aliases: ['jombang'] },
        { value: 'lamongan', label: 'Lamongan', aliases: ['lamongan'] },
        { value: 'tuban', label: 'Tuban', aliases: ['tuban'] },
        { value: 'bojonegoro', label: 'Bojonegoro', aliases: ['bojonegoro'] },
        { value: 'nganjuk', label: 'Nganjuk', aliases: ['nganjuk'] },
        { value: 'tulungagung', label: 'Tulungagung', aliases: ['tulungagung'] },
        { value: 'ponorogo', label: 'Ponorogo', aliases: ['ponorogo'] },
        { value: 'lumajang', label: 'Lumajang', aliases: ['lumajang'] },
        { value: 'situbondo', label: 'Situbondo', aliases: ['situbondo'] },
        { value: 'bondowoso', label: 'Bondowoso', aliases: ['bondowoso'] },
        { value: 'madura', label: 'Madura (Bangkalan, Sampang, Pamekasan, Sumenep)', aliases: ['madura', 'bangkalan', 'sampang', 'pamekasan', 'sumenep'] }
      ]
    },
    {
      group: 'Bali & Nusa Tenggara',
      items: [
        { value: 'bali', label: 'Bali (Semua)', aliases: ['bali', 'denpasar', 'badung', 'gianyar', 'kuta', 'ubud', 'canggu', 'seminyak', 'jimbaran', 'nusa dua'] },
        { value: 'denpasar', label: 'Denpasar', aliases: ['denpasar'] },
        { value: 'badung', label: 'Badung (Kuta / Canggu / Seminyak)', aliases: ['badung', 'kuta', 'canggu', 'seminyak', 'jimbaran'] },
        { value: 'gianyar', label: 'Gianyar / Ubud', aliases: ['gianyar', 'ubud'] },
        { value: 'tabanan', label: 'Tabanan', aliases: ['tabanan'] },
        { value: 'buleleng', label: 'Singaraja / Buleleng', aliases: ['singaraja', 'buleleng'] },
        { value: 'mataram', label: 'Mataram / Lombok', aliases: ['mataram', 'lombok'] },
        { value: 'bima', label: 'Bima', aliases: ['bima'] },
        { value: 'sumbawa', label: 'Sumbawa', aliases: ['sumbawa'] },
        { value: 'kupang', label: 'Kupang', aliases: ['kupang'] },
        { value: 'labuan bajo', label: 'Labuan Bajo / Manggarai Barat', aliases: ['labuan bajo', 'manggarai'] },
        { value: 'ende', label: 'Ende / Maumere / Flores', aliases: ['ende', 'maumere', 'flores'] }
      ]
    },
    {
      group: 'Aceh & Sumatera Utara',
      items: [
        { value: 'banda aceh', label: 'Banda Aceh', aliases: ['banda aceh', 'aceh'] },
        { value: 'lhokseumawe', label: 'Lhokseumawe', aliases: ['lhokseumawe'] },
        { value: 'langsa', label: 'Langsa', aliases: ['langsa'] },
        { value: 'sabang', label: 'Sabang', aliases: ['sabang'] },
        { value: 'subulussalam', label: 'Subulussalam', aliases: ['subulussalam'] },
        { value: 'medan', label: 'Medan', aliases: ['medan'] },
        { value: 'binjai', label: 'Binjai', aliases: ['binjai'] },
        { value: 'deli serdang', label: 'Deli Serdang', aliases: ['deli serdang'] },
        { value: 'pematangsiantar', label: 'Pematangsiantar', aliases: ['pematangsiantar', 'siantar'] },
        { value: 'tebing tinggi', label: 'Tebing Tinggi', aliases: ['tebing tinggi'] },
        { value: 'tanjungbalai', label: 'Tanjungbalai', aliases: ['tanjungbalai'] },
        { value: 'sibolga', label: 'Sibolga', aliases: ['sibolga'] },
        { value: 'padangsidimpuan', label: 'Padangsidimpuan', aliases: ['padangsidimpuan'] },
        { value: 'gunungsitoli', label: 'Gunungsitoli / Nias', aliases: ['gunungsitoli', 'nias'] }
      ]
    },
    {
      group: 'Sumatera Barat, Riau & Kep. Riau',
      items: [
        { value: 'padang', label: 'Padang', aliases: ['padang'] },
        { value: 'bukittinggi', label: 'Bukittinggi', aliases: ['bukittinggi'] },
        { value: 'payakumbuh', label: 'Payakumbuh', aliases: ['payakumbuh'] },
        { value: 'solok', label: 'Solok', aliases: ['solok'] },
        { value: 'pariaman', label: 'Pariaman', aliases: ['pariaman'] },
        { value: 'padang panjang', label: 'Padang Panjang', aliases: ['padang panjang'] },
        { value: 'sawahlunto', label: 'Sawahlunto', aliases: ['sawahlunto'] },
        { value: 'pekanbaru', label: 'Pekanbaru', aliases: ['pekanbaru'] },
        { value: 'dumai', label: 'Dumai', aliases: ['dumai'] },
        { value: 'batam', label: 'Batam', aliases: ['batam'] },
        { value: 'tanjungpinang', label: 'Tanjungpinang', aliases: ['tanjungpinang', 'tanjung pinang'] },
        { value: 'bintan', label: 'Bintan / Karimun', aliases: ['bintan', 'karimun'] }
      ]
    },
    {
      group: 'Sumatera Selatan, Jambi, Bengkulu, Babel & Lampung',
      items: [
        { value: 'palembang', label: 'Palembang', aliases: ['palembang'] },
        { value: 'lubuklinggau', label: 'Lubuklinggau', aliases: ['lubuklinggau'] },
        { value: 'prabumulih', label: 'Prabumulih', aliases: ['prabumulih'] },
        { value: 'pagar alam', label: 'Pagar Alam', aliases: ['pagar alam'] },
        { value: 'jambi', label: 'Jambi', aliases: ['jambi'] },
        { value: 'sungai penuh', label: 'Sungai Penuh', aliases: ['sungai penuh'] },
        { value: 'bengkulu', label: 'Bengkulu', aliases: ['bengkulu'] },
        { value: 'pangkalpinang', label: 'Pangkalpinang / Bangka Belitung', aliases: ['pangkalpinang', 'pangkal pinang', 'bangka', 'belitung'] },
        { value: 'bandar lampung', label: 'Bandar Lampung / Lampung', aliases: ['bandar lampung', 'lampung'] },
        { value: 'metro', label: 'Metro', aliases: ['kota metro', 'metro, lampung'] }
      ]
    },
    {
      group: 'Kalimantan',
      items: [
        { value: 'pontianak', label: 'Pontianak', aliases: ['pontianak'] },
        { value: 'singkawang', label: 'Singkawang', aliases: ['singkawang'] },
        { value: 'palangka raya', label: 'Palangka Raya', aliases: ['palangka raya', 'palangkaraya'] },
        { value: 'sampit', label: 'Sampit / Kotawaringin', aliases: ['sampit', 'kotawaringin'] },
        { value: 'banjarmasin', label: 'Banjarmasin', aliases: ['banjarmasin'] },
        { value: 'banjarbaru', label: 'Banjarbaru', aliases: ['banjarbaru'] },
        { value: 'balikpapan', label: 'Balikpapan', aliases: ['balikpapan'] },
        { value: 'samarinda', label: 'Samarinda', aliases: ['samarinda'] },
        { value: 'bontang', label: 'Bontang', aliases: ['bontang'] },
        { value: 'ikn', label: 'IKN Nusantara / Penajam', aliases: ['nusantara', 'ikn', 'penajam'] },
        { value: 'sangatta', label: 'Sangatta / Kutai Timur', aliases: ['sangatta', 'kutai'] },
        { value: 'berau', label: 'Berau', aliases: ['berau'] },
        { value: 'tarakan', label: 'Tarakan', aliases: ['tarakan'] },
        { value: 'tanjung selor', label: 'Tanjung Selor / Bulungan', aliases: ['tanjung selor', 'bulungan'] }
      ]
    },
    {
      group: 'Sulawesi',
      items: [
        { value: 'makassar', label: 'Makassar', aliases: ['makassar', 'ujung pandang'] },
        { value: 'parepare', label: 'Parepare', aliases: ['parepare'] },
        { value: 'palopo', label: 'Palopo', aliases: ['palopo'] },
        { value: 'manado', label: 'Manado', aliases: ['manado'] },
        { value: 'bitung', label: 'Bitung', aliases: ['bitung'] },
        { value: 'tomohon', label: 'Tomohon', aliases: ['tomohon'] },
        { value: 'kotamobagu', label: 'Kotamobagu', aliases: ['kotamobagu'] },
        { value: 'palu', label: 'Palu', aliases: ['palu'] },
        { value: 'morowali', label: 'Morowali', aliases: ['morowali'] },
        { value: 'kendari', label: 'Kendari', aliases: ['kendari'] },
        { value: 'baubau', label: 'Baubau', aliases: ['baubau', 'bau-bau'] },
        { value: 'gorontalo', label: 'Gorontalo', aliases: ['gorontalo'] },
        { value: 'mamuju', label: 'Mamuju', aliases: ['mamuju'] }
      ]
    },
    {
      group: 'Maluku & Papua',
      items: [
        { value: 'ambon', label: 'Ambon', aliases: ['ambon'] },
        { value: 'tual', label: 'Tual', aliases: ['tual'] },
        { value: 'ternate', label: 'Ternate', aliases: ['ternate'] },
        { value: 'tidore', label: 'Tidore / Sofifi / Halmahera', aliases: ['tidore', 'sofifi', 'halmahera'] },
        { value: 'jayapura', label: 'Jayapura', aliases: ['jayapura'] },
        { value: 'sorong', label: 'Sorong', aliases: ['sorong'] },
        { value: 'manokwari', label: 'Manokwari', aliases: ['manokwari'] },
        { value: 'timika', label: 'Timika / Mimika', aliases: ['timika', 'mimika'] },
        { value: 'merauke', label: 'Merauke', aliases: ['merauke'] },
        { value: 'nabire', label: 'Nabire', aliases: ['nabire'] },
        { value: 'wamena', label: 'Wamena / Jayawijaya', aliases: ['wamena', 'jayawijaya'] },
        { value: 'biak', label: 'Biak', aliases: ['biak'] }
      ]
    }
  ];

  const CITY_BY_VALUE = {};
  CITIES.forEach(g => g.items.forEach(c => { CITY_BY_VALUE[c.value] = c; }));

  const api = { CITIES, CITY_BY_VALUE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KarirCities = api;
})(typeof window !== 'undefined' ? window : globalThis);
