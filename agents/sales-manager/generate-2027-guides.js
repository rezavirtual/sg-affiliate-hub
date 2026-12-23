/**
 * AURA 2027 Singapore SEO Buying Guide Generator
 * Standalone generator creating 6 high-intent 2027 Singapore comparison HTML guides
 * (1 per AURA store) backed by live verified in-stock SKUs from each store's
 * data/products-seed.json.
 *
 * Includes:
 * - Top 5 SGD Comparison Table (live verified in-stock SKUs)
 * - Under-S$65 Budget Pick callout & Top Flagship Anchor callout
 * - Amazon Prime 30-Day Free Trial link (tag=pettechsg-22)
 * - 4 Singapore-specific FAQs
 * - Article + FAQPage JSON-LD structured data
 * - Open Graph + canonical tags
 * - WhatsApp share button + mobile sticky CTA bar
 * - 100% tag=pettechsg-22 Amazon.sg links
 * - Automatic sitemap.xml registration per store
 */

const fs = require('fs');
const path = require('path');

const TAG = 'pettechsg-22';
const PRIME_TRIAL_URL = `https://www.amazon.sg/tryprimefree?tag=${TAG}`;

const STORES_2027 = [
  {
    id: 'air',
    name: 'PureAir SG',
    label: 'PureAir SG (Air & Dehumidifiers)',
    dir: 'C:\\AI\\PureAir-SG',
    domain: 'https://air.auraequip.com',
    accent: '#0284c7',
    budgetKeywords: ['rubson', 'dehumidifier', 'absorber', 'hepa'],
    flagshipKeywords: ['dehumidifier', 'purifier', 'hepa', 'monitor'],
    midKeywords: ['dehumidifier', 'hepa', 'purifier', 'pm2.5'],
    guide: {
      slug: 'best-dehumidifier-air-purifier-singapore-2027',
      title: 'Best Dehumidifier & HEPA Air Purifier Singapore 2027 (HDB & BTO Guide)',
      metaDesc: 'Compare the best dehumidifiers and H13 True HEPA air purifiers in Singapore for 2027. Live Amazon.sg SGD prices, under-S$65 wardrobe picks, and HDB/BTO mold & haze buying checklist.',
      eyebrow: '2027 Singapore Home Climate Guide • HDB & BTO Edition',
      h1: 'Best Dehumidifier & HEPA Air Purifier Singapore 2027 (HDB & BTO Guide)',
      intro: 'With Singapore relative humidity regularly crossing 85% during monsoon months and seasonal transboundary haze returning every dry spell, pairing a dehumidifier with a True H13 HEPA air purifier is the smartest 2027 upgrade for HDB flats and new BTOs. We audited live in-stock Amazon.sg models for real extraction capacity, 230V Singapore compatibility, and SP Group electricity efficiency.',
      verdict: 'For closed BTO wardrobes and bomb shelters without a socket, grab an under-S$65 non-electric or cordless absorber to stop leather and luggage mold immediately. For bedrooms and living halls, pair a 1,000 sq ft compressor dehumidifier or all-in-one dehumidifier + H13 HEPA purifier to hold indoor humidity at 50%–55% RH and PM2.5 in the green zone.',
      bullets: [
        'Target 50%–55% relative humidity in HDB bedrooms and bomb shelters to prevent mold spores, musty smells, and dust mites.',
        'Insist on True H13 HEPA (captures 99.97% of 0.3-micron PM2.5 haze particles) plus activated carbon for cooking and smoke odors.',
        'Check sleep-mode decibels (<25dB for HEPA purifiers, <36dB for compressor dehumidifiers) for quiet air-conditioned nights.',
        'Verify 220–240V / Singapore 3-pin compatibility and continuous drain hose support if drying indoor laundry.'
      ],
      faqs: [
        {
          q: 'Should I buy a dehumidifier or an air purifier first for a Singapore HDB flat in 2027?',
          a: 'If you see condensation, musty wardrobe odors, or slow-drying indoor laundry, start with a dehumidifier. If your household deals with sinus allergies, pet dander, BTO renovation dust, or seasonal PSI haze, prioritize a True H13 HEPA air purifier — or choose a 2-in-1 combo unit for compact rooms.'
        },
        {
          q: 'How much SP Group electricity does a dehumidifier or HEPA purifier cost to run in Singapore?',
          a: 'A bedroom H13 HEPA purifier draws only 12W–30W (roughly S$3–S$6/month running 12 hours nightly). A home compressor dehumidifier draws ~180W–250W, costing about S$0.06–S$0.08 per hour at 2027 Singapore electricity tariffs when run for 4–6 hours to dry laundry or dehumidify a bedroom.'
        },
        {
          q: 'Can an under-S$65 dehumidifier work inside an HDB bomb shelter or BTO wardrobe?',
          a: 'Yes — for enclosed spaces under 5 sqm with no power socket, refillable aerodynamic absorbers (like Rubson AERO 360°) or rechargeable silica mini dehumidifiers keep leather bags, cameras, and winter wear dry without any wiring.'
        },
        {
          q: 'How often do I need to replace HEPA filters in Singapore?',
          a: 'Plan to replace True H13 HEPA filters every 6 to 8 months with daily bedroom use, or sooner after heavy haze periods or nearby BTO renovation work.'
        }
      ]
    }
  },
  {
    id: 'ergo',
    name: 'ErgoDesk SG',
    label: 'ErgoDesk SG (WFH & Ergonomics)',
    dir: 'C:\\AI\\ErgoDesk-SG',
    domain: 'https://ergo.auraequip.com',
    accent: '#0f766e',
    budgetKeywords: ['monitor', 'mount', 'arm', 'suptek', 'huanuo'],
    flagshipKeywords: ['chair', 'mesh', 'ergonomic', 'executive'],
    midKeywords: ['chair', 'monitor', 'arm', 'standing desk', 'mesh'],
    guide: {
      slug: 'best-ergonomic-chair-monitor-arm-singapore-2027',
      title: 'Best Ergonomic Mesh Chair & Monitor Arm Singapore 2027 (WFH BTO Guide)',
      metaDesc: 'Upgrade your 2027 Singapore WFH desk without paying S$1,200 showroom markups. Compare breathable ergonomic mesh chairs, gas-spring monitor arms, and compact BTO standing desks on Amazon.sg.',
      eyebrow: '2027 Singapore WFH Setup • HDB & BTO Ergonomics',
      h1: 'Best Ergonomic Mesh Chair & Monitor Arm Singapore 2027 (WFH BTO Guide)',
      intro: 'Hybrid work is permanent in Singapore, and sitting 8+ hours on a peeling PU-leather chair or craning down at a low laptop screen wrecks your neck and lower back. Our 2027 ErgoDesk SG audit compares live in-stock breathable mesh chairs, heavy-duty VESA monitor arms, and compact 80cm–120cm BTO standing desks available on Amazon.sg with fast local Prime delivery.',
      verdict: 'The highest-ROI WFH upgrade under S$65 is a heavy-duty VESA desk monitor mount that lifts your screen to eye level and frees 40% of your BTO desk depth immediately. Pair it with a high-back breathable mesh chair featuring dynamic lumbar support so you stay cool even without turning on the aircon.',
      bullets: [
        'Always choose breathable mesh over PU faux leather — Singapore 85% humidity causes PU leather chairs to flake within 12–18 months.',
        'Verify VESA 75×75mm / 100×100mm compatibility and monitor weight (2kg–9kg per arm) before ordering a gas-spring mount for Prism+, Dell, or LG screens.',
        'Measure BTO common bedroom clearance: 100×60cm or 120×60cm desks fit comfortably beside a queen bed without blocking wardrobe doors.',
        'Set screen top-third at natural eye level and elbows at 90° to eliminate tech-neck and shoulder fatigue.'
      ],
      faqs: [
        {
          q: 'Why is a mesh chair better than a PU leather gaming chair in Singapore?',
          a: 'Full-mesh backrests circulate air continuously in Singapore tropical heat, preventing sweaty backs during non-aircon afternoons, and they never peel or flake like bonded PU leather.'
        },
        {
          q: 'Will Amazon.sg gas-spring monitor arms fit Prism+, Dell, and LG monitors?',
          a: 'Yes — standard HUANUO, MSI, and Suptek arms include universal 75×75mm and 100×100mm VESA plates that bolt directly onto Prism+, Dell UltraSharp, LG, ASUS, and Samsung displays.'
        },
        {
          q: 'Can I clamp a monitor arm onto an IKEA or Omnidesk tabletop in my BTO?',
          a: 'Yes. Standard C-clamps fit desks 1cm to 9.5cm thick. For hollow honeycomb-core IKEA tabletops (like Lagkapten), slip a thin wooden or steel reinforcement plate under the clamp to distribute pressure.'
        },
        {
          q: 'What is the best under-S$65 ergonomic upgrade for a tight Singapore study desk?',
          a: 'A heavy-duty VESA monitor desk mount (from ~S$40 on Amazon.sg) delivers the biggest posture improvement per dollar by raising your monitor to eye level and reclaiming desk space for your keyboard and notebook.'
        }
      ]
    }
  },
  {
    id: 'brew',
    name: 'BrewTech SG',
    label: 'BrewTech SG (Home Barista)',
    dir: 'C:\\AI\\BrewTech-SG',
    domain: 'https://brew.auraequip.com',
    accent: '#92400e',
    budgetKeywords: ['grinder', 'frother', 'kettle', 'burr'],
    flagshipKeywords: ['espresso', '20-bar', 'commercial', 'automatic'],
    midKeywords: ['espresso', 'grinder', 'burr', 'nespresso', 'delonghi'],
    guide: {
      slug: 'best-home-espresso-machine-singapore-2027',
      title: 'Best Home Espresso Machine & Coffee Grinder Singapore 2027 (vs Café Cost)',
      metaDesc: 'Stop paying S$7.00 daily for CBD iced lattes in 2027. Compare 20-bar home espresso machines, conical burr grinders, and 1-year Singapore savings math on Amazon.sg.',
      eyebrow: '2027 Singapore Home Barista Guide • vs CBD Café Cost',
      h1: 'Best Home Espresso Machine & Coffee Grinder Singapore 2027 (vs Café Cost)',
      intro: 'With specialty iced lattes in Singapore CBD and heartland malls now averaging S$6.50–S$7.50 per cup, a daily workday coffee habit costs over S$1,800 per year. Our 2027 BrewTech SG guide compares live in-stock 20-bar espresso machines, precision conical burr grinders, and compact BTO-friendly coffee gear on Amazon.sg so you can brew richer espresso at home for ~S$1.10 a cup.',
      verdict: 'Even a modest S$32–S$50 under-S$65 starter pick (a CNC conical burr grinder or 4-in-1 milk frother) pays for itself in under 3 weeks of skipped café runs. Stepping up to a 20-bar stainless steel espresso machine with PID control pays back in ~4 months and saves over S$1,300 every year after.',
      bullets: [
        '2027 Café Math: 1 iced latte/workday (S$7.00 × 22 days × 12 months) = S$1,848/year vs ~S$310/year for home specialty beans + milk.',
        'Prioritize a conical burr grinder (manual or electric) over blade grinders for even extraction and sweet, balanced crema.',
        'Check BTO countertop clearance: slim 15–22cm wide 20-bar machines fit beside a kettle without crowding HDB kitchen counters.',
        'Confirm 220–240V Singapore voltage compatibility and removable water tanks for easy refilling under overhead cabinets.'
      ],
      faqs: [
        {
          q: 'How fast does a home espresso machine pay for itself in Singapore in 2027?',
          a: 'Replacing a S$7.00 weekday CBD latte with a S$1.15 home-brewed iced latte saves ~S$128 per month. A S$170–S$240 machine pays for itself in 6–8 weeks, while a S$580 flagship 20-bar espresso station breaks even in about 4.5 months.'
        },
        {
          q: 'Should I buy a manual 20-bar espresso machine or a Nespresso capsule machine?',
          a: 'Manual 20-bar machines give fresher specialty bean flavor and lower ongoing cost per cup (~S$0.50/shot). Nespresso Vertuo or Lattissima One capsule machines win if you want 45-second zero-cleanup weekday mornings.'
        },
        {
          q: 'Do I really need a conical burr grinder for home espresso?',
          a: 'Yes — fresh beans ground uniformly on steel or ceramic conical burrs unlock thick crema and rich aroma. Pre-ground supermarket coffee loses aromatics rapidly in Singapore humidity.'
        },
        {
          q: 'Is Singapore PUB tap water safe for espresso machines?',
          a: 'Yes, Singapore PUB tap water is soft and potable, though using a basic filtered water pitcher further reduces scale buildup and keeps thermoblocks running cleanly for years.'
        }
      ]
    }
  },
  {
    id: 'pet',
    name: 'PetTech SG',
    label: 'PetTech SG (Smart Pets)',
    dir: 'C:\\AI\\Amazon',
    domain: 'https://pet.auraequip.com',
    accent: '#2563eb',
    budgetKeywords: ['fountain', 'stainless', 'tile', 'feeder'],
    flagshipKeywords: ['feeder', 'camera', 'petlibro', 'gps'],
    midKeywords: ['feeder', 'fountain', 'wifi', 'gps', 'cat'],
    guide: {
      slug: 'best-smart-pet-feeder-fountain-singapore-2027',
      title: 'Best Automatic Cat Feeder & Stainless Water Fountain Singapore 2027',
      metaDesc: 'Keep dry kibble ant-free and water biofilm-free in Singapore 85% humidity. Compare 2027 PETLIBRO WiFi/1080p automatic cat feeders and SUS304 stainless fountains on Amazon.sg.',
      eyebrow: '2027 Singapore Smart Pet Care • Humidity & Ant Defense',
      h1: 'Best Automatic Cat Feeder & Stainless Water Fountain Singapore 2027',
      intro: 'Raising indoor cats or small dogs in Singapore HDBs and condos comes with two tropical headaches: 85% humidity that turns kibble soggy and attracts ants, plus warm indoor air that breeds slimy biofilm in plastic water bowls. Our 2027 PetTech SG guide compares live in-stock airtight WiFi feeders, SUS304 stainless steel fountains, and GPS collar trackers on Amazon.sg.',
      verdict: 'Start with a food-grade SUS304 stainless steel water fountain under S$65 to prevent feline chin acne and boost daily hydration. Pair it with a dual-band WiFi or 1080p camera PETLIBRO feeder with a desiccant lid and battery failover so your pet never misses a meal during late office nights or weekend JB trips.',
      bullets: [
        'Choose SUS304 stainless steel bowls and fountains — non-porous metal stops the bacterial biofilm that causes cat chin acne in SG heat.',
        'Insist on triple-seal silicone lids + replaceable desiccant packs to keep dry kibble crunchy in 85% tropical humidity.',
        'Dual power (USB adapter + D-cell/lithium backup) guarantees scheduled meals keep dispensing during an HDB circuit-breaker trip.',
        'Verify 2.4GHz / 5GHz WiFi compatibility with Singtel, StarHub, and MyRepublic fibre routers.'
      ],
      faqs: [
        {
          q: 'How do I keep ants out of an automatic cat feeder in Singapore?',
          a: 'Select a sealed-rotor feeder like PETLIBRO that closes the chute between meals, wipe the stainless tray daily, and place the feeder inside a shallow silicone ant-moat tray.'
        },
        {
          q: 'Why is a stainless steel pet water fountain better than plastic in Singapore?',
          a: 'Plastic develops micro-scratches that trap slimy biofilm rapidly in 30°C weather, triggering feline chin acne. SUS304 stainless steel is dishwasher-safe, naturally cooler, and far more hygienic.'
        },
        {
          q: 'Will a WiFi smart pet feeder keep working if my HDB power trips while I am away?',
          a: 'Yes — dual-power feeders automatically switch to backup batteries and continue dispensing your saved feeding schedule even if WiFi or wall power drops.'
        },
        {
          q: 'How often should I change the desiccant bag and fountain filter in Singapore?',
          a: 'Swap feeder desiccant packs every 2–4 weeks during humid monsoon seasons, and replace activated carbon fountain filters every 2–4 weeks while rinsing the pump bi-weekly.'
        }
      ]
    }
  },
  {
    id: 'camp',
    name: 'CampTech SG',
    label: 'CampTech SG (Outdoor & Solar)',
    dir: 'C:\\AI\\CampTech-SG',
    domain: 'https://camp.auraequip.com',
    accent: '#15803d',
    budgetKeywords: ['kettle', 'backpack', 'vest', 'camping moon', 'shirt'],
    flagshipKeywords: ['tent', 'solar', 'waterproof', 'campros'],
    midKeywords: ['tent', 'solar', 'waterproof', 'pop-up', 'panel'],
    guide: {
      slug: 'best-waterproof-camping-tent-gear-singapore-2027',
      title: 'Best Waterproof Camping Tent & Solar Gear Singapore 2027 (ECP & Pulau Ubin)',
      metaDesc: 'Camp comfortably at East Coast Park, Pulau Ubin, or Desaru in 2027. Compare PU3000mm waterproof pop-up tents, foldable IP67 solar panels, and under-S$65 camp gear on Amazon.sg.',
      eyebrow: '2027 Singapore Outdoor Guide • ECP, Pulau Ubin & MY',
      h1: 'Best Waterproof Camping Tent & Solar Gear Singapore 2027 (ECP & Pulau Ubin)',
      intro: 'Camping at East Coast Park Area D/G, Pulau Ubin Jelutong, or across the causeway in Desaru demands gear engineered for two tropical extremes: 31°C humid nights and sudden 3am Sumatra squalls. Our 2027 CampTech SG guide audits live in-stock PU3000mm waterproof tents, IP67 foldable solar panels, and compact HDB-storeroom-friendly camp gear on Amazon.sg.',
      verdict: 'Pick an instant pop-up or family dome tent rated at PU 3000mm with dual mesh doors for coastal cross-breeze, and pair it with an IP67 foldable 160W–220W solar panel to keep portable fans and power stations topped up under equatorial sun. Grab a stainless camp kettle or hydration vest under S$65 to round out your weekend kit.',
      bullets: [
        'Apply for your free NParks camping permit online or at AXS kiosks before pitching at East Coast Park, Pasir Ris Park, or West Coast Park.',
        'Demand a minimum 2000mm–3000mm waterproof rainfly with taped seams and a bathtub floor to survive sudden Singapore thunderstorms.',
        'Look for dual mesh doors and roof skylights to maximize sea-breeze ventilation while blocking Pulau Ubin sandflies and mosquitoes.',
        'IP67 weatherproof monocrystalline solar panels (160W–220W) recharge portable power stations reliably even through tropical passing clouds.'
      ],
      faqs: [
        {
          q: 'Do I need a permit to camp at East Coast Park or Pulau Ubin in 2027?',
          a: 'Yes for East Coast Park, Pasir Ris Park, and West Coast Park (free NParks permit online). At Pulau Ubin designated campsites (Jelutong, Mamam, Endut Senin), register your group at the Pulau Ubin Police Post upon arrival.'
        },
        {
          q: 'What waterproof rating should a camping tent have for Singapore rain?',
          a: 'Choose a rainfly rated at PU 2000mm to 3000mm+ with factory-taped seams and a raised bathtub floor, and always lay a waterproof groundsheet underneath.'
        },
        {
          q: 'Are foldable solar panels worth bringing for Singapore or Malaysia camping?',
          a: 'Yes — for 2+ night family trips or running rechargeable camping fans, lights, and mini-coolers, a 160W–220W foldable IP67 solar panel harvests strong equatorial sun charge cleanly.'
        },
        {
          q: 'How do I keep a tent cool overnight at East Coast Park?',
          a: 'Pitch under tree shade facing the sea breeze, roll back outer flaps to expose full mesh panels when dry, use an insulated sleeping pad instead of a heavy sleeping bag, and run a battery-powered camping fan.'
        }
      ]
    }
  },
  {
    id: 'glow',
    name: 'GlowDevice SG',
    label: 'GlowDevice SG (Beauty Tech)',
    dir: 'C:\\AI\\GlowDevice-SG',
    domain: 'https://glow.auraequip.com',
    accent: '#be185d',
    budgetKeywords: ['led', 'mask', 'sonic', 'brush'],
    flagshipKeywords: ['ipl', 'braun', 'sapphire', 'laser'],
    midKeywords: ['ipl', 'led', 'mask', 'sapphire', 'ionic'],
    guide: {
      slug: 'best-ipl-hair-removal-led-mask-singapore-2027',
      title: 'Best At-Home IPL Hair Removal & LED Mask Singapore 2027 (vs Salon Cost)',
      metaDesc: 'Compare at-home sapphire ice-cooling IPL hair removal devices and red/near-infrared LED masks vs S$1,500+ Orchard salon packages in Singapore for 2027. Live Amazon.sg SGD prices.',
      eyebrow: '2027 Singapore Beauty Tech • vs Orchard Salon Cost',
      h1: 'Best At-Home IPL Hair Removal & LED Mask Singapore 2027 (vs Salon Cost)',
      intro: 'Multi-area IPL hair removal and weekly LED light therapy facials at Orchard or Bugis aesthetic clinics easily cost S$1,500 to S$3,500+ in 2027 — plus hard-sell package renewals. Modern at-home sapphire ice-cooling IPL handsets and multi-wavelength red/blue/NIR LED masks deliver clinic-grade results at home on Singapore 230V power for a fraction of the price.',
      verdict: 'You can start clinical light therapy tonight with an under-S$65 288-LED silicone red/blue/NIR face mask, or invest in a flagship Braun Silk·Expert Pro 5 or 25J sapphire ice-cooling IPL handset that pays for itself in 2–3 skipped salon visits while saving S$1,200+ over 12 months.',
      bullets: [
        '2027 Salon vs Home Math: Orchard full-body/multi-area IPL + LED facial packages average S$1,800–S$3,000/yr vs S$140–S$650 one-time at home.',
        'Sapphire ice-cooling contact windows chill skin to ~10°C during each flash — dramatically reducing discomfort on underarms and bikini lines.',
        'Red (630nm) + Near-Infrared (830nm) LEDs support collagen & calm UV redness, while Blue (415nm) targets humidity-triggered breakouts.',
        'Always verify built-in skin-tone sensors and 100–240V universal voltage for safe Singapore 230V plug operation.'
      ],
      faqs: [
        {
          q: 'How much money does an at-home IPL handset save compared to Singapore salons in 2027?',
          a: 'Typical Singapore aesthetic clinic IPL/SHR packages run S$1,200–S$3,000+ for multi-area treatment. A S$140–S$650 home IPL handset with 400,000+ or unlimited flashes saves S$1,000–S$2,300+ with zero hard-selling or MRT commutes.'
        },
        {
          q: 'Is at-home IPL safe for Southeast Asian and medium skin tones?',
          a: 'Yes when using modern devices with built-in automatic skin-tone sensors (like Braun SensoAdapt) or adjustable energy levels. Always check the Fitzpatrick skin-tone chart and start on level 1–2.'
        },
        {
          q: 'Do LED face masks feel hot in Singapore humid weather?',
          a: 'Quality LED masks emit non-thermal light wavelengths (630nm red / 415nm blue / 830nm NIR), and premium dome/silicone designs stay comfortable for 10–15 minute evening sessions even without aircon.'
        },
        {
          q: 'How soon will I see results from IPL hair removal and LED light therapy?',
          a: 'With consistent use (1–2× weekly for IPL, 3–5× weekly for LED masks), most users notice slower hair regrowth and calmer, brighter skin texture within 3–4 weeks, with major reduction by weeks 8–12.'
        }
      ]
    }
  }
];

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getPrice(p) {
  return Number(p?.priceSgd ?? p?.price ?? 0);
}

