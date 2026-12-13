# AURA Network — Exposure & Traffic Growth Playbook (Singapore)

**Created:** 2026-11-29 | **Owner:** AURA Sales Manager Agent  
**Network:** `auraequip.com` + 6 Subdomain Storefronts (`camp`, `air`, `brew`, `pet`, `ergo`, `glow.auraequip.com`)  
**Goal:** Scale from `0` clicks/mo → **6,000+ monthly Amazon.sg clicks** (**210 orders/mo**, **S$3,547/mo** commission)

---

## 1. Search Engine Discovery (Google + Bing + IndexNow Automation)

### A. Google Search Console (1-Step Domain Property Trick)
Instead of verifying 7 sites separately, add **1 single Domain Property** for `auraequip.com` in Google Search Console:
1. Go to [Google Search Console](https://search.google.com/search-console) → **Add Property** → choose **Domain** → enter `auraequip.com`.
2. Add the single `TXT` verification record in your DNS provider (Cloudflare / Namecheap / GoDaddy).
3. That **one verification** automatically covers `auraequip.com` AND all 6 subdomains (`camp`, `air`, `brew`, `pet`, `ergo`, `glow.auraequip.com`)!
4. Submit all 7 sitemaps inside GSC:
   - `https://auraequip.com/sitemap.xml`
   - `https://camp.auraequip.com/sitemap.xml`
   - `https://air.auraequip.com/sitemap.xml`
   - `https://brew.auraequip.com/sitemap.xml`
   - `https://pet.auraequip.com/sitemap.xml`
   - `https://ergo.auraequip.com/sitemap.xml`
   - `https://glow.auraequip.com/sitemap.xml`

### B. Bing Webmaster Tools + Copilot Search (2-Minute Auto-Import)
1. Go to [Bing Webmaster Tools](https://www.bing.com/webmasters) → **Import from Google Search Console** (zero extra DNS work).
2. Bing + Microsoft Edge + Copilot Search now directly trust our IndexNow key (`a8f3b2c1d9e447a591e2b6c738e8cb99.txt`, live on all 7 domains).

### C. Automated IndexNow on Every Rebuild
Whenever new SKUs or guides are added, run:
```powershell
C:\AI\SG-Affiliate-Hub\node.cmd C:\AI\SG-Affiliate-Hub\agents\sales-manager\ping-indexnow.js
```
This reads all 7 live `sitemap.xml` files and batch-submits every URL to `https://api.indexnow.org/indexnow` in ~3 seconds.

---

## 2. Cross-Store Internal Linking (Live Across All 6 Storefronts)

Every storefront homepage now includes the **"More from AuraEquip Singapore Network"** cross-link bar (`#aura-network-crosslinks`) linking to all 5 sibling niches + the master `auraequip.com` hub.
- **SEO Benefit:** Passes internal PageRank / authority from any viral or ranking store (e.g., `air.auraequip.com` during haze/monsoon) directly to the other 5 subdomains.
- **Revenue Benefit:** A BTO homeowner visiting `air.auraequip.com` for a dehumidifier naturally clicks through to `ergo.auraequip.com` (standing desk) or `brew.auraequip.com` (home espresso).

---

## 3. Automated RSS → Pinterest Rich Pins, Flipboard & Social Syndication

All 6 storefronts now serve valid **RSS 2.0 feeds** with SGD pricing and product images:
- `https://camp.auraequip.com/feed.xml` (40 items)
- `https://air.auraequip.com/feed.xml` (14 items)
- `https://brew.auraequip.com/feed.xml` (17 items)
- `https://pet.auraequip.com/feed.xml` (13 items)
- `https://ergo.auraequip.com/feed.xml` (14 items)
- `https://glow.auraequip.com/feed.xml` (14 items)

**Regenerate anytime:**
```powershell
C:\AI\SG-Affiliate-Hub\node.cmd C:\AI\SG-Affiliate-Hub\agents\sales-manager\generate-rss-feeds.js
```

### Zero-Cost Auto-Distribution Setup (15 Minutes One-Time)
1. **Pinterest Business Account (Auto-Publish from RSS):**
   - Claim `auraequip.com` in Pinterest Settings → **Claimed Accounts** → **Auto-Publish from RSS**.
   - Connect all 6 `feed.xml` URLs to 6 themed Singapore boards (*SG Home & BTO Mold Defense*, *SG Home Barista Setup*, *SG WFH Ergonomic Desks*, *SG Smart Pet Gear*, *SG Camping & Outdoor*, *SG At-Home Beauty Tech*).
   - Every time you add a new SKU and regenerate `feed.xml`, Pinterest automatically creates a clickable Pin with image + SGD price linking back to your store!
2. **Flipboard / Buffer / IFTTT / Make.com:**
   - Plug the 6 `feed.xml` URLs into IFTTT or Make.com (free tier) to auto-post 1 product/day to Facebook Page, X/Twitter, and Flipboard magazines.

---

## 4. Automated Telegram Deal Broadcaster (`@PetTechRezaBot`)

We built a ready-to-run broadcaster at:
`C:\AI\SG-Affiliate-Hub\agents\sales-manager\telegram-deal-broadcaster.js`

- **Default Safe Preview (Dry-Run):**
  ```powershell
  C:\AI\SG-Affiliate-Hub\node.cmd C:\AI\SG-Affiliate-Hub\agents\sales-manager\telegram-deal-broadcaster.js
  ```
- **Live Send (Under-S$65 Cookie-Trigger Picks):**
  ```powershell
  C:\AI\SG-Affiliate-Hub\node.cmd C:\AI\SG-Affiliate-Hub\agents\sales-manager\telegram-deal-broadcaster.js --send
  ```
- **Live Send (High-Commission Flagship Anchors):**
  ```powershell
  C:\AI\SG-Affiliate-Hub\node.cmd C:\AI\SG-Affiliate-Hub\agents\sales-manager\telegram-deal-broadcaster.js --mode=anchors --send
  ```

**Growth Tip:** Create a public Telegram channel (e.g., `@AuraEquipSGDeals`) and add `@PetTechRezaBot` as channel admin so every automated broadcast reaches public subscribers + can be forwarded into SG BTO/pet/coffee group chats.

---

## 5. High-Intent Singapore Communities (Fastest Path to First 3 Sales & Beyond)

| Platform | Target SG Sub-Community | Best AuraEquip Niche | Winning Content Format |
|---|---|---|---|
| **HardwareZone (HWZ)** | `Home & Deco` | PureAir SG, ErgoDesk SG, BrewTech SG | Honest spec breakdown + real HDB/BTO room size math (avoiding hype) |
| **HardwareZone (HWZ)** | `PC Clinics` / `PC Systems` | ErgoDesk SG | Under-S$550 compact BTO WFH desk + monitor arm setup |
| **Reddit** | `r/askSingapore`, `r/singapore` | PureAir SG, PetTech SG, ErgoDesk SG | Value-first PSA or direct helpful answer to active buyer questions |
| **Reddit** | `r/SingaporeCoffee` | BrewTech SG | Compact countertop 20-bar espresso + USB-C burr grinder comparison |
| **Lemon8 (SG)** | `#HomeDecor`, `#BTO`, `#BeautySG`, `#DeskSetup` | GlowDevice SG, PureAir SG, ErgoDesk SG | Carousel photo posts ("5 Amazon.sg BTO upgrades under S$55") — **Lemon8 has massive organic reach in Singapore!** |
| **Seedly** | Personal Finance / Smart Spending | BrewTech SG, GlowDevice SG | ROI math ("S$7 daily iced latte vs home espresso", "S$1,200 IPL salon vs S$280 Sapphire IPL") |
| **TikTok / IG Reels** | `#sgtiktok`, `#bto`, `#sgcats`, `#sghome` | All 6 stores | 25–30s problem/solution clips pointing to `auraequip.com` link-in-bio |

---

## 6. Weekly Exposure & Conversion Rhythm (30 Mins / Week)

1. **Monday:** Run `sales-manager-agent.js` to check clicks/orders/commission vs target.
2. **Tuesday:** Publish 1 value-first post on HWZ or Reddit (`r/askSingapore` / `r/SingaporeCoffee`) using `distribution-pack-week1.md`.
3. **Thursday:** Publish 1 Lemon8 carousel + 1 TikTok/Reel short-form clip featuring a S$25–S$65 cookie-trigger SKU.
4. **Saturday:** Run `telegram-deal-broadcaster.js --send` to push weekend Amazon.sg Prime picks.
5. **On Any Site Update:** Run `generate-rss-feeds.js` → `deploy-all-7.js` → `ping-indexnow.js`.
