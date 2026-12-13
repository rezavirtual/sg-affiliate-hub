/**
 * AURA Sales Manager Agent — Automated Revenue, Conversion & Growth Auditor
 * Monitors all 6 AuraEquip Singapore storefronts against monthly sales targets,
 * diagnoses zero-revenue bottlenecks, and generates actionable growth reports.
 */

const fs = require('fs');
const path = require('path');

const AGENT_DIR = __dirname;
const TARGETS_PATH = path.join(AGENT_DIR, 'sales-targets.json');
const REPORTS_DIR = path.join(AGENT_DIR, 'reports');

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function countFiles(dirPath, ext = '.html') {
  try {
    if (!fs.existsSync(dirPath)) return 0;
    return fs.readdirSync(dirPath).filter(f => f.endsWith(ext)).length;
  } catch {
    return 0;
  }
}

function checkAffiliateTagsInHtml(distDir, tag) {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) return { hasIndex: false, taggedLinks: 0, untaggedAmazonLinks: 0 };
  const html = fs.readFileSync(indexPath, 'utf8');
  const amazonLinks = html.match(/https?:\/\/(?:www\.)?amazon\.sg\/[^"'\s<>]+/gi) || [];
  let taggedLinks = 0;
  let untaggedAmazonLinks = 0;
  for (const link of amazonLinks) {
    if (link.includes(`tag=${tag}`)) taggedLinks++;
    else untaggedAmazonLinks++;
  }
  return {
    hasIndex: true,
    hasSitemap: fs.existsSync(path.join(distDir, 'sitemap.xml')),
    hasRobots: fs.existsSync(path.join(distDir, 'robots.txt')),
    hasJsonLd: html.includes('application/ld+json'),
    hasOpenGraph: html.includes('og:title'),
    taggedLinks,
    untaggedAmazonLinks
  };
}

function auditStore(store, tag) {
  const products = readJsonSafe(path.join(store.dir, 'data', 'products-seed.json')) || [];
  const metrics = readJsonSafe(path.join(store.dir, 'data', 'affiliate-metrics.json'));
  const distDir = path.join(store.dir, 'dist');
  const seo = checkAffiliateTagsInHtml(distDir, tag);

  const trackedOrders = metrics?.summary?.totalOrders ?? 0;
  const trackedClicks = metrics?.summary?.totalClicks ?? 0;
  const trackedCommSgd = metrics?.summary?.totalCommissionSgd ?? 0;
  const skuCount = Array.isArray(products) ? products.length : 0;
  const productPages = countFiles(path.join(distDir, 'products'), '.html');
  const guidePages = countFiles(path.join(distDir, 'guides'), '.html');

  // Identify top 3 highest-commission anchor products & cookie triggers (prioritizing verified in-stock SKUs)
  const rankedProducts = (Array.isArray(products) ? products : [])
    .map(p => {
      const price = Number(p.priceSgd || p.price || 0);
      const estComm = Number((price * store.commAvgPct).toFixed(2));
      return {
        asin: p.asin || '',
        title: p.title || p.name || 'Unknown',
        priceSgd: price,
        estCommSgd: estComm,
        slug: p.slug || '',
        inStock: p.inStock !== false
      };
    })
    .filter(p => p.priceSgd > 0)
    .sort((a, b) => b.estCommSgd - a.estCommSgd);

  const inStockRanked = rankedProducts.filter(p => p.inStock);
  const inStockCount = inStockRanked.length;
  const inStockPct = skuCount > 0 ? Number(((inStockCount / skuCount) * 100).toFixed(1)) : 0;

  const anchorPool = inStockRanked.length >= 3 ? inStockRanked : [...inStockRanked, ...rankedProducts.filter(p => !p.inStock)];
  const topAnchors = anchorPool.slice(0, 3);

  const inStockTriggers = inStockRanked.filter(p => p.priceSgd >= 20 && p.priceSgd <= 65);
  const allTriggers = rankedProducts.filter(p => p.priceSgd >= 20 && p.priceSgd <= 65);
  const triggerPool = inStockTriggers.length > 0 ? inStockTriggers : allTriggers;
  const cookieTriggers = triggerPool.slice(0, 2);

  const issues = [];
  if (trackedOrders === 0) issues.push('ZERO_REVENUE: 0 orders tracked');
  if (trackedClicks === 0) issues.push('ZERO_TRAFFIC: 0 affiliate clicks tracked');
  if (!seo.hasSitemap) issues.push('MISSING_SITEMAP: dist/sitemap.xml not found');
  if (!seo.hasRobots) issues.push('MISSING_ROBOTS: dist/robots.txt not found');
  if (!seo.hasJsonLd) issues.push('MISSING_SCHEMA: No JSON-LD structured data on homepage');
  if (seo.untaggedAmazonLinks > 0) issues.push(`UNTAGGED_LINKS: ${seo.untaggedAmazonLinks} Amazon links missing tag=${tag}`);
  if (guidePages < 3) issues.push(`LOW_SEO_CONTENT: Only ${guidePages} buyer guides`);
  if (skuCount > 0 && inStockPct < 50) issues.push(`LOW_STOCK_COVERAGE: ${inStockCount}/${skuCount} (${inStockPct}%) SKUs in stock`);

  return {
    id: store.id,
    name: store.name,
    domain: store.domain,
    skuCount,
    inStockCount,
    inStockPct,
    productPages,
    guidePages,
    trackedClicks,
    trackedOrders,
    trackedCommSgd,
    targetMonthlyOrders: store.targetMonthlyOrders,
    targetMonthlyCommSgd: store.targetMonthlyCommSgd,
    gapOrders: Math.max(0, store.targetMonthlyOrders - trackedOrders),
    gapCommSgd: Number(Math.max(0, store.targetMonthlyCommSgd - trackedCommSgd).toFixed(2)),
    seo,
    topAnchors,
    cookieTriggers,
    issues
  };
}

function main() {
  if (!fs.existsSync(REPORTS_DIR)) fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const config = readJsonSafe(TARGETS_PATH);
  if (!config) {
    console.error('Failed to load sales-targets.json');
    process.exit(1);
  }

  const storeAudits = config.stores.map(s => auditStore(s, config.associateTag));
  const totalOrders = storeAudits.reduce((sum, s) => sum + s.trackedOrders, 0);
  const totalClicks = storeAudits.reduce((sum, s) => sum + s.trackedClicks, 0);
  const totalCommSgd = Number(storeAudits.reduce((sum, s) => sum + s.trackedCommSgd, 0).toFixed(2));
  const totalSkus = storeAudits.reduce((sum, s) => sum + s.skuCount, 0);
  const totalGuides = storeAudits.reduce((sum, s) => sum + s.guidePages, 0);
  const revenueStatus = totalCommSgd === 0 ? 'CRITICAL_ZERO_REVENUE' :
    totalCommSgd < config.monthlyTargetCommissionSgd ? 'BELOW_TARGET' : 'ON_TARGET';

  const report = {
    generatedAt: new Date().toISOString(),
    networkName: config.networkName,
    associateTag: config.associateTag,
    revenueStatus,
    summary: {
      totalSkus,
      totalGuides,
      totalClicks,
      totalOrders,
      activationMilestoneOrders: config.activationMilestoneOrders,
      ordersNeededForActivation: Math.max(0, config.activationMilestoneOrders - totalOrders),
      totalCommSgd,
      monthlyTargetCommissionSgd: config.monthlyTargetCommissionSgd,
      monthlyTargetOrders: config.monthlyTargetOrders,
      targetAttainmentPct: Number(((totalCommSgd / config.monthlyTargetCommissionSgd) * 100).toFixed(2))
    },
    stores: storeAudits
  };

  const outJson = path.join(REPORTS_DIR, 'latest-sales-audit.json');
  fs.writeFileSync(outJson, JSON.stringify(report, null, 2), 'utf8');

  console.log(`=== AURA SALES MANAGER AUDIT (${report.generatedAt}) ===`);
  console.log(`Status: ${revenueStatus} | Revenue: S$${totalCommSgd.toFixed(2)} / S$${config.monthlyTargetCommissionSgd} (${report.summary.targetAttainmentPct}%)`);
  console.log(`Orders: ${totalOrders} / ${config.monthlyTargetOrders} (Activation Milestone: ${totalOrders}/${config.activationMilestoneOrders})`);
  console.log(`Catalog: ${totalSkus} SKUs, ${totalGuides} SEO Buyer Guides across ${storeAudits.length} stores`);
  for (const s of storeAudits) {
    console.log(` - ${s.name}: ${s.skuCount} SKUs | ${s.guidePages} guides | S$${s.trackedCommSgd.toFixed(2)} / S$${s.targetMonthlyCommSgd} | Issues: ${s.issues.length}`);
  }
  console.log(`Saved audit report to: ${outJson}`);
}

main();