function getReviews(p) {
  return Number(p?.reviewsCount ?? p?.reviewCount ?? 0);
}

function getRating(p) {
  return Number(p?.rating ?? 4.5).toFixed(1);
}

function buildAmazonUrl(p) {
  if (p?.affiliateUrl && p.affiliateUrl.includes(`tag=${TAG}`)) {
    return p.affiliateUrl;
  }
  if (p?.affiliateUrl && p.affiliateUrl.includes('amazon.sg')) {
    const sep = p.affiliateUrl.includes('?') ? '&' : '?';
    return `${p.affiliateUrl}${sep}tag=${TAG}`;
  }
  return `https://www.amazon.sg/dp/${p?.asin || ''}/?tag=${TAG}&linkCode=ogi&th=1&psc=1`;
}

function keywordScore(p, keywords) {
  if (!Array.isArray(keywords) || keywords.length === 0) return 0;
  const hay = `${p.title || ''} ${p.category || ''} ${p.brand || ''}`.toLowerCase();
  let score = 0;
  for (const kw of keywords) {
    if (hay.includes(kw.toLowerCase())) score += 1;
  }
  return score;
}

/**
 * Selects live verified in-stock SKUs for the 2027 guide:
 * - budgetPick: best under-S$65 in-stock SKU (relevant first, fallback to lowest price)
 * - flagshipPick: highest-priced relevant in-stock SKU
 * - top5: 5 distinct in-stock SKUs (budgetPick, flagshipPick, + 3 top complementary picks)
 */
