/**
 * AURA Telegram Deal Broadcaster
 * Formats high-converting SGD deal cards from latest-sales-audit.json for @PetTechRezaBot.
 * Defaults to --dry-run so it never sends unprompted messages.
 * Usage:
 *   node telegram-deal-broadcaster.js             (dry-run preview)
 *   node telegram-deal-broadcaster.js --send      (live send via Telegram Bot API)
 *   node telegram-deal-broadcaster.js --mode=anchors --send
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const AUDIT_PATH = path.join(__dirname, 'reports', 'latest-sales-audit.json');
const ENV_CANDIDATES = [
  'C:\\AI\\PureAir-SG\\.env',
  'C:\\AI\\Amazon\\.env',
  'C:\\AI\\BrewTech-SG\\.env'
];

function loadTelegramEnv() {
  const env = {};
  for (const envFile of ENV_CANDIDATES) {
    if (!fs.existsSync(envFile)) continue;
    const lines = fs.readFileSync(envFile, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx === -1) continue;
      const k = trimmed.slice(0, idx).trim();
      const v = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
      if ((k === 'TELEGRAM_BOT_TOKEN' || k === 'TELEGRAM_CHAT_ID') && v && !env[k]) {
        env[k] = v;
      }
    }
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) break;
  }
  return env;
}

function sendTelegramMessage(token, chatId, text) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: false
    });

    const req = https.request({
      hostname: 'api.telegram.org',
      path: `/bot${token}/sendMessage`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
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

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function main() {
  const args = process.argv.slice(2);
  const liveSend = args.includes('--send');
  const modeArg = args.find(a => a.startsWith('--mode='));
  const mode = modeArg ? modeArg.split('=')[1] : 'triggers'; // 'triggers' or 'anchors'

  if (!fs.existsSync(AUDIT_PATH)) {
    console.error('Missing latest-sales-audit.json. Run sales-manager-agent.js first.');
    process.exit(1);
  }

  const audit = JSON.parse(fs.readFileSync(AUDIT_PATH, 'utf8'));
  const picks = [];

  for (const store of audit.stores) {
    const list = mode === 'anchors' ? store.topAnchors : store.cookieTriggers;
    if (Array.isArray(list) && list.length > 0) {
      const item = list[0];
      picks.push({
        storeName: store.name,
        domain: store.domain.replace(/\/+$/, ''),
        title: item.title,
        priceSgd: item.priceSgd,
        estCommSgd: item.estCommSgd,
        slug: item.slug
      });
    }
  }

  const header = mode === 'anchors'
    ? '🏆 <b>AuraEquip SG — Top Flagship Picks (Amazon.sg Prime)</b>'
    : '⚡ <b>AuraEquip SG — Top Smart Home & Tech Picks Under S$65</b>';

  const lines = picks.map((p, i) => {
    const url = `${p.domain}/products/${p.slug}.html`;
    return `${i + 1}. <b>${escapeHtml(p.storeName)}</b>: ${escapeHtml(p.title)}\n   💰 <b>S$${p.priceSgd.toFixed(2)}</b> • <a href="${url}">Check Live SG Price &rarr;</a>`;
  });

  const message = `${header}\n\n${lines.join('\n\n')}\n\n🇸🇬 Curated for Singapore homes &bull; <a href="https://auraequip.com/">Browse All 6 Stores</a>\n<i>Disclosure: As an Amazon Associate (pettechsg-22), we earn from qualifying purchases.</i>`;

  const tgEnv = loadTelegramEnv();
  const hasCreds = Boolean(tgEnv.TELEGRAM_BOT_TOKEN && tgEnv.TELEGRAM_CHAT_ID);

  if (!liveSend) {
    console.log('=== TELEGRAM DEAL BROADCASTER [DRY-RUN MODE] ===');
    console.log(`Credentials configured in .env: ${hasCreds ? 'YES' : 'NO'}`);
    console.log(`Mode: ${mode} | Picks included: ${picks.length}\n`);
    console.log(message);
    console.log('\nTo send live to Telegram, run with: --send');
    return;
  }

  if (!hasCreds) {
    console.error('✖ Cannot send: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing from .env');
    process.exit(1);
  }

  const res = await sendTelegramMessage(tgEnv.TELEGRAM_BOT_TOKEN, tgEnv.TELEGRAM_CHAT_ID, message);
  if (res.statusCode === 200) {
    console.log('✔ Telegram deal broadcast sent successfully!');
  } else {
    console.error(`✖ Telegram API returned HTTP ${res.statusCode}`);
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
