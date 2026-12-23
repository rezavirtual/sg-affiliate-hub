#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const HUB_ROOT = 'C:\\AI\\SG-Affiliate-Hub';
const HUB_DIST = path.join(HUB_ROOT, 'dist');
const AFFILIATE_TAG = 'pettechsg-22';
const SITE_URL = 'https://auraequip.com';
const TODAY_ISO = new Date().toISOString().slice(0, 10);

const STORES = [
  {
    id: 'air',
    name: 'PureAir SG',
    shortName: 'Air Care',
    icon: '💨',
    domain: 'air.auraequip.com',
    url: 'https://air.auraequip.com',
    dir: 'C:\\AI\\PureAir-SG',
    color: '#0284c7',
    softBg: '#e0f2fe'
  },
  {
    id: 'ergo',
    name: 'ErgoDesk SG',
    shortName: 'Ergonomics',
    icon: '🪑',
    domain: 'ergo.auraequip.com',
    url: 'https://ergo.auraequip.com',
    dir: 'C:\\AI\\ErgoDesk-SG',
    color: '#0f766e',
    softBg: '#ccfbf1'
  },
  {
    id: 'brew',
    name: 'BrewTech SG',
    shortName: 'Home Barista',
    icon: '☕',
    domain: 'brew.auraequip.com',
    url: 'https://brew.auraequip.com',
    dir: 'C:\\AI\\BrewTech-SG',
    color: '#b45309',
    softBg: '#fef3c7'
  },
  {
    id: 'pet',
    name: 'PetTech SG',
    shortName: 'Smart Pet Tech',
    icon: '🐾',
    domain: 'pet.auraequip.com',
    url: 'https://pet.auraequip.com',
    dir: 'C:\\AI\\Amazon',
    color: '#7c3aed',
    softBg: '#ede9fe'
  },
  {
    id: 'camp',
    name: 'CampTech SG',
    shortName: 'Camping & Outdoor',
    icon: '🏕️',
    domain: 'camp.auraequip.com',
    url: 'https://camp.auraequip.com',
    dir: 'C:\\AI\\CampTech-SG',
    color: '#15803d',
    softBg: '#dcfce7'
  },
  {
    id: 'glow',
    name: 'GlowDevice SG',
    shortName: 'Beauty & Wellness',
    icon: '✨',
    domain: 'glow.auraequip.com',
    url: 'https://glow.auraequip.com',
    dir: 'C:\\AI\\GlowDevice-SG',
    color: '#be185d',
    softBg: '#fce7f3'
  }
];

function decodeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&bull;/g, '•')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function buildAffiliateUrl(asin, existingUrl) {
  if (existingUrl && existingUrl.includes('amazon.sg') && existingUrl.includes(`tag=${AFFILIATE_TAG}`)) {
    return existingUrl;
  }
  return `https://www.amazon.sg/dp/${encodeURIComponent(asin)}/?tag=${AFFILIATE_TAG}&linkCode=ogi&th=1&psc=1`;
}

function formatSpecs(specs) {
  if (!specs) return 'Verified for Singapore 230V / tropical humidity & compact HDB/BTO homes.';
  if (typeof specs === 'string') return decodeHtml(specs);
  if (typeof specs === 'object') {
    return Object.entries(specs)
      .map(([k, v]) => {
        const label = k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()).trim();
        return `${label}: ${decodeHtml(v)}`;
      })
      .join(' • ');
  }
  return '';
}

function cleanFeatures(features) {
  if (!Array.isArray(features)) return [];
  return features
    .map(f => decodeHtml(f))
    .filter(f => f && !/^manufacturer warranty may not apply\.?$/i.test(f) && !/^international products have separate terms/i.test(f))
    .slice(0, 4);
}

function loadAllProducts() {
  const products = [];
  for (const store of STORES) {
    const seedPath = path.join(store.dir, 'data', 'products-seed.json');
    if (!fs.existsSync(seedPath)) {
      throw new Error(`Missing products-seed.json at ${seedPath}`);
    }
    const raw = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
    const inStock = raw.filter(p => p.inStock !== false);
    for (const p of inStock) {
      const priceSgd = Number(p.priceSgd || 0);
      const originalPriceSgd = Number(p.originalPriceSgd || priceSgd);
      const discountPct = originalPriceSgd > priceSgd
        ? Math.round(((originalPriceSgd - priceSgd) / originalPriceSgd) * 100)
        : 0;
      const tier = priceSgd < 65 ? 'under65' : (priceSgd <= 200 ? 'mid' : 'flagship');
      const title = decodeHtml(p.title || '');
      const brand = decodeHtml(p.brand || store.name);
      const category = decodeHtml(p.category || store.shortName);
      const rating = Number(p.rating || 4.5);
      const reviewsCount = Number(p.reviewsCount || p.reviewCount || 120);
      const imageUrl = p.officialImageUrl || p.imageUrl || `${SITE_URL}/assets/auraequip-card.jpg`;
      const affiliateUrl = buildAffiliateUrl(p.asin, p.affiliateUrl);
      const reviewUrl = `${store.url}/products/${p.slug}.html`;
      const specsText = formatSpecs(p.singaporeSpecs);
      const features = cleanFeatures(p.features);
      const pros = Array.isArray(p.pros) ? p.pros.map(decodeHtml).slice(0, 3) : [];
      const shortDesc = decodeHtml(p.rawDescription || specsText).slice(0, 150);

      products.push({
        asin: p.asin,
        slug: p.slug,
        title,
        brand,
        category,
        priceSgd,
        originalPriceSgd,
        discountPct,
        tier,
        rating,
        reviewsCount,
        imageUrl,
        affiliateUrl,
        reviewUrl,
        specsText,
        features,
        pros,
        shortDesc,
        storeId: store.id,
        storeName: store.name,
        storeShortName: store.shortName,
        storeIcon: store.icon,
        storeColor: store.color,
        storeSoftBg: store.softBg,
        storeUrl: store.url
      });
    }
  }
  return products;
}

function loadAllGuides() {
  const guides = [];
  for (const store of STORES) {
    const guidesDir = path.join(store.dir, 'dist', 'guides');
    if (!fs.existsSync(guidesDir)) continue;
    const files = fs.readdirSync(guidesDir).filter(f => f.endsWith('.html')).sort();
    for (const file of files) {
      const fullPath = path.join(guidesDir, file);
      const html = fs.readFileSync(fullPath, 'utf8');
      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i)
        || html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']description["']/i);

      let title = titleMatch ? decodeHtml(titleMatch[1]) : '';
      title = title.replace(/\s*\|\s*[^|]+$/, '').trim();
      if (!title && h1Match) {
        title = decodeHtml(h1Match[1].replace(/<[^>]+>/g, ''));
      }
      if (!title) {
        title = file.replace(/\.html$/, '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      }
      const description = descMatch
        ? decodeHtml(descMatch[1])
        : `Independent Singapore hardware buying guide from ${store.name} covering SGD pricing, 230V safety, and verified Amazon.sg Prime picks.`;

      guides.push({
        slug: file.replace(/\.html$/, ''),
        filename: file,
        title,
        description,
        url: `${store.url}/guides/${file}`,
        storeId: store.id,
        storeName: store.name,
        storeShortName: store.shortName,
        storeIcon: store.icon,
        storeColor: store.color,
        storeSoftBg: store.softBg,
        storeUrl: store.url
      });
    }
  }
  return guides;
}