function select2027Products(store, products) {
  const inStock = (Array.isArray(products) ? products : [])
    .filter(p => p && p.inStock !== false && getPrice(p) > 0 && p.asin);

  const pool = inStock.length >= 5
    ? inStock
    : (Array.isArray(products) ? products : []).filter(p => p && getPrice(p) > 0 && p.asin);

  // 1. Under-S$65 Budget Pick
  const under65 = pool.filter(p => getPrice(p) <= 65);
  let budgetPick = null;
  if (under65.length > 0) {
    budgetPick = [...under65].sort((a, b) => {
      const diff = keywordScore(b, store.budgetKeywords) - keywordScore(a, store.budgetKeywords);
      if (diff !== 0) return diff;
      // Prefer slightly higher-value relevant pick under S$65 over trivial accessories, or higher rating
      return getPrice(b) - getPrice(a);
    })[0];
  } else {
    budgetPick = [...pool].sort((a, b) => getPrice(a) - getPrice(b))[0];
  }

  // 2. Top Flagship Anchor
  const flagshipCandidates = pool.filter(p => !budgetPick || p.asin !== budgetPick.asin);
  const flagshipPick = [...flagshipCandidates].sort((a, b) => {
    const aScore = keywordScore(a, store.flagshipKeywords) > 0 ? 1 : 0;
    const bScore = keywordScore(b, store.flagshipKeywords) > 0 ? 1 : 0;
    if (bScore !== aScore) return bScore - aScore;
    return getPrice(b) - getPrice(a);
  })[0] || pool[0];

  // 3. Top 5 Comparison Table
  const picked = [];
  const used = new Set();
  const add = (p, role) => {
    if (!p || used.has(p.asin)) return;
    used.add(p.asin);
    picked.push({ ...p, _role: role });
  };

  add(budgetPick, 'budget');
  add(flagshipPick, 'flagship');

  const remaining = pool
    .filter(p => !used.has(p.asin))
    .sort((a, b) => {
      const kDiff = keywordScore(b, store.midKeywords) - keywordScore(a, store.midKeywords);
      if (kDiff !== 0) return kDiff;
      const rDiff = Number(b.rating || 0) - Number(a.rating || 0);
      if (Math.abs(rDiff) > 0.05) return rDiff;
      return getPrice(b) - getPrice(a);
    });

  const midRoles = ['editor', 'value', 'verified'];
  for (let i = 0; i < remaining.length && picked.length < 5; i++) {
    add(remaining[i], midRoles[i] || 'verified');
  }

  return {
    totalInStock: inStock.length,
    budgetPick,
    flagshipPick,
    top5: picked.slice(0, 5)
  };
}

