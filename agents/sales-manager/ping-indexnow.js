/**
 * AURA Automated IndexNow Batch Submitter
 * Fetches sitemap.xml from all 7 live AuraEquip domains (auraequip.com + 6 subdomains)
 * and submits all discovered URLs to https://api.indexnow.org/indexnow.
 */

const https = require('https');

const INDEXNOW_KEY = 'a8f3b2c1d9e447a591e2b6c738e8cb99';
const DOMAINS = [
  'auraequip.com',
  'camp.auraequip.com',
  'air.auraequip.com',
  'brew.auraequip.com',
  'pet.auraequip.com',
  'ergo.auraequip.com',
  'glow.auraequip.com'
];

function httpGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { timeout: 15000 }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(httpGet(res.headers.location));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, body: data }));
    }).on('error', reject);
  });
}

function postIndexNow(host, urlList) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      host,
      key: INDEXNOW_KEY,
      keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`,
      urlList
    });

    const req = https.request({
      hostname: 'api.indexnow.org',
      path: '/indexnow',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: 15000
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, body }));
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function extractLocs(xml) {
  const matches = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)];
  return [...new Set(matches.map(m => m[1].trim()))];
}

async function main() {
  console.log(`=== AURA INDEXNOW BATCH SUBMITTER (${new Date().toISOString()}) ===`);
  let totalUrls = 0;

  for (const host of DOMAINS) {
    const sitemapUrl = `https://${host}/sitemap.xml`;
    try {
      const sm = await httpGet(sitemapUrl);
      let urls = [];
      if (sm.statusCode === 200) {
        urls = extractLocs(sm.body).filter(u => u.includes(host));
      }
      if (urls.length === 0) {
        urls = [`https://${host}/`];
      }

      const res = await postIndexNow(host, urls);
      totalUrls += urls.length;
      const ok = res.statusCode === 200 || res.statusCode === 202;
      console.log(` ${ok ? '✔' : '✖'} ${host}: Submitted ${urls.length} URLs -> HTTP ${res.statusCode} ${res.body ? `(${res.body.slice(0, 120)})` : ''}`);
    } catch (err) {
      console.log(` ✖ ${host}: Error -> ${err.message}`);
    }
  }

  console.log(`=== DONE: ${totalUrls} total URLs submitted across ${DOMAINS.length} domains ===`);
}

main();