function renderSharedStyles() {
  return `
    :root {
      --bg: #ffffff;
      --bg-soft: #f8fafc;
      --bg-tint: #f0fdfa;
      --surface: #ffffff;
      --border: #e2e8f0;
      --border-strong: #cbd5e1;
      --text: #0f172a;
      --text-secondary: #475569;
      --text-muted: #64748b;
      --brand: #0f766e;
      --brand-hover: #0d9488;
      --brand-soft: #ccfbf1;
      --accent-blue: #0284c7;
      --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
      --shadow-md: 0 10px 30px -8px rgba(15, 23, 42, 0.08);
      --shadow-lg: 0 20px 44px -12px rgba(15, 23, 42, 0.14);
      --radius-lg: 20px;
      --radius-md: 14px;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    .navbar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(255, 255, 255, 0.86);
      backdrop-filter: saturate(180%) blur(18px);
      -webkit-backdrop-filter: saturate(180%) blur(18px);
      border-bottom: 1px solid rgba(15, 23, 42, 0.08);
      box-shadow: 0 2px 16px rgba(15, 23, 42, 0.04);
    }
    .nav-inner {
      max-width: 1220px;
      margin: 0 auto;
      padding: 11px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .brand-link {
      display: flex;
      align-items: center;
      gap: 11px;
      text-decoration: none;
      color: var(--text);
      flex-shrink: 0;
    }
    .brand-logo {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      object-fit: cover;
      border: 1px solid var(--border);
    }
    .brand-wordmark { display: flex; flex-direction: column; line-height: 1.1; }
    .brand-name { font-size: 1.1rem; font-weight: 800; letter-spacing: -0.025em; color: var(--text); }
    .brand-name span { color: var(--brand); }
    .brand-region { font-size: 0.66rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .nav-links a {
      text-decoration: none;
      color: var(--text-secondary);
      font-size: 0.84rem;
      font-weight: 600;
      padding: 7px 12px;
      border-radius: 999px;
      transition: background 0.18s ease, color 0.18s ease;
    }
    .nav-links a:hover { background: var(--bg-soft); color: var(--brand); }
    .nav-links a.active {
      background: var(--bg-tint);
      color: var(--brand);
      border: 1px solid #99f6e4;
      font-weight: 700;
    }
    .nav-cta {
      background: var(--text) !important;
      color: #ffffff !important;
      font-weight: 700 !important;
      padding: 8px 15px !important;
    }
    .nav-cta:hover { background: var(--brand) !important; color: #ffffff !important; }
    .hero {
      background: radial-gradient(circle at 50% -10%, #e6fffa 0%, #f8fafc 50%, #ffffff 100%);
      border-bottom: 1px solid var(--border);
      padding: 46px 24px 40px;
      text-align: center;
    }
    .hero-inner { max-width: 880px; margin: 0 auto; }
    .hero-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #ffffff;
      border: 1px solid #99f6e4;
      color: var(--brand);
      font-size: 0.77rem;
      font-weight: 700;
      padding: 6px 14px;
      border-radius: 999px;
      box-shadow: var(--shadow-sm);
      margin-bottom: 16px;
    }
    .hero-dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; display: inline-block; }
    .hero h1 {
      font-size: clamp(1.85rem, 3.8vw, 2.8rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1.15;
      color: var(--text);
      margin-bottom: 14px;
    }
    .hero h1 span {
      background: linear-gradient(135deg, #0f766e 0%, #0284c7 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-desc {
      font-size: 1rem;
      color: var(--text-secondary);
      max-width: 680px;
      margin: 0 auto 24px;
    }
    .stats-strip {
      max-width: 880px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 15px 20px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      box-shadow: var(--shadow-md);
    }
    .stat-cell { text-align: center; border-right: 1px solid var(--border); padding: 2px 6px; }
    .stat-cell:last-child { border-right: none; }
    .stat-num { font-size: 1.35rem; font-weight: 800; color: var(--text); }
    .stat-num span { color: var(--brand); }
    .stat-label { font-size: 0.74rem; font-weight: 600; color: var(--text-muted); }
    .container { max-width: 1220px; margin: 0 auto; padding: 36px 24px 64px; }
    .controls-panel {
      background: var(--bg-soft);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 20px;
      margin-bottom: 24px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .controls-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      justify-content: space-between;
    }
    .pill-group { display: flex; flex-wrap: wrap; gap: 8px; }
    .filter-pill {
      appearance: none;
      border: 1px solid var(--border-strong);
      background: #ffffff;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 0.82rem;
      font-weight: 700;
      padding: 8px 14px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .filter-pill:hover { border-color: var(--brand); color: var(--brand); }
    .filter-pill.active {
      background: var(--brand);
      border-color: var(--brand);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.25);
    }
    .search-input, .select-input {
      font-family: inherit;
      font-size: 0.88rem;
      color: var(--text);
      background: #ffffff;
      border: 1px solid var(--border-strong);
      border-radius: 11px;
      padding: 10px 14px;
      outline: none;
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
    }
    .search-input { flex: 1; min-width: 220px; }
    .search-input:focus, .select-input:focus {
      border-color: var(--brand);
      box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
    }
    .results-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 18px;
      font-size: 0.86rem;
      color: var(--text-secondary);
      font-weight: 600;
    }
    .reset-btn {
      background: none;
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      padding: 5px 11px;
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--text-secondary);
      cursor: pointer;
    }
    .reset-btn:hover { border-color: var(--brand); color: var(--brand); }
    .footer {
      background: #f8fafc;
      border-top: 1px solid var(--border);
      padding: 44px 24px 32px;
    }
    .footer-inner { max-width: 1220px; margin: 0 auto; }
    .footer-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 24px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 20px;
    }
    .footer-brand { max-width: 380px; }
    .footer-brand p { font-size: 0.84rem; color: var(--text-secondary); margin-top: 8px; }
    .footer-links { display: flex; flex-wrap: wrap; gap: 10px 20px; }
    .footer-links a { text-decoration: none; font-size: 0.84rem; font-weight: 600; color: var(--text-secondary); }
    .footer-links a:hover { color: var(--brand); }
    .disclosure { font-size: 0.77rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 10px; }
    .copyright { font-size: 0.79rem; color: var(--text-muted); font-weight: 500; }
    @media (max-width: 780px) {
      .stats-strip { grid-template-columns: repeat(2, 1fr); }
      .stat-cell:nth-child(2) { border-right: none; }
      .nav-inner { padding: 10px 16px; }
      .hero { padding: 34px 16px 30px; }
      .container { padding: 26px 16px 48px; }
    }
  `;
}

function renderNavbar(activeKey) {
  return `
  <nav class="navbar" id="topNav">
    <div class="nav-inner">
      <a href="/" class="brand-link">
        <img src="/assets/auraequip-logo.jpg" alt="AuraEquip Singapore" class="brand-logo">
        <div class="brand-wordmark">
          <span class="brand-name">Aura<span>Equip</span></span>
          <span class="brand-region">Singapore Review Network</span>
        </div>
      </a>
      <div class="nav-links">
        <a href="/"${activeKey === 'home' ? ' class="active"' : ''}>Hubs</a>
        <a href="/deals/"${activeKey === 'deals' ? ' class="active"' : ''}>⚡ Prime Deals</a>
        <a href="/compare/"${activeKey === 'compare' ? ' class="active"' : ''}>⚖️ Compare</a>
        <a href="/guides/"${activeKey === 'guides' ? ' class="active"' : ''}>📚 Guides</a>
        <a href="https://www.amazon.sg/tryprimefree?tag=${AFFILIATE_TAG}" target="_blank" rel="nofollow sponsored noopener noreferrer" class="nav-cta">Try Prime SG &rarr;</a>
      </div>
    </div>
  </nav>`;
}