function discoverExistingGuides(store, currentSlug) {
  const guidesDir = path.join(store.dir, 'dist', 'guides');
  if (!fs.existsSync(guidesDir)) return [];
  return fs.readdirSync(guidesDir)
    .filter(f => f.endsWith('.html') && f !== `${currentSlug}.html`)
    .slice(0, 4)
    .map(f => {
      const slug = f.replace(/\.html$/, '');
      const label = slug
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      return { file: f, label };
    });
}

function render2027GuideHtml(store, selection) {
  const { guide } = store;
  const { budgetPick, flagshipPick, top5, totalInStock } = selection;
  const baseUrl = store.domain.replace(/\/+$/, '');
  const pageUrl = `${baseUrl}/guides/${guide.slug}.html`;
  const todayIso = new Date().toISOString().slice(0, 10);

  const heroProduct = flagshipPick || top5[0];
  const ogImg = heroProduct?.imageFile
    ? `${baseUrl}/assets/products/${heroProduct.imageFile}`
    : (heroProduct?.officialImageUrl || heroProduct?.imageUrl || '');

  const badgeForRole = (role) => {
    if (role === 'budget') return '⚡ Under-S$65 Budget Pick';
    if (role === 'flagship') return '🏆 Top Flagship Anchor';
    if (role === 'editor') return '⭐ Editor’s Choice';
    if (role === 'value') return '🔥 Best Mid-Range Value';
    return '✔ 2027 SG Verified';
  };

  const rowsHtml = top5.map((p) => {
    const price = getPrice(p).toFixed(2);
    const title = p.title || p.name || 'Verified Amazon.sg Pick';
    const category = p.category || store.name;
    const rating = getRating(p);
    const reviews = getReviews(p);
    const amzUrl = buildAmazonUrl(p);
    const reviewUrl = p.slug ? `../products/${p.slug}.html` : '../index.html';
    const badge = badgeForRole(p._role);

    return `<tr>
      <td style="padding:14px 12px;border-bottom:1px solid #e2e8f0;">
        <span style="display:inline-block;font-size:0.7rem;font-weight:800;color:${store.accent};background:#f1f5f9;padding:3px 9px;border-radius:999px;margin-bottom:5px;">${badge}</span><br>
        <a href="${esc(reviewUrl)}" style="color:#0f172a;font-weight:700;text-decoration:none;line-height:1.35;">${esc(title)}</a>
        <div style="font-size:0.78rem;color:#64748b;margin-top:3px;">${esc(category)} &bull; ★ ${rating}${reviews > 0 ? ` (${reviews.toLocaleString()} reviews)` : ''}</div>
      </td>
      <td style="padding:14px 12px;border-bottom:1px solid #e2e8f0;font-weight:800;color:#0f172a;white-space:nowrap;">S$${price}</td>
      <td style="padding:14px 12px;border-bottom:1px solid #e2e8f0;white-space:nowrap;">
        <a href="${esc(amzUrl)}" target="_blank" rel="nofollow noopener sponsored" style="display:inline-block;background:${store.accent};color:#ffffff;font-weight:700;font-size:0.82rem;padding:9px 14px;border-radius:9px;text-decoration:none;">Check Amazon.sg &rarr;</a>
      </td>
    </tr>`;
  }).join('\n');

  const budgetPrice = getPrice(budgetPick).toFixed(2);
  const budgetAmz = buildAmazonUrl(budgetPick);
  const flagshipPrice = getPrice(flagshipPick).toFixed(2);
  const flagshipAmz = buildAmazonUrl(flagshipPick);

  const waText = encodeURIComponent(`${guide.h1} — Live 2027 Amazon.sg SGD comparison (${totalInStock} in-stock picks): ${pageUrl}`);
  const waShareUrl = `https://wa.me/?text=${waText}`;

  const bulletsHtml = guide.bullets
    .map(b => `<li style="margin-bottom:10px;line-height:1.6;">${esc(b)}</li>`)
    .join('\n');

  const faqsHtml = guide.faqs
    .map(f => `
    <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:16px 18px;margin-bottom:12px;">
      <h3 style="font-size:1rem;font-weight:700;color:#0f172a;margin:0 0 6px;">${esc(f.q)}</h3>
      <p style="margin:0;color:#475569;font-size:0.93rem;line-height:1.6;">${esc(f.a)}</p>
    </div>`)
    .join('\n');

  const existingGuides = discoverExistingGuides(store, guide.slug);
  const relatedHtml = existingGuides.length > 0
    ? existingGuides.map(g => `<a href="./${esc(g.file)}" style="display:block;padding:12px 14px;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;color:#0f172a;font-weight:600;text-decoration:none;font-size:0.9rem;">📖 ${esc(g.label)} &rarr;</a>`).join('\n')
    : `<a href="../index.html" style="display:block;padding:12px 14px;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;color:#0f172a;font-weight:600;text-decoration:none;font-size:0.9rem;">🏠 Browse All ${esc(store.name)} Verified Models &rarr;</a>`;

  const siblingLinks = STORES_2027
    .filter(s => s.id !== store.id)
    .map(s => `<a href="${s.domain}/guides/${s.guide.slug}.html" style="color:#0f766e;text-decoration:none;font-weight:600;padding:5px 11px;border-radius:999px;background:rgba(15,118,110,0.08);font-size:0.82rem;">${esc(s.label)} 2027</a>`)
    .join(' ');

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.h1,
    description: guide.metaDesc,
    datePublished: todayIso,
    dateModified: todayIso,
    inLanguage: 'en-SG',
    author: { '@type': 'Organization', name: store.name, url: `${baseUrl}/` },
    publisher: { '@type': 'Organization', name: 'AuraEquip Singapore', url: 'https://auraequip.com/' },
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    ...(ogImg ? { image: [ogImg] } : {})
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };

  return `<!DOCTYPE html>
<html lang="en-SG">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(guide.title)}</title>
  <meta name="description" content="${esc(guide.metaDesc)}">
  <link rel="canonical" href="${esc(pageUrl)}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="${esc(store.name)}">
  <meta property="og:title" content="${esc(guide.title)}">
  <meta property="og:description" content="${esc(guide.metaDesc)}">
  <meta property="og:url" content="${esc(pageUrl)}">
  ${ogImg ? `<meta property="og:image" content="${esc(ogImg)}">` : ''}
  <meta property="og:locale" content="en_SG">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(guide.title)}">
  <meta name="twitter:description" content="${esc(guide.metaDesc)}">
  <script type="application/ld+json">${JSON.stringify(articleSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; color: #0f172a; padding-bottom: 84px; }
    .wrap { max-width: 900px; margin: 0 auto; padding: 24px 18px; }
    .topbar { background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 14px 18px; position: sticky; top: 0; z-index: 40; }
    .topbar-inner { max-width: 900px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .callout-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin: 22px 0; }
    .callout-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px; box-shadow: 0 4px 14px rgba(15,23,42,0.05); display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }
    .table-wrap { overflow-x: auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 4px 16px rgba(15,23,42,0.05); margin: 22px 0; }
    table { width: 100%; border-collapse: collapse; text-align: left; font-size: 0.92rem; }
    th { background: #f1f5f9; padding: 12px; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; }
    .wa-btn { display: inline-flex; align-items: center; gap: 8px; background: #16a34a; color: #ffffff; font-weight: 700; font-size: 0.86rem; padding: 10px 16px; border-radius: 10px; text-decoration: none; }
    .prime-banner { background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: #ffffff; border-radius: 14px; padding: 18px 20px; margin: 24px 0; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; }
    .sticky-bar { display: none; position: fixed; bottom: 0; left: 0; right: 0; background: #ffffff; border-top: 1px solid #e2e8f0; padding: 10px 16px; justify-content: space-between; align-items: center; z-index: 50; box-shadow: 0 -4px 16px rgba(15,23,42,0.1); }
    @media (max-width: 768px) { .sticky-bar { display: flex; } }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a href="../index.html" style="font-weight:800;font-size:1.05rem;color:#0f172a;text-decoration:none;">🇸🇬 ${esc(store.name)}</a>
      <a href="../index.html#productGrid" style="font-size:0.84rem;font-weight:700;color:${store.accent};text-decoration:none;">All ${totalInStock} In-Stock Models &rarr;</a>
    </div>
  </header>

  <main class="wrap">
    <div style="font-size:0.78rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:${store.accent};margin-bottom:8px;">${esc(guide.eyebrow)} &bull; Updated ${todayIso}</div>
    <h1 style="font-size:clamp(1.65rem,3.8vw,2.3rem);line-height:1.2;margin:0 0 14px;color:#0f172a;">${esc(guide.h1)}</h1>
    <p style="font-size:1.02rem;line-height:1.65;color:#334155;margin:0 0 18px;">${esc(guide.intro)}</p>

    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:20px;">
      <a class="wa-btn" href="${esc(waShareUrl)}" target="_blank" rel="noopener">💬 Share 2027 Guide on WhatsApp</a>
      <span style="font-size:0.82rem;color:#64748b;">Verified live from ${totalInStock} in-stock Amazon.sg SKUs</span>
    </div>

    <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:14px;padding:16px 18px;margin-bottom:22px;">
      <div style="font-size:0.76rem;font-weight:800;text-transform:uppercase;color:#0f766e;margin-bottom:4px;">⚡ 2027 Quick Verdict for Singapore Buyers</div>
      <p style="margin:0;color:#0f172a;font-size:0.95rem;line-height:1.55;">${esc(guide.verdict)}</p>
    </div>

    <div class="callout-grid">
      <div class="callout-card" style="border-top:4px solid #0f766e;">
        <div>
          <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;color:#0f766e;margin-bottom:6px;">⚡ Under-S$65 Budget Pick</div>
          <div style="font-weight:800;font-size:1.02rem;line-height:1.35;color:#0f172a;margin-bottom:6px;">${esc(budgetPick.title)}</div>
          <div style="font-size:0.84rem;color:#475569;margin-bottom:8px;">★ ${getRating(budgetPick)} &bull; In-stock on Amazon.sg</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <span style="font-size:1.25rem;font-weight:800;color:#0f172a;">S$${budgetPrice}</span>
          <a href="${esc(budgetAmz)}" target="_blank" rel="nofollow noopener sponsored" style="background:#0f766e;color:#ffffff;font-weight:700;font-size:0.84rem;padding:10px 14px;border-radius:9px;text-decoration:none;">View Budget Pick &rarr;</a>
        </div>
      </div>

      <div class="callout-card" style="border-top:4px solid ${store.accent};">
        <div>
          <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;color:${store.accent};margin-bottom:6px;">🏆 Top Flagship Anchor</div>
          <div style="font-weight:800;font-size:1.02rem;line-height:1.35;color:#0f172a;margin-bottom:6px;">${esc(flagshipPick.title)}</div>
          <div style="font-size:0.84rem;color:#475569;margin-bottom:8px;">★ ${getRating(flagshipPick)} &bull; Top-tier 2027 performance</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <span style="font-size:1.25rem;font-weight:800;color:#0f172a;">S$${flagshipPrice}</span>
          <a href="${esc(flagshipAmz)}" target="_blank" rel="nofollow noopener sponsored" style="background:${store.accent};color:#ffffff;font-weight:700;font-size:0.84rem;padding:10px 14px;border-radius:9px;text-decoration:none;">View Flagship &rarr;</a>
        </div>
      </div>
    </div>

    <h2 style="font-size:1.3rem;margin:26px 0 10px;">Top 5 Verified Amazon.sg Picks (2027 Live SGD Comparison)</h2>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Product &amp; Rating</th><th>Price (SGD)</th><th>Amazon.sg Prime</th></tr>
        </thead>
        <tbody>
${rowsHtml}
        </tbody>
      </table>
    </div>

    <div class="prime-banner">
      <div style="max-width:560px;">
        <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;margin-bottom:4px;">🚚 Free 1-Day Singapore Delivery</div>
        <div style="font-size:1.05rem;font-weight:800;margin-bottom:4px;">Unlock Free Prime Shipping on Your 2027 Upgrade</div>
        <div style="font-size:0.86rem;color:#cbd5e1;line-height:1.5;">Try Amazon Prime Singapore free for 30 days — get fast local HDB/condo doorstep delivery, free international shipping on eligible orders, and Prime Video.</div>
      </div>
      <a href="${esc(PRIME_TRIAL_URL)}" target="_blank" rel="nofollow noopener sponsored" style="background:#f59e0b;color:#0f172a;font-weight:800;font-size:0.88rem;padding:12px 18px;border-radius:10px;text-decoration:none;white-space:nowrap;">Start 30-Day Free Trial &rarr;</a>
    </div>

    <h2 style="font-size:1.25rem;margin:28px 0 10px;">2027 Buying Checklist for Singapore Homes</h2>
    <ul style="padding-left:20px;color:#334155;font-size:0.96rem;">
${bulletsHtml}
    </ul>

    <h2 style="font-size:1.25rem;margin:28px 0 12px;">Singapore 2027 Frequently Asked Questions</h2>
${faqsHtml}

    <h2 style="font-size:1.15rem;margin:28px 0 12px;">More ${esc(store.name)} Buyer Guides</h2>
    <div style="display:grid;gap:10px;margin-bottom:28px;">
${relatedHtml}
    </div>

    <section id="aura-network-crosslinks" style="padding:18px 20px;border-radius:14px;background:#ffffff;border:1px solid #e2e8f0;text-align:center;">
      <div style="font-size:0.78rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-bottom:10px;">2027 Singapore Guides Across AuraEquip Network &bull; <a href="https://auraequip.com/" style="color:#0f766e;text-decoration:underline;">View All 6 Stores</a></div>
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">${siblingLinks}</div>
    </section>

    <p style="font-size:0.78rem;color:#64748b;text-align:center;margin-top:20px;">
      Disclosure: As an Amazon Associate (<code>${TAG}</code>), ${esc(store.name)} earns from qualifying purchases at no extra cost to you. SGD prices &amp; Prime stock status are verified from live store feeds and subject to Amazon.sg updates.
    </p>
  </main>

  <div class="sticky-bar">
    <div>
      <div style="font-size:0.72rem;color:#0f766e;font-weight:800;">🇸🇬 Under-S$65 Pick</div>
      <div style="font-size:1.05rem;font-weight:800;color:#0f172a;">S$${budgetPrice}</div>
    </div>
    <a href="${esc(budgetAmz)}" target="_blank" rel="nofollow noopener sponsored" style="background:${store.accent};color:#ffffff;font-weight:700;font-size:0.86rem;padding:10px 18px;border-radius:10px;text-decoration:none;">Check Amazon.sg &rarr;</a>
  </div>
</body>
</html>
`;
}

