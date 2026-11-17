async function testSocial() {
  const query = 'site:instagram.com/p/ ("magang" OR "loker") ("fresh graduate" OR "internship")';
  const url = 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(query);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const text = await res.text();
    console.log('Status:', res.status, 'HTML length:', text.length);
    const matches = [...text.matchAll(/<a class="result__url"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g)];
    console.log('Found matches:', matches.length);
    for (let i = 0; i < Math.min(5, matches.length); i++) {
      console.log('---');
      console.log('URL:', matches[i][1]);
      console.log('Snippet:', matches[i][3].replace(/<[^>]*>/g, '').trim());
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

testSocial();
