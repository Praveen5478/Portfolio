const https = require('https');
const urls = [
  'https://www.behance.net/gallery/244187449/Energy-monitoring-with-Agentic-Ai',
  'https://www.behance.net/gallery/242782681/EV-HMI-CLUSTER',
  'https://www.behance.net/gallery/155531655/Electric-vehicle-companion-app',
  'https://www.behance.net/gallery/243086323/A-Square-Design-Studio-Web-page',
  'https://www.behance.net/gallery/164975409/Electric-Tractor-Cluster-design',
  'https://www.behance.net/gallery/135747205/Clients-a-client-managing-app-for-interior-designers',
  'https://www.behance.net/gallery/135561443/Apartment-management',
  'https://www.behance.net/gallery/134777403/Smart-Home-dashboard',
  'https://www.behance.net/gallery/135208345/Speacore-speaker-selling-app',
  'https://www.behance.net/gallery/134776897/Glassmorphism',
  'https://www.behance.net/gallery/153906073/Skullcandy-Earpods'
];

async function fetchOgImage(url) {
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const match = data.match(/<meta property="og:image"\s*content="([^"]+)"/i);
        if (match) {
          console.log(match[1]);
        } else {
          console.log('NO IMAGE for ' + url);
        }
        resolve();
      });
    }).on('error', () => resolve());
  });
}

async function run() {
  for (const url of urls) {
    await fetchOgImage(url);
  }
}
run();