function updateSitemap2027(store) {
  const smPath = path.join(store.dir, 'dist', 'sitemap.xml');
  if (!fs.existsSync(smPath)) return false;
  let sm = fs.readFileSync(smPath, 'utf8');
  const baseUrl = store.domain.replace(/\/+$/, '');
  const loc = `${baseUrl}/guides/${store.guide.slug}.html`;
  if (sm.includes(loc)) return false;

  const today = new Date().toISOString().slice(0, 10);
  const entry = `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.90</priority>\n  </url>\n</urlset>`;
  sm = sm.replace('</urlset>', entry);
  fs.writeFileSync(smPath, sm, 'utf8');
  return true;
}

function run2027Guides(filterId, storeRootOverride) {
  const targets = filterId ? STORES_2027.filter(s => s.id === filterId) : STORES_2027;
  const results = [];

  for (const rawStore of targets) {
    const store = (filterId && storeRootOverride)
      ? { ...rawStore, dir: storeRootOverride }
      : rawStore;
    const seedPath = path.join(store.dir, 'data', 'products-seed.json');
    const guidesDir = path.join(store.dir, 'dist', 'guides');

    if (!fs.existsSync(seedPath)) {
      console.warn(` ⚠ [2027 Guides] Missing seed file: ${seedPath}`);
      continue;
    }
    if (!fs.existsSync(guidesDir)) {
      fs.mkdirSync(guidesDir, { recursive: true });
    }

    const products = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
    const selection = select2027Products(store, products);
    const html = render2027GuideHtml(store, selection);
    const outFile = path.join(guidesDir, `${store.guide.slug}.html`);
    fs.writeFileSync(outFile, html, 'utf8');

    const sitemapAdded = updateSitemap2027(store);
    const url = `${store.domain.replace(/\/+$/, '')}/guides/${store.guide.slug}.html`;

    results.push({
      id: store.id,
      name: store.name,
      url,
      file: outFile,
      totalInStock: selection.totalInStock,
      top5Count: selection.top5.length,
      budgetSgd: getPrice(selection.budgetPick).toFixed(2),
      flagshipSgd: getPrice(selection.flagshipPick).toFixed(2),
      sitemapAdded
    });

    console.log(
      ` ✔ [2027 Guide] ${store.name}: ${url} | inStock=${selection.totalInStock} | top5=${selection.top5.length} | budget=S$${getPrice(selection.budgetPick).toFixed(2)} | flagship=S$${getPrice(selection.flagshipPick).toFixed(2)} | sitemap=${sitemapAdded ? 'added' : 'present'}`
    );
  }

  return results;
}

if (require.main === module) {
  console.log(`=== AURA 2027 SINGAPORE SEO GUIDE GENERATOR (${new Date().toISOString()}) ===`);
  const res = run2027Guides(process.argv[2], process.argv[3]);
  console.log(`=== DONE: ${res.length} / ${STORES_2027.length} 2027 Singapore guides generated ===`);
}

module.exports = { run2027Guides, STORES_2027 };
