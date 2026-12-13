/**
 * AURA RSS Feed Generator (dist/feed.xml)
 * Generates valid RSS 2.0 feeds for all 6 AuraEquip Singapore storefronts
 * to enable automated syndication via Pinterest, Flipboard, Buffer, IFTTT, and Make.com.
 */

const fs = require('fs');
const path = require('path');

const TARGETS_PATH = path.join(__dirname, 'sales-targets.json');

function xmlEscape(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildFeedForStore(store) {
  const seedPath = path.join(store.dir, 'data', 'products-seed.json');
  const distDir = path.join(store.dir, 'dist');
  if (!fs.existsSync(seedPath) || !fs.existsSync(distDir)) {
    return { id: store.id, name: store.name, items: 0, skipped: true };
  }

  const products = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  const nowRfc822 = new Date().toUTCString();
  const baseUrl = store.domain.replace(/\/+$/, '');

  const itemsXml = (Array.isArray(products) ? products : []).map((p, idx) => {
    const title = p.title || p.name || 'Curated Singapore Hardware';
    const price = Number(p.priceSgd || p.price || 0);
    const priceLabel = price > 0 ? `S$${price.toFixed(2)}` : 'Check Live SGD Price';
    const slug = p.slug || '';
    const link = slug ? `${baseUrl}/products/${slug}.html` : `${baseUrl}/`;
    const desc = p.shortDescription || p.description || p.summary ||
      `${title} — Evaluated for Singapore homes & Amazon.sg Prime delivery (${priceLabel}).`;
    const pubDate = new Date(Date.now() - idx * 3600 * 1000).toUTCString();

    let imgTag = '';
    let imgUrl = '';
    if (p.imageFile) {
      imgUrl = `${baseUrl}/assets/products/${p.imageFile}`;
    } else {
      const imgRel = p.localImage || p.officialImageUrl || p.image || '';
      if (imgRel && !imgRel.startsWith('http')) {
        imgUrl = `${baseUrl}/${imgRel.replace(/^\.?\//, '')}`;
      } else if (imgRel) {
        imgUrl = imgRel;
      }
    }
    if (imgUrl) {
      imgTag = `\n      <enclosure url="${xmlEscape(imgUrl)}" type="image/jpeg" />`;
    }

    return `    <item>
      <title>${xmlEscape(`${title} (${priceLabel} — Amazon.sg)`)}</title>
      <link>${xmlEscape(link)}</link>
      <guid isPermaLink="true">${xmlEscape(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${xmlEscape(desc)}</description>${imgTag}
    </item>`;
  }).join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(`${store.name} — Curated Amazon.sg Guides & Reviews`)}</title>
    <link>${xmlEscape(`${baseUrl}/`)}</link>
    <description>${xmlEscape(`Independent Singapore product reviews and SGD price comparisons from ${store.name} (AuraEquip Network).`)}</description>
    <language>en-sg</language>
    <lastBuildDate>${nowRfc822}</lastBuildDate>
    <atom:link href="${xmlEscape(`${baseUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  const outPath = path.join(distDir, 'feed.xml');
  fs.writeFileSync(outPath, rssXml, 'utf8');
  return { id: store.id, name: store.name, items: products.length, outPath, feedUrl: `${baseUrl}/feed.xml` };
}

function main() {
  const config = JSON.parse(fs.readFileSync(TARGETS_PATH, 'utf8'));
  console.log('=== AURA RSS FEED GENERATOR ===');
  for (const store of config.stores) {
    const res = buildFeedForStore(store);
    if (res.skipped) {
      console.log(` - ${res.name}: SKIPPED (missing seed or dist)`);
    } else {
      console.log(` - ${res.name}: Generated ${res.items} items -> ${res.feedUrl}`);
    }
  }
}

main();
