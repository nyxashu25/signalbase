// Renders the 1200×630 social share images in public/og/ (referenced by
// og:image / twitter:image in src/seo/site.js). Run by hand after changing a
// page's headline — the PNGs are committed, so the server build never needs
// a browser:
//
//   node scripts/og-images.mjs            (finds Chrome or Edge)
//   CHROME_PATH=/path/to/chrome node scripts/og-images.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'og');

const IMAGES = [
  {
    name: 'home',
    eyebrow: 'B2B contact data',
    lines: ['Find work', 'emails.'],
    sub: 'Search people and companies, reveal contacts, build lists.',
  },
  {
    name: 'pricing',
    eyebrow: 'Pricing',
    lines: ['Simple, team-based', 'pricing.'],
    sub: 'From $29/month for 5 paid seats plus 1 free.',
  },
  {
    name: 'product',
    eyebrow: 'Product',
    lines: ['Four things that', 'move pipeline.'],
    sub: 'Search · Reveal · Lists · Credit ledger',
  },
  {
    name: 'solutions',
    eyebrow: 'Solutions',
    lines: ["Built for whoever's", 'chasing the number.'],
    sub: 'Sales leaders, AEs, SDRs, RevOps, marketers and founders.',
  },
  {
    name: 'about',
    eyebrow: 'About DataPit',
    lines: ['We got tired of paying', 'for stale lists.'],
    sub: 'So we built the credit ledger first.',
  },
  {
    name: 'contact',
    eyebrow: 'Contact',
    lines: ['Talk to', 'us.'],
    sub: 'Plans, bulk credits, or whether DataPit fits your workflow.',
  },
  {
    name: 'compare',
    eyebrow: 'Comparisons',
    lines: ['Compare B2B', 'data tools.'],
    sub: 'Prices, features and where each tool wins, side by side.',
  },
  {
    name: 'features',
    eyebrow: 'Features',
    lines: ['Search, reveal,', 'prospect.'],
    sub: 'One workspace and one credit ledger for B2B prospecting.',
  },
  {
    name: 'extension',
    eyebrow: 'Chrome extension',
    lines: ['Find emails on', 'LinkedIn.'],
    sub: 'Look up any profile against DataPit as you browse.',
  },
  {
    name: 'tools',
    eyebrow: 'Free tools',
    lines: ['Free email', 'tools.'],
    sub: 'Check an email address before you send. No sign-up.',
  },
  {
    name: 'guide',
    eyebrow: 'Guides',
    lines: ['Prospecting', 'guides.'],
    sub: 'Find work emails, build lists and write outreach that gets replies.',
  },
  {
    name: 'default',
    eyebrow: 'B2B contact data',
    lines: ['Pay for the data', 'you use.'],
    sub: 'Seat blocks from $29 a month. Start free with 800 credits.',
  },
];

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) throw new Error('No Chrome/Edge found; set CHROME_PATH');
  return found;
}

const fontFace = (family, pkg) =>
  `@font-face{font-family:'${family}';font-weight:100 900;src:url(data:font/woff2;base64,${fs
    .readFileSync(
      path.join(
        root,
        `node_modules/@fontsource-variable/${pkg}/files/${pkg}-latin-wght-normal.woff2`,
      ),
    )
    .toString('base64')}) format('woff2');}`;
const logo = fs.readFileSync(path.join(root, 'public/logos/datapit-logo-light.svg'), 'utf8');
const mark = fs.readFileSync(path.join(root, 'public/logos/datapit-mark-white.svg'), 'utf8');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function html({ eyebrow, lines, sub }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${fontFace('Montserrat', 'montserrat')}${fontFace('Inter', 'inter')}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{display:flex;font-family:Inter,Arial,sans-serif;color:#180022;background:#f5edfc}
.copy{width:870px;padding:52px 48px 60px 72px;display:flex;flex-direction:column}
.logo{margin-left:-10px}
.logo svg{display:block;width:344px;height:auto}
.eyebrow{margin-top:auto;font-size:24px;font-weight:600;color:#7c00ba}
h1{margin-top:14px;font-family:Montserrat,Arial,sans-serif;font-size:66px;line-height:1.1;font-weight:700;letter-spacing:-.025em}
h1 span{display:block;white-space:nowrap}
.sub{margin-top:22px;max-width:720px;text-wrap:balance;font-size:28px;line-height:1.4;color:#5b4963}
.side{flex:1;background:#250031;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative}
.side svg{width:196px;height:196px}
.url{position:absolute;bottom:62px;font-size:24px;font-weight:500;color:#d8c8e0}
</style></head><body>
<div class="copy"><div class="logo">${logo}</div>
<p class="eyebrow">${esc(eyebrow)}</p>
<h1>${lines.map((l) => `<span>${esc(l)}</span>`).join('')}</h1>
<p class="sub">${esc(sub)}</p></div>
<div class="side">${mark}<div class="url">datapit.io</div></div></body></html>`;
}

const browser = findBrowser();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dp-og-'));
fs.mkdirSync(outDir, { recursive: true });

for (const image of IMAGES) {
  const htmlPath = path.join(tmp, `${image.name}.html`);
  fs.writeFileSync(htmlPath, html(image));
  const out = path.join(outDir, `${image.name}.png`);
  execFileSync(
    browser,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1200,630',
      '--virtual-time-budget=3000',
      `--screenshot=${out}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: 'ignore' },
  );
  console.log(`og: ${path.relative(root, out)} (${(fs.statSync(out).size / 1024).toFixed(0)} kB)`);
}

fs.rmSync(tmp, { recursive: true, force: true });