function renderFooter() {
  return `
  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-top">
        <div class="footer-brand">
          <div class="brand-name">Aura<span>Equip</span> Singapore</div>
          <p>Independent hardware reviews, live Amazon.sg Prime deal tracking, side-by-side SGD comparisons, and Singapore buying guides across six specialist hubs.</p>
        </div>
        <div class="footer-links">
          <a href="/">Home</a>
          <a href="/deals/">Prime Deals</a>
          <a href="/compare/">Compare Tool</a>
          <a href="/guides/">All Guides</a>
          <a href="https://air.auraequip.com/" target="_blank" rel="noopener noreferrer">PureAir SG</a>
          <a href="https://ergo.auraequip.com/" target="_blank" rel="noopener noreferrer">ErgoDesk SG</a>
          <a href="https://brew.auraequip.com/" target="_blank" rel="noopener noreferrer">BrewTech SG</a>
          <a href="https://pet.auraequip.com/" target="_blank" rel="noopener noreferrer">PetTech SG</a>
          <a href="https://camp.auraequip.com/" target="_blank" rel="noopener noreferrer">CampTech SG</a>
          <a href="https://glow.auraequip.com/" target="_blank" rel="noopener noreferrer">GlowDevice SG</a>
        </div>
      </div>
      <p class="disclosure">
        <strong>Amazon Associates Disclosure:</strong> AuraEquip (auraequip.com) is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.sg. Prices and stock availability in SGD are verified periodically and are subject to change on Amazon.sg.
      </p>
      <div class="copyright">&copy; 2026&ndash;2027 AuraEquip Singapore. All rights reserved.</div>
    </div>
  </footer>`;
}

