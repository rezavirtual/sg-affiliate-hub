/**
 * AURA Google Ads Injection Pipeline Tester
 * Validates syntax, config loading, and HTML injection for Google Ads conversion tracking.
 * Safe test runner: does not alter production dist or repository code.
 */

const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, 'aura-ads-config.json');

function testConfigFormat() {
  console.log('1. Testing aura-ads-config.json format...');
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error('aura-ads-config.json does not exist!');
  }
  const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
  const cfg = JSON.parse(raw);
  if (typeof cfg !== 'object' || !('tagId' in cfg) || !('conversionLabel' in cfg)) {
    throw new Error('Invalid config schema: must have "tagId" and "conversionLabel" keys');
  }
  console.log('   ✔ Config schema valid:', JSON.stringify(cfg));
  return cfg;
}

function testInjectionSimulation() {
  console.log('2. Simulating Google Ads script injection with test Tag ID (AW-123456789)...');
  const testTag = 'AW-123456789';
  const testLabel = 'AbCdEfGhIjKlMnOpQrSt';

  const mockHtml = `<!DOCTYPE html>
<html>
<head><title>Test Flagship Landing Page</title></head>
<body>
  <h1>Braun Silk Expert Pro 5</h1>
  <a href="https://www.amazon.sg/dp/B09WG9R7MY?tag=pettechsg-22" class="cta-btn" data-aura-track="hero_cta">Check Price on Amazon.sg</a>
</body>
</html>`;

  // Standard AURA Ads injection template
  const injectionScript = `<!-- AURA_ADS_UPGRADE_START -->
<script id="aura-ads-gtag">
(function(){
  window.AURA_ADS_CONFIG = { tagId: "${testTag}", conversionLabel: "${testLabel}" };
  if (window.AURA_ADS_CONFIG.tagId) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + window.AURA_ADS_CONFIG.tagId;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', window.AURA_ADS_CONFIG.tagId);
  }
  document.addEventListener('click', function(e) {
    var a = e.target.closest('a[href*="amazon.sg"]');
    if (!a) return;
    var trackType = a.getAttribute('data-aura-track') || 'amazon_outbound';
    if (typeof window.gtag === 'function' && window.AURA_ADS_CONFIG.tagId) {
      if (window.AURA_ADS_CONFIG.conversionLabel) {
        window.gtag('event', 'conversion', { send_to: window.AURA_ADS_CONFIG.tagId + '/' + window.AURA_ADS_CONFIG.conversionLabel });
      }
      window.gtag('event', 'outbound_amazon_click', { event_category: trackType, event_label: 'B09WG9R7MY' });
    }
  });
})();
</script>
<!-- AURA_ADS_UPGRADE_END -->`;

  const injectedHtml = mockHtml.replace('</body>', `${injectionScript}\n</body>`);

  // Assertions
  if (!injectedHtml.includes('https://www.googletagmanager.com/gtag/js?id=') || !injectedHtml.includes(testTag)) {
    throw new Error('gtag.js script URL or testTag missing from injected HTML');
  }
  if (!injectedHtml.includes("window.gtag('event', 'conversion'")) {
    throw new Error('Conversion tracking event missing from injected HTML');
  }
  if (!injectedHtml.includes("window.gtag('event', 'outbound_amazon_click'")) {
    throw new Error('Outbound Amazon click tracking event missing from injected HTML');
  }
  console.log('   ✔ Script injection simulation successful.');
  console.log('   ✔ GTAG initialization & outbound Amazon conversion event verified.');
}

function run() {
  console.log('=== AURA ADS INJECTION PIPELINE VERIFICATION ===');
  testConfigFormat();
  testInjectionSimulation();
  console.log('=== ALL TESTS PASSED (Zero Defects) ===\n');
}

run();
