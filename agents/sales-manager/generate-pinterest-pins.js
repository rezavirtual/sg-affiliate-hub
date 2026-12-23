/**
 * AURA Automated Pinterest Vertical Rich Pin Generator (1000x1500 2:3) & RSS Syndication
 * Zero external npm dependencies — uses Windows built-in .NET System.Drawing via PowerShell
 * to composite real local product photography onto 1000x1500 vertical Pin JPEGs with
 * store category badges, bold titles, SGD price pills, and auraequip.com CTAs.
 *
 * Selects top 4 verified in-stock SKUs per store (24 Pins total):
 *   - Top 2 Under-S$65 Cookie Triggers (falls back to lowest-priced in-stock SKUs if < 2 under S$65)
 *   - Top 2 Flagship Anchors (highest-priced in-stock SKUs)
 *
 * Outputs:
 *   - <store>/dist/assets/pins/<slug>-pin.jpg (1000x1500 JPEG)
 *   - <store>/dist/pinterest-feed.xml
 *   - C:\AI\SG-Affiliate-Hub\pinterest-feed.xml & dist\pinterest-feed.xml (Master 24-Pin RSS)
 *
 * Usage:
 *   node generate-pinterest-pins.js          (all 6 stores + master feed)
 *   node generate-pinterest-pins.js air      (single store)
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const HUB_DIR = 'C:\\AI\\SG-Affiliate-Hub';
const AFFILIATE_TAG = 'pettechsg-22';

const STORES = [
  {
    id: 'camp',
    name: 'CampTech SG',
    dir: 'C:\\AI\\CampTech-SG',
    domain: 'https://camp.auraequip.com',
    accentHex: '#15803d',
    gradTopHex: '#064e3b',
    gradBotHex: '#0f172a',
    categoryTag: 'Camping & Outdoor Gear'
  },
  {
    id: 'air',
    name: 'PureAir SG',
    dir: 'C:\\AI\\PureAir-SG',
    domain: 'https://air.auraequip.com',
    accentHex: '#0284c7',
    gradTopHex: '#0c4a6e',
    gradBotHex: '#0f172a',
    categoryTag: 'Dehumidifiers & Air Purifiers'
  },
  {
    id: 'brew',
    name: 'BrewTech SG',
    dir: 'C:\\AI\\BrewTech-SG',
    domain: 'https://brew.auraequip.com',
    accentHex: '#b45309',
    gradTopHex: '#451a03',
    gradBotHex: '#1c1917',
    categoryTag: 'Home Espresso & Coffee'
  },
  {
    id: 'pet',
    name: 'PetTech SG',
    dir: 'C:\\AI\\Amazon',
    domain: 'https://pet.auraequip.com',
    accentHex: '#2563eb',
    gradTopHex: '#1e3a8a',
    gradBotHex: '#0f172a',
    categoryTag: 'Smart Pet Tech'
  },
  {
    id: 'ergo',
    name: 'ErgoDesk SG',
    dir: 'C:\\AI\\ErgoDesk-SG',
    domain: 'https://ergo.auraequip.com',
    accentHex: '#0f766e',
    gradTopHex: '#134e4a',
    gradBotHex: '#0f172a',
    categoryTag: 'WFH Standing Desks & Ergonomics'
  },
  {
    id: 'glow',
    name: 'GlowDevice SG',
    dir: 'C:\\AI\\GlowDevice-SG',
    domain: 'https://glow.auraequip.com',
    accentHex: '#be185d',
    gradTopHex: '#500724',
    gradBotHex: '#1e1b4b',
    categoryTag: 'IPL & LED Beauty Tech'
  }
];

function xmlEscape(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveLocalImagePath(storeDir, product) {
  const candidates = [];
  if (product.imageFile) {
    candidates.push(path.join(storeDir, 'dist', 'assets', 'products', product.imageFile));
    candidates.push(path.join(storeDir, 'assets', 'products', product.imageFile));
    candidates.push(path.join(storeDir, 'public', 'assets', 'products', product.imageFile));
  }
  if (product.localImage && !String(product.localImage).startsWith('http')) {
    const clean = String(product.localImage).replace(/^\.?\//, '');
    candidates.push(path.join(storeDir, 'dist', clean));
    candidates.push(path.join(storeDir, clean));
  }
  if (product.asin) {
    const lower = String(product.asin).toLowerCase();
    candidates.push(path.join(storeDir, 'dist', 'assets', 'products', `${lower}.jpg`));
    candidates.push(path.join(storeDir, 'assets', 'products', `${lower}.jpg`));
  }
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).size > 500) return c;
  }
  return '';
}

function selectTop4Skus(store, products) {
  const valid = (Array.isArray(products) ? products : [])
    .filter(p => p && p.inStock !== false && Number(p.priceSgd || p.price || 0) > 0 && p.slug)
    .map(p => ({
      ...p,
      _price: Number(p.priceSgd || p.price || 0),
      _imgPath: resolveLocalImagePath(store.dir, p)
    }));

  // Prefer SKUs with verified local product photography
  const withImg = valid.filter(p => p._imgPath);
  const pool = withImg.length >= 4 ? withImg : valid;
  if (pool.length === 0) return [];

  const picked = [];
  const used = new Set();
  const add = (item, tier) => {
    if (!item) return false;
    const key = item.asin || item.slug;
    if (used.has(key)) return false;
    used.add(key);
    picked.push({ product: item, tier });
    return true;
  };

  // 1. Top 2 Under-S$65 Cookie Triggers (highest rating/review value within <= S$65, fallback to cheapest)
  const under65 = [...pool]
    .filter(p => p._price <= 65)
    .sort((a, b) => a._price - b._price);

  for (const p of under65) {
    if (picked.length >= 2) break;
    add(p, 'UNDER S$65 PRIME PICK');
  }

  // If store has < 2 SKUs under S$65 (e.g. ErgoDesk), fill remaining budget slot with lowest-priced SKU
  if (picked.length < 2) {
    const cheapest = [...pool].sort((a, b) => a._price - b._price);
    for (const p of cheapest) {
      if (picked.length >= 2) break;
      add(p, p._price <= 65 ? 'UNDER S$65 PRIME PICK' : 'BEST VALUE SG PICK');
    }
  }

  // 2. Top 2 Flagship Anchors (highest-priced verified in-stock SKUs)
  const flagships = [...pool]
    .filter(p => !used.has(p.asin || p.slug))
    .sort((a, b) => b._price - a._price);

  for (const p of flagships) {
    if (picked.length >= 4) break;
    add(p, 'TOP FLAGSHIP ANCHOR');
  }

  return picked;
}

function buildPowerShellRendererScript() {
  return `
param(
  [Parameter(Mandatory=$true)][string]$ManifestPath
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Get-JpegCodec {
  return [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
}

$jobs = Get-Content -LiteralPath $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($jobs -isnot [System.Array]) { $jobs = @($jobs) }

$jpegCodec = Get-JpegCodec
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]92)

foreach ($job in $jobs) {
  $destDir = Split-Path -Parent $job.destImage
  if (-not (Test-Path -LiteralPath $destDir)) {
    New-Item -ItemType Directory -Path $destDir -Force | Out-Null
  }

  $W = 1000
  $H = 1500
  $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)

  try {
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

    # 1. Rich vertical gradient background
    $topColor = [System.Drawing.ColorTranslator]::FromHtml($job.gradTopHex)
    $botColor = [System.Drawing.ColorTranslator]::FromHtml($job.gradBotHex)
    $accentColor = [System.Drawing.ColorTranslator]::FromHtml($job.accentHex)
    $bgRect = New-Object System.Drawing.Rectangle(0, 0, $W, $H)
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($bgRect, $topColor, $botColor, 90)
    $g.FillRectangle($bgBrush, $bgRect)
    $bgBrush.Dispose()

    # Subtle top accent bar
    $topBarBrush = New-Object System.Drawing.SolidBrush($accentColor)
    $g.FillRectangle($topBarBrush, 0, 0, $W, 14)
    $topBarBrush.Dispose()

    # 2. Top Category Badge Pill ("PureAir SG • Amazon.sg Prime")
    $badgePath = New-RoundedRectPath 130 48 740 66 33
    $badgeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(235, $accentColor.R, $accentColor.G, $accentColor.B))
    $g.FillPath($badgeBrush, $badgePath)
    $badgePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(120, 255, 255, 255), 2)
    $g.DrawPath($badgePen, $badgePath)
    $badgeBrush.Dispose()
    $badgePen.Dispose()
    $badgePath.Dispose()

    $sfCenter = New-Object System.Drawing.StringFormat
    $sfCenter.Alignment = [System.Drawing.StringAlignment]::Center
    $sfCenter.LineAlignment = [System.Drawing.StringAlignment]::Center

    $fontBadge = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $badgeTextRect = New-Object System.Drawing.RectangleF(140, 48, 720, 66)
    $g.DrawString($job.badgeText, $fontBadge, $whiteBrush, $badgeTextRect, $sfCenter)
    $fontBadge.Dispose()

    # Small Tier Sub-Badge
    $fontTier = New-Object System.Drawing.Font('Segoe UI', 20, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $tierBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#5eead4'))
    $tierRect = New-Object System.Drawing.RectangleF(100, 124, 800, 32)
    $g.DrawString($job.tierLabel, $fontTier, $tierBrush, $tierRect, $sfCenter)
    $fontTier.Dispose()
    $tierBrush.Dispose()

    # 3. Clean White Product Photo Frame with soft shadow
    $cardX = 80; $cardY = 172; $cardW = 840; $cardH = 690
    $shadowPath = New-RoundedRectPath ($cardX + 6) ($cardY + 10) $cardW $cardH 30
    $shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(75, 0, 0, 0))
    $g.FillPath($shadowBrush, $shadowPath)
    $shadowBrush.Dispose()
    $shadowPath.Dispose()

    $cardPath = New-RoundedRectPath $cardX $cardY $cardW $cardH 30
    $cardBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $g.FillPath($cardBrush, $cardPath)
    $cardBrush.Dispose()
    $cardPath.Dispose()

    # Composite real product JPEG centered with aspect ratio preserved
    if ($job.srcImage -and (Test-Path -LiteralPath $job.srcImage)) {
      $prodImg = [System.Drawing.Image]::FromFile($job.srcImage)
      try {
        $pad = 36
        $maxW = $cardW - ($pad * 2)
        $maxH = $cardH - ($pad * 2)
        $scale = [Math]::Min($maxW / [double]$prodImg.Width, $maxH / [double]$prodImg.Height)
        $drawW = [int][Math]::Round($prodImg.Width * $scale)
        $drawH = [int][Math]::Round($prodImg.Height * $scale)
        $drawX = [int]($cardX + ($cardW - $drawW) / 2)
        $drawY = [int]($cardY + ($cardH - $drawH) / 2)
        $g.DrawImage($prodImg, $drawX, $drawY, $drawW, $drawH)
      } finally {
        $prodImg.Dispose()
      }
    }

    # 4. Bold Product Title (wrapped cleanly, max 3 lines)
    $titleRect = New-Object System.Drawing.RectangleF(64, 892, 872, 185)
    $sfTitle = New-Object System.Drawing.StringFormat
    $sfTitle.Alignment = [System.Drawing.StringAlignment]::Center
    $sfTitle.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfTitle.Trimming = [System.Drawing.StringTrimming]::EllipsisWord
    $fontTitle = New-Object System.Drawing.Font('Segoe UI', 40, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $g.DrawString($job.title, $fontTitle, $whiteBrush, $titleRect, $sfTitle)
    $fontTitle.Dispose()
    $sfTitle.Dispose()

    # 5. Giant Green SGD Price Pill
    $pillW = 540; $pillH = 122
    $pillX = [int](($W - $pillW) / 2); $pillY = 1102
    $pillPath = New-RoundedRectPath $pillX $pillY $pillW $pillH 61
    $pillBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#10b981'))
    $g.FillPath($pillBrush, $pillPath)
    $pillPen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#6ee7b7'), 4)
    $g.DrawPath($pillPen, $pillPath)
    $pillBrush.Dispose()
    $pillPen.Dispose()
    $pillPath.Dispose()

    $fontPrice = New-Object System.Drawing.Font('Segoe UI', 60, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $priceRect = New-Object System.Drawing.RectangleF($pillX, $pillY, $pillW, $pillH)
    $g.DrawString($job.priceText, $fontPrice, $whiteBrush, $priceRect, $sfCenter)
    $fontPrice.Dispose()

    # 6. Bottom CTA Bar ("Check Live SG Price at auraequip.com ->")
    $ctaX = 76; $ctaY = 1266; $ctaW = 848; $ctaH = 92
    $ctaPath = New-RoundedRectPath $ctaX $ctaY $ctaW $ctaH 22
    $ctaBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#f8fafc'))
    $g.FillPath($ctaBrush, $ctaPath)
    $ctaBrush.Dispose()
    $ctaPath.Dispose()

    $darkBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#0f172a'))
    $fontCta = New-Object System.Drawing.Font('Segoe UI', 30, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $ctaRect = New-Object System.Drawing.RectangleF($ctaX, $ctaY, $ctaW, $ctaH)
    $g.DrawString('Check Live SG Price at auraequip.com ->', $fontCta, $darkBrush, $ctaRect, $sfCenter)
    $fontCta.Dispose()
    $darkBrush.Dispose()

    # Footer micro-line
    $subBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#cbd5e1'))
    $fontSub = New-Object System.Drawing.Font('Segoe UI', 21, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $subRect = New-Object System.Drawing.RectangleF(60, 1384, 880, 44)
    $g.DrawString($job.footerLine, $fontSub, $subBrush, $subRect, $sfCenter)
    $fontSub.Dispose()
    $subBrush.Dispose()

    $whiteBrush.Dispose()
    $sfCenter.Dispose()

    $bmp.Save($job.destImage, $jpegCodec, $encParams)
  } finally {
    $g.Dispose()
    $bmp.Dispose()
  }
}

$encParams.Dispose()
Write-Output "RENDERED_OK:$($jobs.Count)"
`;
}

function buildPinItemXml(store, entry, pinUrl, pinFileSize, pubDate) {
  const p = entry.product;
  const baseUrl = store.domain.replace(/\/+$/, '');
  const title = p.title || p.name || 'Curated Singapore Hardware';
  const priceLabel = `S$${p._price.toFixed(2)}`;
  const productUrl = `${baseUrl}/products/${p.slug}.html`;
  const rawDesc = p.rawDescription || p.shortDescription || p.description || '';
  const descClean = rawDesc ? `${String(rawDesc).slice(0, 260)} ` : '';
  const desc = `${descClean}${store.name} verified Amazon.sg Prime pick (${priceLabel}). Check live Singapore stock & full review at ${productUrl}`;

  return `    <item>
      <title>${xmlEscape(`${title} (${priceLabel} — ${store.name} Amazon.sg)`)}</title>
      <link>${xmlEscape(productUrl)}</link>
      <guid isPermaLink="true">${xmlEscape(productUrl)}</guid>
      <category>${xmlEscape(store.name)}</category>
      <pubDate>${pubDate}</pubDate>
      <description>${xmlEscape(desc)}</description>
      <enclosure url="${xmlEscape(pinUrl)}" length="${pinFileSize}" type="image/jpeg" />
      <media:content url="${xmlEscape(pinUrl)}" medium="image" type="image/jpeg" width="1000" height="1500" />
    </item>`;
}

function buildFeedXml({ title, link, description, selfUrl, itemsXml }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${xmlEscape(title)}</title>
    <link>${xmlEscape(link)}</link>
    <description>${xmlEscape(description)}</description>
    <language>en-sg</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${xmlEscape(selfUrl)}" rel="self" type="application/rss+xml" />
${itemsXml.join('\n')}
  </channel>
</rss>
`;
}

function runPinterestPins(filterId = null, storeRootOverride = null) {
  const rawTargets = filterId ? STORES.filter(s => s.id === filterId) : STORES;
  const targets = rawTargets.map(s => {
    if (filterId && storeRootOverride) return { ...s, dir: storeRootOverride };
    return s;
  });

  const renderJobs = [];
  const storeSelections = [];

  for (const store of targets) {
    const seedPath = path.join(store.dir, 'data', 'products-seed.json');
    const distDir = path.join(store.dir, 'dist');
    if (!fs.existsSync(seedPath) || !fs.existsSync(distDir)) continue;

    const products = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
    const top4 = selectTop4Skus(store, products);
    const pinsDir = path.join(distDir, 'assets', 'pins');
    fs.mkdirSync(pinsDir, { recursive: true });

    const baseUrl = store.domain.replace(/\/+$/, '');
    const domainHost = baseUrl.replace(/^https?:\/\//, '');

    const entries = top4.map(entry => {
      const p = entry.product;
      const pinFilename = `${p.slug}-pin.jpg`;
      const destImage = path.join(pinsDir, pinFilename);
      const pinUrl = `${baseUrl}/assets/pins/${pinFilename}`;
      const shortTitle = String(p.title || p.name || '').replace(/\s+/g, ' ').trim();
      const displayTitle = shortTitle.length > 86 ? `${shortTitle.slice(0, 83)}...` : shortTitle;

      renderJobs.push({
        srcImage: p._imgPath,
        destImage,
        badgeText: `${store.name.toUpperCase()}  •  AMAZON.SG PRIME`,
        tierLabel: `${entry.tier}  •  SINGAPORE VERIFIED`,
        title: displayTitle,
        priceText: `S$${p._price.toFixed(2)}`,
        footerLine: `${domainHost}  •  Verified In-Stock SGD Deal  •  tag=${AFFILIATE_TAG}`,
        accentHex: store.accentHex,
        gradTopHex: store.gradTopHex,
        gradBotHex: store.gradBotHex
      });

      return { ...entry, destImage, pinUrl, pinFilename };
    });

    storeSelections.push({ store, entries });
  }

  if (renderJobs.length === 0) {
    console.warn('[Pinterest Pins] No eligible SKUs found to render.');
    return { rendered: 0, feeds: 0 };
  }

  // Execute single batched PowerShell System.Drawing render pass
  const tmpDir = os.tmpdir();
  const stamp = `${Date.now()}-${process.pid}`;
  const manifestPath = path.join(tmpDir, `aura-pins-manifest-${stamp}.json`);
  const ps1Path = path.join(tmpDir, `aura-pins-render-${stamp}.ps1`);

  try {
    fs.writeFileSync(manifestPath, JSON.stringify(renderJobs, null, 2), 'utf8');
    fs.writeFileSync(ps1Path, buildPowerShellRendererScript(), 'utf8');
    const out = execFileSync(
      'powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1Path, '-ManifestPath', manifestPath],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    );
    if (!String(out).includes('RENDERED_OK')) {
      throw new Error(`Unexpected PowerShell output: ${out}`);
    }
  } finally {
    try { if (fs.existsSync(manifestPath)) fs.unlinkSync(manifestPath); } catch {}
    try { if (fs.existsSync(ps1Path)) fs.unlinkSync(ps1Path); } catch {}
  }

  // Build per-store pinterest-feed.xml and aggregate Master feed items
  const masterItems = [];
  let globalIdx = 0;

  for (const { store, entries } of storeSelections) {
    const baseUrl = store.domain.replace(/\/+$/, '');
    const storeItems = [];

    entries.forEach((entry, localIdx) => {
      const stat = fs.existsSync(entry.destImage) ? fs.statSync(entry.destImage) : { size: 0 };
      const pubDate = new Date(Date.now() - localIdx * 3600 * 1000).toUTCString();
      const masterPubDate = new Date(Date.now() - globalIdx * 1800 * 1000).toUTCString();
      globalIdx++;

      storeItems.push(buildPinItemXml(store, entry, entry.pinUrl, stat.size, pubDate));
      masterItems.push(buildPinItemXml(store, entry, entry.pinUrl, stat.size, masterPubDate));
    });

    const storeFeedXml = buildFeedXml({
      title: `${store.name} — Vertical Rich Pins (Amazon.sg Prime Deals)`,
      link: `${baseUrl}/`,
      description: `Vertical 2:3 Pinterest Rich Pins for top verified in-stock ${store.categoryTag} on Amazon.sg (${store.name}).`,
      selfUrl: `${baseUrl}/pinterest-feed.xml`,
      itemsXml: storeItems
    });

    fs.writeFileSync(path.join(store.dir, 'dist', 'pinterest-feed.xml'), storeFeedXml, 'utf8');
    console.log(` ✔ [Pinterest Pins] ${store.name}: ${entries.length} vertical 1000x1500 JPEGs + dist/pinterest-feed.xml`);
  }

  // Write Master pinterest-feed.xml when running across all stores
  if (!filterId && fs.existsSync(HUB_DIR)) {
    const masterXml = buildFeedXml({
      title: 'AuraEquip Singapore — Master Vertical Rich Pins Feed (All 6 Stores)',
      link: 'https://auraequip.com/',
      description: `Top ${masterItems.length} vertical 2:3 Singapore Amazon.sg Prime Rich Pins across CampTech, PureAir, BrewTech, PetTech, ErgoDesk & GlowDevice SG.`,
      selfUrl: 'https://auraequip.com/pinterest-feed.xml',
      itemsXml: masterItems
    });

    fs.writeFileSync(path.join(HUB_DIR, 'pinterest-feed.xml'), masterXml, 'utf8');
    const hubDist = path.join(HUB_DIR, 'dist');
    if (fs.existsSync(hubDist)) {
      fs.writeFileSync(path.join(hubDist, 'pinterest-feed.xml'), masterXml, 'utf8');
    }
    console.log(` ✔ [Master Pinterest RSS] Generated https://auraequip.com/pinterest-feed.xml (${masterItems.length} vertical Pins).`);
  }

  return { rendered: renderJobs.length, feeds: storeSelections.length };
}

if (require.main === module) {
  const filterId = process.argv[2] || null;
  const rootOverride = process.argv[3] || null;
  runPinterestPins(filterId, rootOverride);
}

module.exports = { runPinterestPins, selectTop4Skus };
