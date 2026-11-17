const fs = require('fs');

async function getDirectMarketing() {
  const url = 'https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=marketing%20intern%20Indonesia&location=Indonesia&f_TPR=r2592000&start=0';
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  const html = await res.text();
  const cardRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let m;
  const items = [];

  while ((m = cardRegex.exec(html)) !== null) {
    const card = m[1];
    const t = card.match(/<h3 class="base-search-card__title">([\s\S]*?)<\/h3>/i);
    const c = card.match(/<h4 class="base-search-card__subtitle">([\s\S]*?)<\/h4>/i);
    const loc = card.match(/<span class="job-search-card__location">([\s\S]*?)<\/span>/i);
    const l = card.match(/<a class="base-card__full-link[^"]*" href="([^"]*)"/i);
    if (t && c && l) {
      const applyUrl = l[1].split('?')[0];
      items.push({
        id: 'mkt-' + Math.random().toString(36).substring(2, 9),
        title: t[1].replace(/<[^>]*>/g, '').trim(),
        company: c[1].replace(/<[^>]*>/g, '').trim(),
        category: 'Marketing & Content',
        type: 'Magang (Internship)',
        workMode: 'Hybrid',
        location: loc ? loc[1].replace(/<[^>]*>/g, '').trim() : 'Indonesia',
        salary: 'Kompetitif (Standar Industri)',
        deadline: 'Pendaftaran Masih Aktif',
        postedAt: new Date().toISOString(),
        postedTime: 'Baru diposting',
        source: 'LinkedIn Jobs Live',
        sourceUrl: applyUrl,
        posterImage: '',
        description: `Lowongan aktif untuk posisi ${t[1].trim()} di ${c[1].trim()}. Informasi dipublikasikan secara langsung melalui portal karir LinkedIn Jobs Indonesia.`,
        requirements: [
          'Terbuka untuk mahasiswa tingkat akhir atau Fresh Graduate',
          'Memiliki pemahaman dasar terkait digital marketing & social media',
          'Mampu berkomunikasi dengan baik dan bekerja sama dalam tim'
        ],
        applyUrl: applyUrl,
        applyEmail: '',
        status: 'Available'
      });
    }
  }

  const current = JSON.parse(fs.readFileSync('./data/jobs.json', 'utf-8'));
  const urls = new Set(current.map(j => j.sourceUrl));
  for (const item of items) {
    if (!urls.has(item.sourceUrl)) {
      urls.add(item.sourceUrl);
      current.push(item);
    }
  }
  fs.writeFileSync('./data/jobs.json', JSON.stringify(current, null, 2), 'utf-8');
  console.log('Marketing direct jobs added. Total jobs now:', current.length);
}

getDirectMarketing();