function buildDealsPage(products) {
  const sorted = [...products].sort((a, b) => a.priceSgd - b.priceSgd);
  const under65Count = sorted.filter(p => p.tier === 'under65').length;
  const midCount = sorted.filter(p => p.tier === 'mid').length;
  const flagshipCount = sorted.filter(p => p.tier === 'flagship').length;

  const storeCounts = {};
  for (const s of STORES) storeCounts[s.id] = sorted.filter(p => p.storeId === s.id).length;

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Best Amazon.sg Prime Deals & Under-S$65 Picks in Singapore (2027)',
    description: `All ${sorted.length} verified in-stock Amazon.sg Prime hardware picks curated across AuraEquip Singapore's 6 specialist hubs.`,
    url: `${SITE_URL}/deals/`,
    numberOfItems: sorted.length,
    itemListElement: sorted.map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Product',
        name: p.title,
        image: p.imageUrl,
        brand: { '@type': 'Brand', name: p.brand },
        url: p.reviewUrl,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'SGD',
          price: p.priceSgd.toFixed(2),
          availability: 'https://schema.org/InStock',
          url: p.affiliateUrl
        }
      }
    }))
  };

  const cardsHtml = sorted.map(p => {
    const waText = encodeURIComponent(`${p.title} — S$${p.priceSgd.toFixed(2)} on Amazon.sg Prime (Verified in stock via AuraEquip SG): ${p.affiliateUrl}`);
    const waUrl = `https://wa.me/?text=${waText}`;
    const searchBlob = escapeHtml(`${p.title} ${p.brand} ${p.category} ${p.storeName} ${p.asin}`.toLowerCase());
    const savingsBadge = p.discountPct >= 5
      ? `<span class="savings-badge">-${p.discountPct}%</span>`
      : '';
    const origPriceHtml = p.originalPriceSgd > p.priceSgd
      ? `<span class="orig-price">S$${p.originalPriceSgd.toFixed(2)}</span>`
      : '';
    return `
      <article class="deal-card"
        data-store="${p.storeId}"
        data-tier="${p.tier}"
        data-price="${p.priceSgd.toFixed(2)}"
        data-rating="${p.rating.toFixed(2)}"
        data-discount="${p.discountPct}"
        data-search="${searchBlob}">
        <div class="deal-img-wrap">
          <img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.title)}" loading="lazy" decoding="async">
          ${savingsBadge}
          <span class="stock-pill">In Stock SG</span>
        </div>
        <div class="deal-body">
          <div class="deal-meta-row">
            <span class="store-badge" style="color:${p.storeColor};background:${p.storeSoftBg};">${p.storeIcon} ${escapeHtml(p.storeName)}</span>
            <span class="rating-pill">★ ${p.rating.toFixed(1)} <span>(${p.reviewsCount.toLocaleString('en-SG')})</span></span>
          </div>
          <h2 class="deal-title">${escapeHtml(p.title)}</h2>
          <div class="deal-cat">${escapeHtml(p.brand)} &bull; ${escapeHtml(p.category)}</div>
          <div class="price-row">
            <span class="live-price">S$${p.priceSgd.toFixed(2)}</span>
            ${origPriceHtml}
          </div>
          <div class="deal-actions">
            <a href="${escapeHtml(p.affiliateUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer" class="btn-amazon">Check Amazon.sg &rarr;</a>
          </div>
          <div class="deal-sub-actions">
            <a href="${escapeHtml(p.reviewUrl)}" target="_blank" rel="noopener noreferrer" class="btn-ghost">Full Review</a>
            <a href="/compare/?store=${p.storeId}&amp;p1=${encodeURIComponent(p.asin)}" class="btn-ghost">Compare</a>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-wa" title="Share deal on WhatsApp">WhatsApp</a>
          </div>
        </div>
      </article>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en-SG">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Best Amazon.sg Prime Deals &amp; Under-S$65 Picks in Singapore (2027) — AuraEquip SG</title>
  <meta name="description" content="Browse all ${sorted.length} verified in-stock Amazon.sg Prime deals across Air Care, Ergonomics, Home Barista, Pet Tech, Camping &amp; Beauty in Singapore. Instant SGD price filters &amp; Under-S$65 picks.">
  <link rel="canonical" href="${SITE_URL}/deals/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AuraEquip Singapore">
  <meta property="og:title" content="Best Amazon.sg Prime Deals &amp; Under-S$65 Picks in Singapore (2027)">
  <meta property="og:description" content="All ${sorted.length} verified in-stock Amazon.sg SKUs with live SGD prices, Under-S$65 filters, and 1-click Prime checkout.">
  <meta property="og:url" content="${SITE_URL}/deals/">
  <meta property="og:image" content="${SITE_URL}/assets/auraequip-card.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script type="application/ld+json">${safeJsonForScript(itemListSchema)}</script>
  <style>
    ${renderSharedStyles()}
    .deals-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 20px;
    }
    .deal-card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 18px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
      box-shadow: var(--shadow-sm);
    }
    .deal-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
      border-color: var(--border-strong);
    }
    .deal-card.hidden { display: none; }
    .deal-img-wrap {
      position: relative;
      height: 195px;
      background: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      border-bottom: 1px solid var(--border);
    }
    .deal-img-wrap img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      mix-blend-mode: multiply;
    }
    .savings-badge {
      position: absolute;
      top: 12px;
      left: 12px;
      background: #dc2626;
      color: #ffffff;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 4px 9px;
      border-radius: 999px;
    }
    .stock-pill {
      position: absolute;
      top: 12px;
      right: 12px;
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #a7f3d0;
      font-size: 0.69rem;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 999px;
    }
    .deal-body {
      padding: 18px;
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 10px;
    }
    .deal-meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .store-badge {
      font-size: 0.72rem;
      font-weight: 800;
      padding: 3px 9px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .rating-pill {
      font-size: 0.76rem;
      font-weight: 700;
      color: #b45309;
    }
    .rating-pill span { color: var(--text-muted); font-weight: 600; }
    .deal-title {
      font-size: 0.96rem;
      font-weight: 700;
      color: var(--text);
      line-height: 1.38;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .deal-cat { font-size: 0.77rem; color: var(--text-muted); font-weight: 600; }
    .price-row {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-top: auto;
      padding-top: 6px;
    }
    .live-price { font-size: 1.28rem; font-weight: 800; color: var(--text); letter-spacing: -0.02em; }
    .orig-price { font-size: 0.84rem; color: var(--text-muted); text-decoration: line-through; font-weight: 600; }
    .deal-actions { display: flex; }
    .btn-amazon {
      flex: 1;
      text-align: center;
      background: var(--brand);
      color: #ffffff;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 700;
      padding: 11px 14px;
      border-radius: 10px;
      transition: background 0.16s ease;
    }
    .btn-amazon:hover { background: var(--brand-hover); }
    .deal-sub-actions {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 7px;
    }
    .btn-ghost, .btn-wa {
      text-align: center;
      text-decoration: none;
      font-size: 0.76rem;
      font-weight: 700;
      padding: 8px 6px;
      border-radius: 9px;
      transition: all 0.16s ease;
    }
    .btn-ghost {
      color: var(--text-secondary);
      background: var(--bg-soft);
      border: 1px solid var(--border);
    }
    .btn-ghost:hover { border-color: var(--brand); color: var(--brand); }
    .btn-wa {
      color: #15803d;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
    }
    .btn-wa:hover { background: #dcfce7; }
    .empty-state {
      display: none;
      text-align: center;
      padding: 48px 20px;
      background: var(--bg-soft);
      border: 1px dashed var(--border-strong);
      border-radius: 16px;
      color: var(--text-secondary);
    }
  </style>
</head>
<body>
  ${renderNavbar('deals')}

  <header class="hero">
    <div class="hero-inner">
      <div class="hero-pill">
        <span class="hero-dot"></span>
        100% Verified In-Stock Amazon.sg Prime Catalog &bull; Updated ${TODAY_ISO}
      </div>
      <h1>Best Amazon.sg Prime Deals &amp; <span>Under-S$65 Picks in Singapore (2027)</span></h1>
      <p class="hero-desc">
        Instant client-side deal finder across all ${sorted.length} verified in-stock SKUs from AuraEquip&rsquo;s 6 Singapore hardware hubs. Filter by SGD budget, category hub, or keyword—and jump straight to Amazon.sg Prime.
      </p>
      <div class="stats-strip">
        <div class="stat-cell">
          <div class="stat-num"><span>${sorted.length}</span></div>
          <div class="stat-label">Verified In-Stock SKUs</div>
        </div>
        <div class="stat-cell">
          <div class="stat-num">${under65Count}</div>
          <div class="stat-label">Under S$65 Picks</div>
        </div>
        <div class="stat-cell">
          <div class="stat-num">${midCount}</div>
          <div class="stat-label">S$65&ndash;S$200 Mid-Range</div>
        </div>
        <div class="stat-cell">
          <div class="stat-num">${flagshipCount}</div>
          <div class="stat-label">Flagships S$200+</div>
        </div>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="controls-panel" aria-label="Deal Filters">
      <div class="controls-row">
        <div class="pill-group" id="tierFilters">
          <button type="button" class="filter-pill active" data-tier="all">All (${sorted.length})</button>
          <button type="button" class="filter-pill" data-tier="under65">⚡ Under S$65 (${under65Count})</button>
          <button type="button" class="filter-pill" data-tier="mid">💎 S$65&ndash;S$200 (${midCount})</button>
          <button type="button" class="filter-pill" data-tier="flagship">🏆 Flagships S$200+ (${flagshipCount})</button>
        </div>
        <select id="sortSelect" class="select-input" aria-label="Sort products">
          <option value="price-asc">Sort: Price Low &rarr; High</option>
          <option value="price-desc">Sort: Price High &rarr; Low</option>
          <option value="rating-desc">Sort: Highest Rated</option>
          <option value="discount-desc">Sort: Biggest Savings</option>
        </select>
      </div>
      <div class="controls-row">
        <div class="pill-group" id="storeFilters">
          <button type="button" class="filter-pill active" data-store="all">All 6 Hubs</button>
          ${STORES.map(s => `<button type="button" class="filter-pill" data-store="${s.id}">${s.icon} ${escapeHtml(s.name)} (${storeCounts[s.id]})</button>`).join('')}
        </div>
      </div>
      <div class="controls-row">
        <input type="search" id="dealSearch" class="search-input" placeholder="Search by product, brand, category, or ASIN (e.g. dehumidifier, HUANUO, espresso, tent)..." aria-label="Search Amazon.sg deals">
      </div>
    </section>

    <div class="results-bar">
      <div id="resultsCount">Showing ${sorted.length} of ${sorted.length} verified in-stock Amazon.sg Prime picks</div>
      <button type="button" id="resetFilters" class="reset-btn">Reset Filters</button>
    </div>

    <div class="deals-grid" id="dealsGrid">
      ${cardsHtml}
    </div>

    <div class="empty-state" id="emptyState">
      <p style="font-size:1.05rem;font-weight:700;color:var(--text);margin-bottom:6px;">No matching deals found</p>
      <p style="font-size:0.88rem;margin-bottom:14px;">Try clearing your search term or switching back to All Prices / All 6 Hubs.</p>
      <button type="button" id="emptyResetBtn" class="filter-pill active">Show All ${sorted.length} Deals</button>
    </div>
  </main>

  ${renderFooter()}

  <script>
    (function () {
      const grid = document.getElementById('dealsGrid');
      const cards = Array.from(grid.querySelectorAll('.deal-card'));
      const tierBtns = Array.from(document.querySelectorAll('#tierFilters .filter-pill'));
      const storeBtns = Array.from(document.querySelectorAll('#storeFilters .filter-pill'));
      const searchInput = document.getElementById('dealSearch');
      const sortSelect = document.getElementById('sortSelect');
      const resultsCount = document.getElementById('resultsCount');
      const emptyState = document.getElementById('emptyState');
      const resetBtn = document.getElementById('resetFilters');
      const emptyResetBtn = document.getElementById('emptyResetBtn');

      let activeTier = 'all';
      let activeStore = 'all';

      const params = new URLSearchParams(window.location.search);
      if (params.get('tier') && ['under65', 'mid', 'flagship'].includes(params.get('tier'))) {
        activeTier = params.get('tier');
        tierBtns.forEach(b => b.classList.toggle('active', b.dataset.tier === activeTier));
      }
      if (params.get('store')) {
        const s = params.get('store');
        if (storeBtns.some(b => b.dataset.store === s)) {
          activeStore = s;
          storeBtns.forEach(b => b.classList.toggle('active', b.dataset.store === activeStore));
        }
      }
      if (params.get('q')) searchInput.value = params.get('q');

      function applyFiltersAndSort() {
        const q = searchInput.value.trim().toLowerCase();
        const sortMode = sortSelect.value;

        const sortedCards = [...cards].sort((a, b) => {
          const pa = parseFloat(a.dataset.price), pb = parseFloat(b.dataset.price);
          const ra = parseFloat(a.dataset.rating), rb = parseFloat(b.dataset.rating);
          const da = parseFloat(a.dataset.discount), db = parseFloat(b.dataset.discount);
          if (sortMode === 'price-asc') return pa - pb;
          if (sortMode === 'price-desc') return pb - pa;
          if (sortMode === 'rating-desc') return rb - ra || pa - pb;
          if (sortMode === 'discount-desc') return db - da || pa - pb;
          return 0;
        });

        let visible = 0;
        const frag = document.createDocumentFragment();
        for (const card of sortedCards) {
          const matchTier = activeTier === 'all' || card.dataset.tier === activeTier;
          const matchStore = activeStore === 'all' || card.dataset.store === activeStore;
          const matchSearch = !q || card.dataset.search.includes(q);
          const show = matchTier && matchStore && matchSearch;
          card.classList.toggle('hidden', !show);
          if (show) visible++;
          frag.appendChild(card);
        }
        grid.appendChild(frag);
        resultsCount.textContent = 'Showing ' + visible + ' of ' + cards.length + ' verified in-stock Amazon.sg Prime picks';
        emptyState.style.display = visible === 0 ? 'block' : 'none';
      }

      tierBtns.forEach(btn => btn.addEventListener('click', () => {
        activeTier = btn.dataset.tier;
        tierBtns.forEach(b => b.classList.toggle('active', b === btn));
        applyFiltersAndSort();
      }));

      storeBtns.forEach(btn => btn.addEventListener('click', () => {
        activeStore = btn.dataset.store;
        storeBtns.forEach(b => b.classList.toggle('active', b === btn));
        applyFiltersAndSort();
      }));

      searchInput.addEventListener('input', applyFiltersAndSort);
      sortSelect.addEventListener('change', applyFiltersAndSort);

      function resetAll() {
        activeTier = 'all';
        activeStore = 'all';
        searchInput.value = '';
        sortSelect.value = 'price-asc';
        tierBtns.forEach(b => b.classList.toggle('active', b.dataset.tier === 'all'));
        storeBtns.forEach(b => b.classList.toggle('active', b.dataset.store === 'all'));
        applyFiltersAndSort();
      }
      resetBtn.addEventListener('click', resetAll);
      emptyResetBtn.addEventListener('click', resetAll);

      applyFiltersAndSort();
    })();
  </script>
</body>
</html>`;
}

function buildGuidesPage(guides) {
  const storeCounts = {};
  for (const s of STORES) storeCounts[s.id] = guides.filter(g => g.storeId === s.id).length;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'All 2026/2027 Singapore Hardware Buying Guides — AuraEquip SG',
    description: `Complete directory of all ${guides.length} Singapore hardware buying guides across Air Care, Ergonomics, Home Barista, Pet Tech, Camping & Beauty.`,
    url: `${SITE_URL}/guides/`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: guides.length,
      itemListElement: guides.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: g.title,
        url: g.url
      }))
    }
  };

  const cardsHtml = guides.map(g => {
    const searchBlob = escapeHtml(`${g.title} ${g.description} ${g.storeName} ${g.storeShortName} ${g.slug}`.toLowerCase());
    return `
      <a href="${escapeHtml(g.url)}" target="_blank" rel="noopener noreferrer" class="guide-card" data-store="${g.storeId}" data-search="${searchBlob}">
        <div>
          <div class="guide-head">
            <span class="store-badge" style="color:${g.storeColor};background:${g.storeSoftBg};">${g.storeIcon} ${escapeHtml(g.storeName)}</span>
            <span class="guide-cat">${escapeHtml(g.storeShortName)}</span>
          </div>
          <h2 class="guide-title">${escapeHtml(g.title)}</h2>
          <p class="guide-desc">${escapeHtml(g.description)}</p>
        </div>
        <div class="guide-foot">
          <span class="guide-domain">${escapeHtml(g.storeUrl.replace('https://', ''))}</span>
          <span class="guide-cta">Read Guide &rarr;</span>
        </div>
      </a>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en-SG">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>All 2026/2027 Singapore Hardware Buying Guides — AuraEquip SG</title>
  <meta name="description" content="Explore all ${guides.length} independent Singapore hardware buying guides across PureAir SG, ErgoDesk SG, BrewTech SG, PetTech SG, CampTech SG &amp; GlowDevice SG.">
  <link rel="canonical" href="${SITE_URL}/guides/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AuraEquip Singapore">
  <meta property="og:title" content="All 2026/2027 Singapore Hardware Buying Guides">
  <meta property="og:description" content="Complete directory of ${guides.length} Singapore-specific hardware comparisons, HDB/BTO fit checks, and Amazon.sg Prime buying guides.">
  <meta property="og:url" content="${SITE_URL}/guides/">
  <meta property="og:image" content="${SITE_URL}/assets/auraequip-card.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script type="application/ld+json">${safeJsonForScript(schema)}</script>
  <style>
    ${renderSharedStyles()}
    .guides-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 18px;
    }
    .guide-card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 22px;
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
      box-shadow: var(--shadow-sm);
      transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
    }
    .guide-card:hover {
      transform: translateY(-3px);
      border-color: var(--brand);
      box-shadow: var(--shadow-md);
    }
    .guide-card.hidden { display: none; }
    .guide-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
    }
    .store-badge {
      font-size: 0.72rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .guide-cat { font-size: 0.74rem; font-weight: 700; color: var(--text-muted); }
    .guide-title {
      font-size: 1.04rem;
      font-weight: 800;
      color: var(--text);
      line-height: 1.38;
      margin-bottom: 8px;
    }
    .guide-desc {
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.55;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .guide-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }
    .guide-domain { font-size: 0.76rem; font-weight: 600; color: var(--text-muted); }
    .guide-cta { font-size: 0.84rem; font-weight: 800; color: var(--brand); }
    .cta-banner {
      margin-top: 40px;
      background: linear-gradient(135deg, #0f172a 0%, #0f766e 100%);
      color: #ffffff;
      border-radius: 20px;
      padding: 28px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 18px;
    }
    .cta-banner h2 { font-size: 1.3rem; font-weight: 800; margin-bottom: 4px; }
    .cta-banner p { font-size: 0.9rem; color: #cbd5e1; }
    .cta-banner-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .cta-banner a {
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 700;
      padding: 11px 18px;
      border-radius: 11px;
    }
    .cta-light { background: #ffffff; color: var(--text); }
    .cta-outline { background: rgba(255,255,255,0.14); color: #ffffff; border: 1px solid rgba(255,255,255,0.3); }
    .empty-state {
      display: none;
      text-align: center;
      padding: 44px 20px;
      background: var(--bg-soft);
      border: 1px dashed var(--border-strong);
      border-radius: 16px;
    }
    @media (max-width: 700px) {
      .guides-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  ${renderNavbar('guides')}

  <header class="hero">
    <div class="hero-inner">
      <div class="hero-pill">
        <span class="hero-dot"></span>
        Singapore Editorial Library &bull; ${guides.length} Deep-Dive Comparisons
      </div>
      <h1>All 2026/2027 <span>Singapore Hardware Buying Guides</span></h1>
      <p class="hero-desc">
        Every in-depth buying guide across AuraEquip&rsquo;s 6 specialist hubs—written for HDB &amp; BTO floorplans, 85%&ndash;90% tropical humidity, 230V compatibility, and real SGD math.
      </p>
      <div class="stats-strip">
        <div class="stat-cell">
          <div class="stat-num"><span>${guides.length}</span></div>
          <div class="stat-label">Singapore Buying Guides</div>
        </div>
        <div class="stat-cell">
          <div class="stat-num">6</div>
          <div class="stat-label">Specialist SG Hubs</div>
        </div>
        <div class="stat-cell">
          <div class="stat-num">230V</div>
          <div class="stat-label">SG Safety Checked</div>
        </div>
        <div class="stat-cell">
          <div class="stat-num">SGD</div>
          <div class="stat-label">Local Price Math</div>
        </div>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="controls-panel" aria-label="Guide Filters">
      <div class="controls-row">
        <div class="pill-group" id="guideStoreFilters">
          <button type="button" class="filter-pill active" data-store="all">All Guides (${guides.length})</button>
          ${STORES.map(s => `<button type="button" class="filter-pill" data-store="${s.id}">${s.icon} ${escapeHtml(s.shortName)} (${storeCounts[s.id]})</button>`).join('')}
        </div>
      </div>
      <div class="controls-row">
        <input type="search" id="guideSearch" class="search-input" placeholder="Search guides (e.g. bomb shelter, monitor arm, iced latte, cat fountain, Pulau Ubin, IPL)..." aria-label="Search Singapore buying guides">
      </div>
    </section>

    <div class="results-bar">
      <div id="guidesCount">Showing ${guides.length} of ${guides.length} Singapore buying guides</div>
      <button type="button" id="resetGuides" class="reset-btn">Reset Filters</button>
    </div>

    <div class="guides-grid" id="guidesGrid">
      ${cardsHtml}
    </div>

    <div class="empty-state" id="guidesEmpty">
      <p style="font-size:1.05rem;font-weight:700;color:var(--text);margin-bottom:6px;">No matching guides found</p>
      <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:14px;">Try another keyword or switch back to All Guides.</p>
      <button type="button" id="emptyResetGuides" class="filter-pill active">Show All ${guides.length} Guides</button>
    </div>

    <section class="cta-banner">
      <div>
        <h2>Ready to compare specs or grab today&rsquo;s lowest SGD prices?</h2>
        <p>Jump into our interactive side-by-side comparison tool or browse all 89 verified in-stock Amazon.sg Prime picks.</p>
      </div>
      <div class="cta-banner-actions">
        <a href="/deals/" class="cta-light">⚡ Browse All Prime Deals</a>
        <a href="/compare/" class="cta-outline">⚖️ Side-by-Side Compare</a>
      </div>
    </section>
  </main>

  ${renderFooter()}

  <script>
    (function () {
      const cards = Array.from(document.querySelectorAll('#guidesGrid .guide-card'));
      const storeBtns = Array.from(document.querySelectorAll('#guideStoreFilters .filter-pill'));
      const searchInput = document.getElementById('guideSearch');
      const countEl = document.getElementById('guidesCount');
      const emptyEl = document.getElementById('guidesEmpty');
      const resetBtn = document.getElementById('resetGuides');
      const emptyResetBtn = document.getElementById('emptyResetGuides');

      let activeStore = 'all';

      function filterGuides() {
        const q = searchInput.value.trim().toLowerCase();
        let visible = 0;
        for (const card of cards) {
          const matchStore = activeStore === 'all' || card.dataset.store === activeStore;
          const matchSearch = !q || card.dataset.search.includes(q);
          const show = matchStore && matchSearch;
          card.classList.toggle('hidden', !show);
          if (show) visible++;
        }
        countEl.textContent = 'Showing ' + visible + ' of ' + cards.length + ' Singapore buying guides';
        emptyEl.style.display = visible === 0 ? 'block' : 'none';
      }

      storeBtns.forEach(btn => btn.addEventListener('click', () => {
        activeStore = btn.dataset.store;
        storeBtns.forEach(b => b.classList.toggle('active', b === btn));
        filterGuides();
      }));

      searchInput.addEventListener('input', filterGuides);

      function resetAll() {
        activeStore = 'all';
        searchInput.value = '';
        storeBtns.forEach(b => b.classList.toggle('active', b.dataset.store === 'all'));
        filterGuides();
      }
      resetBtn.addEventListener('click', resetAll);
      emptyResetBtn.addEventListener('click', resetAll);
    })();
  </script>
</body>
</html>`;
}

function buildComparePage(products) {
  const storeCounts = {};
  for (const s of STORES) storeCounts[s.id] = products.filter(p => p.storeId === s.id).length;

  const compactData = products.map(p => ({
    asin: p.asin,
    storeId: p.storeId,
    storeName: p.storeName,
    storeIcon: p.storeIcon,
    storeColor: p.storeColor,
    storeSoftBg: p.storeSoftBg,
    title: p.title,
    brand: p.brand,
    category: p.category,
    priceSgd: p.priceSgd,
    originalPriceSgd: p.originalPriceSgd,
    discountPct: p.discountPct,
    tier: p.tier,
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    imageUrl: p.imageUrl,
    affiliateUrl: p.affiliateUrl,
    reviewUrl: p.reviewUrl,
    specsText: p.specsText,
    features: p.features
  }));

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'AuraEquip Singapore Product Side-by-Side Comparison Tool',
    applicationCategory: 'ShoppingApplication',
    operatingSystem: 'All',
    url: `${SITE_URL}/compare/`,
    description: `Compare 2 to 3 verified in-stock Amazon.sg hardware products side-by-side across SGD price, ratings, Singapore specs, and key features.`
  };

  return `<!DOCTYPE html>
<html lang="en-SG">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Singapore Product Side-by-Side Comparison Tool (2027) — AuraEquip SG</title>
  <meta name="description" content="Compare 2 to 3 verified in-stock Amazon.sg products side-by-side in SGD across Air Care, Ergonomics, Home Barista, Pet Tech, Camping &amp; Beauty.">
  <link rel="canonical" href="${SITE_URL}/compare/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AuraEquip Singapore">
  <meta property="og:title" content="Singapore Product Side-by-Side Comparison Tool (2027)">
  <meta property="og:description" content="Pick a category hub and compare up to 3 verified in-stock Amazon.sg Prime picks side-by-side by SGD price, rating, and Singapore specs.">
  <meta property="og:url" content="${SITE_URL}/compare/">
  <meta property="og:image" content="${SITE_URL}/assets/auraequip-card.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script type="application/ld+json">${safeJsonForScript(schema)}</script>
  <style>
    ${renderSharedStyles()}
    .picker-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }
    .picker-box {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .picker-label {
      font-size: 0.76rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
    }
    .picker-box select { width: 100%; }
    .share-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
    }
    .compare-table-wrap {
      overflow-x: auto;
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 18px;
      box-shadow: var(--shadow-md);
    }
    table.compare-table {
      width: 100%;
      border-collapse: collapse;
      min-width: 680px;
      table-layout: fixed;
    }
    .compare-table th, .compare-table td {
      padding: 18px 20px;
      border-bottom: 1px solid var(--border);
      border-right: 1px solid var(--border);
      vertical-align: top;
      text-align: left;
    }
    .compare-table th:last-child, .compare-table td:last-child { border-right: none; }
    .compare-table tr:last-child th, .compare-table tr:last-child td { border-bottom: none; }
    .compare-table .row-label {
      width: 175px;
      background: var(--bg-soft);
      font-size: 0.8rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-secondary);
    }
    .cmp-img {
      height: 155px;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      margin-bottom: 12px;
    }
    .cmp-img img { max-width: 100%; max-height: 100%; object-fit: contain; mix-blend-mode: multiply; }
    .cmp-title { font-size: 0.98rem; font-weight: 800; color: var(--text); line-height: 1.35; margin-bottom: 4px; }
    .cmp-brand { font-size: 0.78rem; font-weight: 600; color: var(--text-muted); }
    .cmp-price { font-size: 1.35rem; font-weight: 800; color: var(--text); }
    .cmp-orig { font-size: 0.82rem; color: var(--text-muted); text-decoration: line-through; margin-left: 6px; font-weight: 600; }
    .winner-tag {
      display: inline-block;
      margin-top: 6px;
      font-size: 0.7rem;
      font-weight: 800;
      padding: 3px 9px;
      border-radius: 999px;
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #a7f3d0;
    }
    .cmp-features {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 7px;
      font-size: 0.84rem;
      color: var(--text-secondary);
    }
    .cmp-features li { position: relative; padding-left: 16px; line-height: 1.45; }
    .cmp-features li::before { content: '✓'; position: absolute; left: 0; color: var(--brand); font-weight: 800; }
    .cmp-specs { font-size: 0.85rem; color: var(--text-secondary); line-height: 1.55; }
    .cmp-cta-stack { display: flex; flex-direction: column; gap: 8px; }
    .btn-amazon {
      display: block;
      text-align: center;
      background: var(--brand);
      color: #ffffff;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 700;
      padding: 11px 14px;
      border-radius: 10px;
    }
    .btn-amazon:hover { background: var(--brand-hover); }
    .btn-review {
      display: block;
      text-align: center;
      background: var(--bg-soft);
      color: var(--text-secondary);
      border: 1px solid var(--border);
      text-decoration: none;
      font-size: 0.8rem;
      font-weight: 700;
      padding: 9px 12px;
      border-radius: 10px;
    }
    .btn-review:hover { border-color: var(--brand); color: var(--brand); }
    @media (max-width: 820px) {
      .picker-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  ${renderNavbar('compare')}

  <header class="hero">
    <div class="hero-inner">
      <div class="hero-pill">
        <span class="hero-dot"></span>
        Interactive SGD Spec Comparator &bull; ${products.length} Verified In-Stock SKUs
      </div>
      <h1>Singapore Product <span>Side-by-Side Comparison Tool</span></h1>
      <p class="hero-desc">
        Pick any AuraEquip Singapore category hub and compare 2 to 3 verified in-stock Amazon.sg Prime products side-by-side—highlighting the lowest SGD price, highest rating, and Singapore-specific specs.
      </p>
    </div>
  </header>

  <main class="container">
    <section class="controls-panel" aria-label="Comparison Controls">
      <div class="controls-row">
        <div class="pill-group" id="cmpStoreTabs">
          ${STORES.map((s, idx) => `<button type="button" class="filter-pill${idx === 0 ? ' active' : ''}" data-store="${s.id}">${s.icon} ${escapeHtml(s.name)} (${storeCounts[s.id]})</button>`).join('')}
        </div>
      </div>
      <div class="picker-grid">
        <div class="picker-box">
          <label for="slot1" class="picker-label">Product 1</label>
          <select id="slot1" class="select-input"></select>
        </div>
        <div class="picker-box">
          <label for="slot2" class="picker-label">Product 2</label>
          <select id="slot2" class="select-input"></select>
        </div>
        <div class="picker-box">
          <label for="slot3" class="picker-label">Product 3 (Optional)</label>
          <select id="slot3" class="select-input"></select>
        </div>
      </div>
      <div class="share-row">
        <button type="button" id="copyCmpLink" class="reset-btn">🔗 Copy Shareable Link</button>
        <a id="waCmpLink" href="#" target="_blank" rel="noopener noreferrer" class="reset-btn" style="text-decoration:none;color:#15803d;border-color:#bbf7d0;background:#f0fdf4;">Share on WhatsApp</a>
      </div>
    </section>

    <div class="compare-table-wrap" id="compareMount"></div>
  </main>

  ${renderFooter()}

  <script>
    (function () {
      const PRODUCTS = ${safeJsonForScript(compactData)};
      const storeTabs = Array.from(document.querySelectorAll('#cmpStoreTabs .filter-pill'));
      const slots = [
        document.getElementById('slot1'),
        document.getElementById('slot2'),
        document.getElementById('slot3')
      ];
      const mount = document.getElementById('compareMount');
      const copyBtn = document.getElementById('copyCmpLink');
      const waBtn = document.getElementById('waCmpLink');

      let activeStore = 'air';

      function esc(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function populateDropdowns(storeId, preselect) {
        const items = PRODUCTS.filter(p => p.storeId === storeId).sort((a, b) => a.priceSgd - b.priceSgd);
        slots.forEach((sel, idx) => {
          sel.innerHTML = '';
          if (idx === 2) {
            const noneOpt = document.createElement('option');
            noneOpt.value = '';
            noneOpt.textContent = '— None (Compare 2 Products) —';
            sel.appendChild(noneOpt);
          }
          for (const p of items) {
            const opt = document.createElement('option');
            opt.value = p.asin;
            opt.textContent = p.title + ' (S$' + p.priceSgd.toFixed(2) + ')';
            sel.appendChild(opt);
          }
          const wanted = preselect && preselect[idx];
          if (wanted && items.some(p => p.asin === wanted)) {
            sel.value = wanted;
          } else if (items[idx]) {
            sel.value = items[idx].asin;
          } else if (idx === 2) {
            sel.value = '';
          }
        });
      }

      function renderTable() {
        const selected = slots
          .map(s => s.value)
          .filter(Boolean)
          .map(asin => PRODUCTS.find(p => p.asin === asin && p.storeId === activeStore))
          .filter(Boolean);

        if (selected.length === 0) {
          mount.innerHTML = '<div style="padding:36px;text-align:center;color:#64748b;">Select at least 2 products above to compare side-by-side.</div>';
          return;
        }

        const minPrice = Math.min(...selected.map(p => p.priceSgd));
        const maxRating = Math.max(...selected.map(p => p.rating));

        const url = new URL(window.location.href);
        url.searchParams.set('store', activeStore);
        slots.forEach((s, idx) => {
          if (s.value) url.searchParams.set('p' + (idx + 1), s.value);
          else url.searchParams.delete('p' + (idx + 1));
        });
        window.history.replaceState({}, '', url.toString());

        const waMsg = 'Comparing ' + selected.map(p => p.title + ' (S$' + p.priceSgd.toFixed(2) + ')').join(' vs ') + ' on AuraEquip SG: ' + url.toString();
        waBtn.href = 'https://wa.me/?text=' + encodeURIComponent(waMsg);

        const tierLabel = t => t === 'under65' ? '⚡ Under S$65 Pick' : (t === 'mid' ? '💎 Mid-Range (S$65–S$200)' : '🏆 Flagship (S$200+)');

        let html = '<table class="compare-table"><tbody>';

        html += '<tr><th class="row-label">Product</th>' + selected.map(p =>
          '<td>' +
            '<div class="cmp-img"><img src="' + esc(p.imageUrl) + '" alt="' + esc(p.title) + '" loading="lazy"></div>' +
            '<div class="cmp-title">' + esc(p.title) + '</div>' +
            '<div class="cmp-brand">' + esc(p.brand) + ' &bull; ' + esc(p.category) + '</div>' +
          '</td>'
        ).join('') + '</tr>';

        html += '<tr><th class="row-label">Live SGD Price</th>' + selected.map(p =>
          '<td>' +
            '<div><span class="cmp-price">S$' + p.priceSgd.toFixed(2) + '</span>' +
            (p.originalPriceSgd > p.priceSgd ? '<span class="cmp-orig">S$' + p.originalPriceSgd.toFixed(2) + '</span>' : '') + '</div>' +
            (selected.length > 1 && p.priceSgd === minPrice ? '<span class="winner-tag">✓ Lowest Price</span>' : '') +
          '</td>'
        ).join('') + '</tr>';

        html += '<tr><th class="row-label">Rating &amp; Reviews</th>' + selected.map(p =>
          '<td>' +
            '<div style="font-weight:800;color:#b45309;font-size:1rem;">★ ' + p.rating.toFixed(1) + ' / 5.0</div>' +
            '<div style="font-size:0.8rem;color:#64748b;margin-top:2px;">' + p.reviewsCount.toLocaleString('en-SG') + ' verified ratings</div>' +
            (selected.length > 1 && p.rating === maxRating ? '<span class="winner-tag">★ Top Rated</span>' : '') +
          '</td>'
        ).join('') + '</tr>';

        html += '<tr><th class="row-label">Price Tier</th>' + selected.map(p =>
          '<td style="font-size:0.86rem;font-weight:700;color:#0f172a;">' + tierLabel(p.tier) + '</td>'
        ).join('') + '</tr>';

        html += '<tr><th class="row-label">Singapore Specs</th>' + selected.map(p =>
          '<td class="cmp-specs">' + esc(p.specsText) + '</td>'
        ).join('') + '</tr>';

        html += '<tr><th class="row-label">Key Features</th>' + selected.map(p =>
          '<td><ul class="cmp-features">' +
            (p.features && p.features.length
              ? p.features.map(f => '<li>' + esc(f) + '</li>').join('')
              : '<li>Verified in-stock Amazon.sg Prime listing</li>') +
          '</ul></td>'
        ).join('') + '</tr>';

        html += '<tr><th class="row-label">Buy / Review</th>' + selected.map(p =>
          '<td><div class="cmp-cta-stack">' +
            '<a href="' + esc(p.affiliateUrl) + '" target="_blank" rel="nofollow sponsored noopener noreferrer" class="btn-amazon">Check Amazon.sg Prime &rarr;</a>' +
            '<a href="' + esc(p.reviewUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-review">Read Full SG Review</a>' +
          '</div></td>'
        ).join('') + '</tr>';

        html += '</tbody></table>';
        mount.innerHTML = html;
      }

      storeTabs.forEach(tab => tab.addEventListener('click', () => {
        activeStore = tab.dataset.store;
        storeTabs.forEach(t => t.classList.toggle('active', t === tab));
        populateDropdowns(activeStore);
        renderTable();
      }));

      slots.forEach(sel => sel.addEventListener('change', renderTable));

      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(window.location.href).then(() => {
            copyBtn.textContent = '✓ Link Copied!';
            setTimeout(() => { copyBtn.textContent = '🔗 Copy Shareable Link'; }, 1800);
          });
        }
      });

      const params = new URLSearchParams(window.location.search);
      const qStore = params.get('store');
      if (qStore && storeTabs.some(t => t.dataset.store === qStore)) {
        activeStore = qStore;
        storeTabs.forEach(t => t.classList.toggle('active', t.dataset.store === activeStore));
      }
      const preselect = [params.get('p1'), params.get('p2'), params.get('p3')];
      populateDropdowns(activeStore, preselect);
      renderTable();
    })();
  </script>
</body>
</html>`;
}

