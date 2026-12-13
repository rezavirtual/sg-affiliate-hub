/**
 * AURA ErgoDesk In-Stock ASIN Verifier (Zero AI Cost)
 * Checks candidate ergonomic desk, chair, monitor-arm, and WFH accessory ASINs
 * directly on Amazon.sg and saves verified in-stock SKUs to
 * reports/ergodesk-instock-candidates.json.
 */

const fs = require('fs');
const path = require('path');

const OUT_PATH = path.join(__dirname, 'reports', 'ergodesk-instock-candidates.json');

const CANDIDATES = [
  { cat: 'monitor-arms', asin: 'B07T3KCQ94', hint: 'HUANUO Single Monitor Arm' },
  { cat: 'monitor-arms', asin: 'B07DWM9WNM', hint: 'HUANUO Monitor & Laptop Mount with Tray' },
  { cat: 'monitor-arms', asin: 'B07Z7ZGHD5', hint: 'HUANUO Dual Monitor Stand Gas Spring' },
  { cat: 'monitor-arms', asin: 'B0855ZBPXD', hint: 'HUANUO Dual Monitor Arm Mount' },
  { cat: 'desk-accessories', asin: 'B08G84N846', hint: 'BenQ ScreenBar Monitor Light' },
  { cat: 'desk-accessories', asin: 'B076VVPZTW', hint: 'BenQ ScreenBar e-Reading LED Lamp' },
  { cat: 'desk-accessories', asin: 'B07P7M2J7X', hint: 'HUANUO Under Desk Footrest' },
  { cat: 'desk-accessories', asin: 'B09KZC92V6', hint: 'Logitech MX Master 3S Wireless Mouse' },
  { cat: 'desk-accessories', asin: 'B09HM94VDS', hint: 'Logitech MX Master 3S Performance Mouse' },
  { cat: 'standing-desks', asin: 'B082HJ353J', hint: 'FEZIBO Electric Standing Desk' }
];

function decodeEntities(str) {
  if (!str) return null;
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

async function verifyAsin(c) {
  const url = `https://www.amazon.sg/dp/${c.asin}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      'Accept-Language': 'en-SG,en;q=0.9'
    }
  });
  const html = await res.text();
  const hasCaptcha = /validateCaptcha|Enter the characters you see below/i.test(html);
  const availBlock = html.match(/id="availability"[\s\S]{0,600}/i)?.[0] || '';
  const isOOS = /Currently unavailable|We don't know when or if this item will be back in stock/i.test(availBlock);
  const hasAddToCart = /id="add-to-cart-button"/i.test(html);
  const hasBuyBox = hasAddToCart || /In Stock/i.test(availBlock);
  const rawTitle = html.match(/<span id="productTitle"[^>]*>([\s\S]*?)<\/span>/i)?.[1];
  const title = decodeEntities(rawTitle);
  const offscreen = html.match(/<span class="a-offscreen">\s*S?\$([\d,]+\.\d{2})\s*<\/span>/i)?.[1]?.replace(/,/g, '');
  const whole = html.match(/<span class="a-price-whole">([\s\S]*?)<\/span>/i)?.[1]?.replace(/[^\d]/g, '');
  const frac = html.match(/<span class="a-price-fraction">([\s\S]*?)<\/span>/i)?.[1]?.replace(/[^\d]/g, '') || '00';
  const priceSgd = offscreen ? parseFloat(offscreen) : (whole ? parseFloat(`${whole}.${frac}`) : null);
  const img = html.match(/data-old-hires="([^"]+)"/)?.[1]
    || html.match(/src="(https:\/\/m\.media-amazon\.com\/images\/I\/[^"]+\.jpg)"/)?.[1]
    || null;

  return {
    asin: c.asin,
    categorySlug: c.cat,
    hint: c.hint,
    status: res.status,
    hasCaptcha,
    isOOS,
    hasBuyBox,
    inStock: !hasCaptcha && !isOOS && Boolean(title) && hasBuyBox,
    title,
    priceSgd,
    imageUrl: img,
    affiliateUrl: `https://www.amazon.sg/dp/${c.asin}?tag=pettechsg-22`
  };
}

async function main() {
  console.log(`=== ERGODESC SG IN-STOCK ASIN VERIFIER (${new Date().toISOString()}) ===`);
  const verified = [];
  let captchaCount = 0;

  for (const c of CANDIDATES) {
    try {
      const info = await verifyAsin(c);
      if (info.hasCaptcha) {
        captchaCount++;
        console.log(` [CAPTCHA] ${info.asin} (${info.hint}) — stopping to respect anti-bot gate.`);
        break;
      }
      if (info.inStock) {
        const pLbl = info.priceSgd ? `S$${info.priceSgd.toFixed(2)}` : 'Check Price';
        console.log(` [IN STOCK] ${info.asin} | ${pLbl} | BuyBox=${info.hasBuyBox} | ${info.title.slice(0, 72)}`);
        verified.push({
          asin: info.asin,
          categorySlug: info.categorySlug,
          title: info.title,
          priceSgd: info.priceSgd,
          estCommSgd: info.priceSgd ? Number((info.priceSgd * 0.09).toFixed(2)) : null,
          imageUrl: info.imageUrl,
          affiliateUrl: info.affiliateUrl,
          verifiedAt: new Date().toISOString()
        });
      } else {
        console.log(` [OOS/MISS] ${info.asin} (HTTP ${info.status}, OOS=${info.isOOS}, BuyBox=${info.hasBuyBox}) | ${info.title ? info.title.slice(0, 50) : info.hint}`);
      }
    } catch (err) {
      console.log(` [ERR] ${c.asin}: ${err.message}`);
    }
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify({
    generatedAt: new Date().toISOString(),
    checkedCount: CANDIDATES.length,
    captchaEncountered: captchaCount > 0,
    inStockCount: verified.length,
    candidates: verified
  }, null, 2), 'utf8');

  console.log(`\nSaved ${verified.length} verified in-stock ErgoDesk candidates to ${OUT_PATH}`);
}

main();
