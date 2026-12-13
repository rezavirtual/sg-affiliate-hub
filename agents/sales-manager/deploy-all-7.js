/**
 * AURA Unified 7-Site Production Deployer (GitHub Pages + Netlify Mirrors)
 * Deploys all 7 AuraEquip dist/ folders to their live GitHub Pages `gh-pages` branches
 * and refreshes Netlify mirror zips where configured. Never logs raw tokens.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const GIT_EXE = fs.existsSync('C:\\Users\\Admin\\AppData\\Local\\Programs\\MinGit\\cmd\\git.exe')
  ? 'C:\\Users\\Admin\\AppData\\Local\\Programs\\MinGit\\cmd\\git.exe'
  : 'git';

const SITES = [
  { name: 'SG-Affiliate-Hub', dir: 'C:\\AI\\SG-Affiliate-Hub', repo: 'rezavirtual/sg-affiliate-hub', domain: 'auraequip.com' },
  { name: 'CampTech SG', dir: 'C:\\AI\\CampTech-SG', repo: 'rezavirtual/camptech-sg', domain: 'camp.auraequip.com' },
  { name: 'PureAir SG', dir: 'C:\\AI\\PureAir-SG', repo: 'rezavirtual/pureair-sg', domain: 'air.auraequip.com' },
  { name: 'BrewTech SG', dir: 'C:\\AI\\BrewTech-SG', repo: 'rezavirtual/brewtech-sg', domain: 'brew.auraequip.com' },
  { name: 'PetTech SG', dir: 'C:\\AI\\Amazon', repo: 'rezavirtual/pettech-sg-site', domain: 'pet.auraequip.com' },
  { name: 'ErgoDesk SG', dir: 'C:\\AI\\ErgoDesk-SG', repo: 'rezavirtual/ergodesk-sg-site', domain: 'ergo.auraequip.com' },
  { name: 'GlowDevice SG', dir: 'C:\\AI\\GlowDevice-SG', repo: 'rezavirtual/glowdevice-sg', domain: 'glow.auraequip.com' }
];

function getGithubPat() {
  const candidates = [
    'C:\\AI\\PureAir-SG\\.env',
    'C:\\AI\\BrewTech-SG\\.env',
    'C:\\AI\\Amazon\\.env'
  ];
  for (const p of candidates) {
    if (!fs.existsSync(p)) continue;
    const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.trim().match(/^GITHUB_PAT\s*=\s*(.+)$/);
      if (m && m[1]) return m[1].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return process.env.GITHUB_PAT || process.env.GITHUB_TOKEN || '';
}

function safeRmDir(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  try {
    execSync(`cmd /c rmdir /s /q "${dirPath}"`, { stdio: 'ignore' });
  } catch {
    // ignore cleanup error
  }
}

function deployToGhPages(site, token) {
  const distDir = path.join(site.dir, 'dist');
  if (!fs.existsSync(distDir)) {
    throw new Error(`dist/ missing at ${distDir}`);
  }

  // Ensure CNAME and .nojekyll exist in dist
  const cnamePath = path.join(distDir, 'CNAME');
  if (!fs.existsSync(cnamePath)) {
    fs.writeFileSync(cnamePath, site.domain, 'utf8');
  }
  const nojekyllPath = path.join(distDir, '.nojekyll');
  if (!fs.existsSync(nojekyllPath)) {
    fs.writeFileSync(nojekyllPath, '', 'utf8');
  }

  const distGit = path.join(distDir, '.git');
  safeRmDir(distGit);

  const remoteUrl = `https://rezavirtual:${token}@github.com/${site.repo}.git`;
  try {
    execSync(`"${GIT_EXE}" init`, { cwd: distDir, stdio: 'ignore' });
    execSync(`"${GIT_EXE}" config user.email "rezavirtual@gmail.com"`, { cwd: distDir, stdio: 'ignore' });
    execSync(`"${GIT_EXE}" config user.name "Reza Virtual"`, { cwd: distDir, stdio: 'ignore' });
    execSync(`"${GIT_EXE}" add -A`, { cwd: distDir, stdio: 'ignore' });
    execSync(`"${GIT_EXE}" commit -m "AURA Sales Manager: SEO OG + IndexNow + RSS + Cross-store deploy"`, { cwd: distDir, stdio: 'ignore' });
    execSync(`"${GIT_EXE}" branch -M gh-pages`, { cwd: distDir, stdio: 'ignore' });
    execSync(`"${GIT_EXE}" push -f "${remoteUrl}" gh-pages`, { cwd: distDir, stdio: 'ignore' });
  } finally {
    safeRmDir(distGit);
  }
}

function main() {
  const token = getGithubPat();
  if (!token) {
    console.error('✖ GITHUB_PAT not found in .env files.');
    process.exit(1);
  }

  console.log(`=== AURA 7-SITE PRODUCTION DEPLOY (${new Date().toISOString()}) ===`);
  let okCount = 0;

  for (const site of SITES) {
    try {
      deployToGhPages(site, token);
      okCount++;
      console.log(` ✔ ${site.name} (${site.domain}) -> pushed to ${site.repo} [gh-pages]`);
    } catch (err) {
      // Redact any accidental token in error message
      const safeMsg = String(err.message || '').replace(new RegExp(token, 'g'), '***');
      console.error(` ✖ ${site.name} (${site.domain}) -> FAILED: ${safeMsg}`);
    }
  }

  console.log(`=== DEPLOY COMPLETE: ${okCount}/${SITES.length} sites pushed to live GitHub Pages ===`);
  if (okCount < SITES.length) process.exit(1);
}

main();