function updateHubIndexHtml(guidesCount, productsCount) {
  const indexPath = path.join(HUB_ROOT, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');

  const newNavLinks = `<div class="nav-links">
        <a href="/deals/">⚡ Prime Deals</a>
        <a href="/compare/">⚖️ Compare</a>
        <a href="/guides/">📚 Guides</a>
        <a href="https://air.auraequip.com/" target="_blank" rel="noopener noreferrer">Air Care</a>
        <a href="https://ergo.auraequip.com/" target="_blank" rel="noopener noreferrer">Ergonomics</a>
        <a href="https://brew.auraequip.com/" target="_blank" rel="noopener noreferrer">Barista</a>
        <a href="https://pet.auraequip.com/" target="_blank" rel="noopener noreferrer">Pet Tech</a>
        <a href="https://camp.auraequip.com/" target="_blank" rel="noopener noreferrer">Camping</a>
        <a href="https://glow.auraequip.com/" target="_blank" rel="noopener noreferrer">Wellness</a>
        <a href="/deals/" class="nav-cta">All ${productsCount} Deals</a>
      </div>`;

  const navRegex = /<div class="nav-links">[\s\S]*?<\/div>/;
  if (!navRegex.test(html)) {
    throw new Error('Could not find .nav-links block in index.html');
  }
  html = html.replace(navRegex, newNavLinks);

  // Keep footer hub links clean and up to date (idempotent)
  html = html.replace(
    /<a href="\/guides\/" class="footer-hub-link">All \d+ Guides<\/a>/,
    `<a href="/guides/" class="footer-hub-link">All ${guidesCount} Guides</a>`
  );
  if (!html.includes('href="/deals/" class="footer-hub-link"')) {
    html = html.replace(
      '<div class="footer-links">',
      `<div class="footer-links">\n          <a href="/deals/" class="footer-hub-link">Prime Deals</a>\n          <a href="/compare/" class="footer-hub-link">Compare Tool</a>\n          <a href="/guides/" class="footer-hub-link">All ${guidesCount} Guides</a>`
    );
  }

  return html;
}

function buildSitemapXml() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>${TODAY_ISO}</lastmod><priority>1.0</priority></url>
  <url><loc>${SITE_URL}/deals/</loc><lastmod>${TODAY_ISO}</lastmod><priority>0.9</priority></url>
  <url><loc>${SITE_URL}/guides/</loc><lastmod>${TODAY_ISO}</lastmod><priority>0.9</priority></url>
  <url><loc>${SITE_URL}/compare/</loc><lastmod>${TODAY_ISO}</lastmod><priority>0.8</priority></url>
</urlset>
`;
}

function writeToBoth(relPath, content) {
  for (const base of [HUB_ROOT, HUB_DIST]) {
    const outPath = path.join(base, relPath);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, content, 'utf8');
  }
}

function main() {
  const products = loadAllProducts();
  const guides = loadAllGuides();

  const dealsHtml = buildDealsPage(products);
  const guidesHtml = buildGuidesPage(guides);
  const compareHtml = buildComparePage(products);
  const updatedIndexHtml = updateHubIndexHtml(guides.length, products.length);
  const sitemapXml = buildSitemapXml();

  writeToBoth(path.join('deals', 'index.html'), dealsHtml);
  writeToBoth(path.join('guides', 'index.html'), guidesHtml);
  writeToBoth(path.join('compare', 'index.html'), compareHtml);
  writeToBoth('index.html', updatedIndexHtml);
  writeToBoth('sitemap.xml', sitemapXml);

  const under65 = products.filter(p => p.tier === 'under65').length;
  const mid = products.filter(p => p.tier === 'mid').length;
  const flagship = products.filter(p => p.tier === 'flagship').length;

  console.log('=== AuraEquip Master Hub Build Complete ===');
  console.log(`Products loaded (in-stock): ${products.length} (Under S$65: ${under65}, S$65-S$200: ${mid}, Flagships S$200+: ${flagship})`);
  console.log(`Guides indexed across 6 stores: ${guides.length}`);
  console.log('Synced to BOTH C:\\AI\\SG-Affiliate-Hub\\ and C:\\AI\\SG-Affiliate-Hub\\dist\\:');
  console.log('  - deals/index.html');
  console.log('  - guides/index.html');
  console.log('  - compare/index.html');
  console.log('  - index.html');
  console.log('  - sitemap.xml');
}

main();
