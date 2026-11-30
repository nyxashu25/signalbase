// The DataPit tour as a pure function of time: window.seek(t) puts every
// element where it belongs at t seconds, so the renderer can capture any frame
// in any order. ?format=wide (1920x1080) or ?format=tall (1080x1920).
//
// Everything shown is the real product's UI and copy (see the frontend), with
// invented people and companies. Nothing claims what isn't live: no database
// size, no phone numbers, no "verified" badges, no sequences.
import { FORMATS, HOOK_GUESSES } from './timing.mjs';

const FORMAT = new URLSearchParams(location.search).get('format') === 'tall' ? 'tall' : 'wide';
const F = FORMATS[FORMAT];
const TALL = FORMAT === 'tall';
const W = F.width;
const H = F.height;
const stageEl = document.getElementById('stage');
stageEl.style.width = `${W}px`;
stageEl.style.height = `${H}px`;
if (TALL) stageEl.classList.add('tall');

// ---------------------------------------------------------------------------
// Motion helpers
// ---------------------------------------------------------------------------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = {
  lin: (x) => x,
  out: (x) => 1 - (1 - x) ** 3,
  out4: (x) => 1 - (1 - x) ** 4,
  in: (x) => x * x * x,
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  back: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2,
};
const prog = (t, a, b, e = ease.out) => (b <= a ? (t >= b ? 1 : 0) : e(clamp((t - a) / (b - a))));
const lerp = (a, b, k) => a + (b - a) * k;
const fmt = (n) => Math.round(n).toLocaleString('en-US');

function put(el, { x = 0, y = 0, s = 1, r = 0, ry = 0, rx = 0, o, blur = 0, persp = 0 } = {}) {
  el.style.transform =
    `translate3d(${x}px,${y}px,0)` +
    (persp ? ` perspective(${persp}px)` : '') +
    (rx ? ` rotateX(${rx}deg)` : '') +
    (ry ? ` rotateY(${ry}deg)` : '') +
    (r ? ` rotate(${r}deg)` : '') +
    ` scale(${s})`;
  if (o !== undefined) el.style.opacity = String(clamp(o));
  el.style.filter = blur > 0.05 ? `blur(${blur}px)` : '';
}
function show(el, on) {
  el.style.display = on ? '' : 'none';
}
function node(html, parent) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  const el = t.content.firstElementChild;
  if (parent) parent.appendChild(el);
  return el;
}
const q = (root, k) => root.querySelector(`[data-k="${k}"]`);
function hashInt(a, b, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789.#*%';
/** Decode `target` left to right over k = 0..1, scrambling just ahead of the reveal edge. */
function scramble(target, from, k, seed = 1) {
  let out = '';
  for (let i = 0; i < target.length; i++) {
    const edge = (i + 1) / target.length;
    if (k >= edge) out += target[i];
    else if (k + 0.35 >= edge) out += GLYPHS[hashInt(i, Math.floor(k * 30), seed) % GLYPHS.length];
    else out += from[i] ?? '';
  }
  return out;
}

// ---------------------------------------------------------------------------
// Icons (lucide shapes, as used in the app)
// ---------------------------------------------------------------------------
const ICONS = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  home: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  list: '<path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18M7 6h1v4M16.71 13.88l.7.71-2.82 2.82"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  copy: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  sliders: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  factory: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>',
  listPlus: '<path d="M11 12H3M16 6H3M16 18H3M18 9v6M21 12h-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  check2: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
};
const ic = (k) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;

// ---------------------------------------------------------------------------
// Data (invented people and companies; domains checked unregistered)
// ---------------------------------------------------------------------------
const PEOPLE = [
  { name: 'Jordan Bennett', title: 'VP of Engineering', co: 'Lumacrest', email: 'jordan.bennett@lumacrest.io', av: ['#ede9fe', '#6d28d9'], ca: ['#fae8ff', '#a21caf'] },
  { name: 'Maya Okafor', title: 'VP Engineering', co: 'Orbitwell', email: 'maya.okafor@orbitwell.io', av: ['#e0f2fe', '#0369a1'], ca: ['#e0f2fe', '#0369a1'] },
  { name: 'Daniel Reyes', title: 'VP, Platform Engineering', co: 'Zephyrly', email: 'daniel.reyes@zephyrly.io', av: ['#d1fae5', '#047857'], ca: ['#fef3c7', '#b45309'] },
  { name: 'Sofia Lindqvist', title: 'VP of Engineering', co: 'Mirro Labs', email: 'sofia.lindqvist@mirrolabs.io', av: ['#ffe4e6', '#be123c'], ca: ['#ede9fe', '#6d28d9'] },
  { name: 'Arjun Mehta', title: 'VP Engineering', co: 'Pinecrest AI', email: 'arjun.mehta@pinecrestai.io', av: ['#fef3c7', '#b45309'], ca: ['#d1fae5', '#047857'] },
  { name: 'Hannah Cole', title: 'VP Engineering, Data', co: 'Vanteo Health', email: 'hannah.cole@vanteohealth.com', av: ['#e0e7ff', '#4338ca'], ca: ['#ffe4e6', '#be123c'] },
];
const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);
/** The app's masking: first letter of the address and of the domain. */
function mask(email) {
  const [local, domain] = email.split('@');
  const dot = domain.indexOf('.');
  return `${local[0]}${'*'.repeat(7)}@${domain[0]}${'*'.repeat(3)}${domain.slice(dot)}`;
}
const LIST_NAME = 'Q4 Texas pipeline';
const WORKSPACE = 'Northpeak Sales';
const START_BALANCE = 800; // the free plan's monthly credits

// ---------------------------------------------------------------------------
// Scenes and the shared clock
// ---------------------------------------------------------------------------
const scenes = F.scenes.map((s) => ({ ...s, dur: s.end - s.start }));
const S = (id) => scenes.find((s) => s.id === id);
const at = (id, base, offset) => {
  // absolute time of a choreography beat written for a scene of `base` seconds
  const s = S(id);
  return s ? s.start + (offset * s.dur) / base : Infinity;
};

// Credit events (absolute time, delta): every balance on screen reads these.
const SPEND = [];
const spend = (t, d) => Number.isFinite(t) && SPEND.push({ t, d });
const balanceAt = (t) => START_BALANCE + SPEND.reduce((a, e) => a + e.d * prog(t, e.t, e.t + 0.5, ease.out), 0);

// Choreography beats (absolute seconds). Base durations are the wide cut's.
const B = {
  typeFrom: at('search', 10, 1.5), typeTo: at('search', 10, 3.0),
  chip1: at('search', 10, 3.55), chip2: at('search', 10, 4.15), rows: at('search', 10, 4.8),
  revealClick: at('reveal', 8, 1.45), revealDone: at('reveal', 8, 1.85),
  listChecks: [0.65, 0.9, 1.15].map((o) => at('lists', 8, o)),
  bulkIn: at('lists', 8, 1.3), addClick: at('lists', 8, 2.3), pickClick: at('lists', 8, 3.1),
  navLists: at('lists', 8, 3.9), listView: at('lists', 8, 4.05), exportHover: at('lists', 8, 4.95), exportClick: at('lists', 8, 5.6),
  companyBanner: at('company', 6, 1.0),
  extClick: at('extension', 14, 3.9),
};
spend(B.revealDone, -2);
spend(B.exportClick + 0.4, -20);
spend(B.companyBanner, -20);
spend(B.extClick + 0.45, -4);

// ---------------------------------------------------------------------------
// Layers
// ---------------------------------------------------------------------------
const bgEl = document.getElementById('bg');
const scenesEl = document.getElementById('scenes');
const fxEl = document.getElementById('fx');
const cursorEl = document.getElementById('cursor');
const flashEl = document.getElementById('flash');

const glows = [
  node('<div class="glow" style="width:900px;height:900px;background:#7C00BA;opacity:.42"></div>', bgEl),
  node('<div class="glow" style="width:640px;height:640px;background:#BE3DFF;opacity:.22"></div>', bgEl),
  node('<div class="glow" style="width:1100px;height:1100px;background:#440066;opacity:.55"></div>', bgEl),
];
const grid = node('<div class="grid"></div>', bgEl);
node('<div class="vignette"></div>', bgEl);
const scrim = node(
  `<div class="layer" style="z-index:5;background:${TALL ? 'linear-gradient(180deg,#0A0011 0%,rgba(10,0,17,.85) 30%,rgba(10,0,17,0) 42%)' : 'linear-gradient(90deg,#0A0011 0%,#0A0011 34%,rgba(10,0,17,.85) 40%,rgba(10,0,17,0) 52%)'};opacity:0"></div>`,
  scenesEl,
);

const DROP = S('brand').start;
function background(t) {
  // drift, plus a soft pulse on every beat once the music drops
  const beat = t >= DROP && t < F.duration - 2 ? Math.exp(-(((t - DROP) % 0.5) / 0.13)) : 0;
  const cutPulse = scenes.reduce((a, s) => a + (t >= s.start ? Math.exp(-(t - s.start) / 0.35) : 0), 0) * 0.5;
  const pos = [
    [W * 0.22 + 80 * Math.sin(t * 0.21), H * 0.3 + 60 * Math.cos(t * 0.17)],
    [W * 0.82 + 70 * Math.cos(t * 0.19), H * 0.68 + 80 * Math.sin(t * 0.23)],
    [W * 0.55 + 120 * Math.sin(t * 0.11), H * 0.5 + 90 * Math.cos(t * 0.13)],
  ];
  glows.forEach((g, i) => {
    const size = parseFloat(g.style.width);
    put(g, { x: pos[i][0] - size / 2, y: pos[i][1] - size / 2, s: 1 + 0.04 * beat + 0.05 * Math.min(1, cutPulse) });
  });
  const dim = t < DROP ? 0.35 + 0.4 * prog(t, 0, DROP) : 1;
  bgEl.style.opacity = String(dim);
  grid.style.opacity = String(0.16 + 0.12 * beat);
  put(grid, { x: (t * 7) % 34, y: (t * 4) % 34 });
}

// Scene roots with a quick in/out (blur and fade on the cut).
function sceneRoot(s) {
  const root = node(`<div class="layer" id="${s.id}" style="z-index:6"></div>`, scenesEl);
  return root;
}
function envelope(root, lt, dur, { inT = 0.32, outT = 0.3, noIn = false, noOut = false } = {}) {
  const kin = noIn ? 1 : prog(lt, 0, inT, ease.out);
  const kout = noOut ? 0 : prog(lt, dur - outT, dur, ease.in);
  put(root, { s: lerp(1.035, 1, kin) * lerp(1, 0.975, kout), o: kin * (1 - kout), blur: (1 - kin) * 10 + kout * 9 });
}

// Captions: eyebrow, kinetic headline (*word* = gradient), supporting line.
function wordsHTML(text) {
  let on = false;
  return text
    .split(' ')
    .map((tok) => {
      let t = tok;
      if (t.startsWith('*')) {
        on = true;
        t = t.slice(1);
      }
      const cls = on ? 'w hl' : 'w';
      const m = t.match(/^(.*?)\*([.,!?]*)$/);
      if (m) {
        on = false;
        return `<span class="wm"><span class="${cls}">${m[1]}</span>${m[2] ? `<span class="w">${m[2]}</span>` : ''}</span>`;
      }
      return `<span class="wm"><span class="${cls}">${t}</span></span>`;
    })
    .join(' ');
}
function caption(parent, { eyebrow, head, sub, pos }) {
  const p = pos || (TALL ? { left: 84, top: 150, width: 912 } : { left: 112, top: null, width: 590 });
  const style = p.top == null
    ? `left:${p.left}px;top:50%;width:${p.width}px;transform:translateY(-50%)`
    : `left:${p.left}px;top:${p.top}px;width:${p.width}px`;
  const el = node(
    `<div class="cap" style="${style};z-index:8"><div>
      ${eyebrow ? `<div class="eyebrow"><i></i>${eyebrow}</div>` : ''}
      <h2>${wordsHTML(head)}</h2>
      ${sub ? `<p>${sub}</p>` : ''}
    </div></div>`,
    parent,
  );
  const inner = el.firstElementChild;
  return { el, inner, eb: inner.querySelector('.eyebrow'), wms: [...inner.querySelectorAll('.wm')], sub: inner.querySelector('p') };
}
function capUpdate(c, lt, inAt, outAt = Infinity) {
  if (c.eb) put(c.eb, { y: lerp(16, 0, prog(lt, inAt - 0.12, inAt + 0.3)), o: prog(lt, inAt - 0.12, inAt + 0.25) });
  c.wms.forEach((wm, i) => {
    const k = prog(lt, inAt + i * 0.05, inAt + i * 0.05 + 0.55, ease.out4);
    for (const w of wm.children) {
      w.style.transform = `translateY(${(1 - k) * 110}%)`;
    }
  });
  if (c.sub) {
    const a = inAt + 0.25 + c.wms.length * 0.05;
    put(c.sub, { y: lerp(18, 0, prog(lt, a, a + 0.5)), o: prog(lt, a, a + 0.45), blur: (1 - prog(lt, a, a + 0.4)) * 6 });
  }
  const ko = prog(lt, outAt, outAt + 0.3, ease.in);
  c.el.style.opacity = String(1 - ko);
  c.el.style.filter = ko > 0.02 ? `blur(${ko * 8}px)` : '';
}

// ---------------------------------------------------------------------------
// The DataPit app window (light app shell), reused by several scenes
// ---------------------------------------------------------------------------
const SIDE_W = 64; // the app's collapsed, icon-only sidebar
function shell({ active, url, content, width = 1140, height = 740 }) {
  const nav = [
    ['Home', 'home'], 'Prospect', ['People', 'users'], ['Companies', 'building'], ['Lists', 'list'],
    'Engage', ['Sequences', 'send'], 'Account', ['Billing', 'card'], ['Settings', 'settings'],
  ];
  return `<div class="win" style="width:${width}px;height:${height}px">
    <div class="chrome"><div class="dot" style="background:#ff5f57"></div><div class="dot" style="background:#febc2e"></div><div class="dot" style="background:#28c840"></div>
      <div class="url">${ic('lock').replace('<svg', '<svg width="12" height="12"')}datapit.io${url}</div></div>
    <div class="app">
      <div class="side mini">
        <div class="brand"><img src="/frontend/public/logos/datapit-mark.svg" alt=""></div>
        ${nav.map((n) => (typeof n === 'string'
          ? `<div class="grp">${n}</div>`
          : `<div class="nav${n[0] === active ? ' on' : ''}" data-k="nav-${n[0]}">${ic(n[1])}${n[0]}</div>`)).join('')}
      </div>
      <div class="main">
        <div class="top"><div class="ws">${WORKSPACE}</div>
          <div class="jump">${ic('search').replace('<svg', '<svg width="14" height="14"')}Search or jump to…<kbd>Ctrl K</kbd></div>
          <div class="credits" data-k="credits">${ic('coins')}<b data-k="bal">800</b><span>credits</span></div>
          <div class="avatar">M</div></div>
        <div class="content">${content}</div>
      </div>
    </div>
  </div>`;
}

function peopleRow(p, i, { check = true } = {}) {
  return `<div class="tr" data-k="row${i}">
    <div>${check ? `<div class="cb" data-k="cb${i}">${ic('check')}</div>` : ''}</div>
    <div class="who"><div class="ini" style="background:${p.av[0]};color:${p.av[1]}">${initials(p.name)}</div><span>${p.name}</span></div>
    <div class="ttl">${p.title}</div>
    <div class="co"><div class="coini" style="background:${p.ca[0]};color:${p.ca[1]}">${p.co[0]}</div><span>${p.co}</span></div>
    <div class="em" data-k="em${i}"><span data-k="emt${i}">${mask(p.email)}</span><span data-k="emc${i}" style="display:none">${ic('copy')}</span></div>
    <div class="acts"><div class="bp" data-k="acc${i}">${ic('mail')}<span data-k="acct${i}">Access email</span><span class="cr">2 cr</span></div></div>
  </div>`;
}

function buildPeopleApp(parent) {
  const rail = [
    ['Job title', 'briefcase', ''], ['Seniority', 'award', 'c1'], ['Department', 'layers', ''],
    ['Company', 'building', ''], ['Company location', 'pin', 'c2'], ['Company industry', 'factory', ''],
  ];
  const content = `
    <div data-k="v-people">
      <div class="ph"><h3>Find people</h3><div class="right"><div class="b2">${ic('bookmark')}Saved searches</div><div class="b2">${ic('download')}Export CSV</div></div></div>
      <div class="toolbar"><div class="b2">${ic('sliders')}Hide filters</div>
        <div class="search" data-k="search">${ic('search').replace('<svg', '<svg width="15" height="15" style="color:#6b6b75"')}<span data-k="q"></span></div>
        <div class="b2" style="margin-left:auto">Sort: Relevance</div></div>
      <div class="body">
        <div class="rail"><div class="rh">Filters <span class="cnt" data-k="fcnt">0</span></div>
          ${rail.map(([n, i, k]) => `<div class="row" data-k="rail-${n}">${ic(i)}${n}${k ? `<span class="dotp" data-k="${k}dot"></span><div class="chips" data-k="${k}"><span class="fchip">${k === 'c1' ? 'VP' : 'Texas'} ${ic('x').replace('<svg', '<svg width="11" height="11"')}</span></div>` : ''}</div>`).join('')}
        </div>
        <div class="table">
          <div class="tr th"><div></div><div>Name</div><div>Job title</div><div>Company</div><div>Email</div><div></div></div>
          ${PEOPLE.map((p, i) => peopleRow(p, i)).join('')}
          <div data-k="skel" class="layer" style="top:38px;background:#fff">
            ${[0, 1, 2, 3, 4, 5].map((i) => `<div style="height:54px;border-bottom:1px solid #e4e4e8;display:flex;align-items:center;gap:14px;padding:0 46px"><div style="width:30px;height:30px;border-radius:50%;background:#ededf0"></div><div data-k="sk${i}" style="height:10px;width:${180 + (i % 3) * 40}px;border-radius:5px;background:linear-gradient(90deg,#ededf0,#f6f6f7,#ededf0);background-size:200% 100%"></div><div style="height:10px;width:140px;border-radius:5px;background:#ededf0;margin-left:60px"></div></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="bulk" data-k="bulk"><span data-k="bulkn">3 selected</span><div class="b2" data-k="addto">${ic('listPlus')}Add to list</div><div style="color:#6b6b75;padding:0 6px">${ic('x').replace('<svg', '<svg width="16" height="16"')}</div></div>
      <div class="pop" data-k="pop"><div class="ph2">ADD 3 TO LIST</div>
        <div class="it" data-k="pick">${ic('list')}${LIST_NAME}</div><div class="it">${ic('list')}Conference follow-ups</div><div class="it" style="color:#6b6b75">${ic('plus')}New list</div></div>
      <div class="toast" data-k="toast">${ic('check2')}Added 3 to "${LIST_NAME}"<u>Open list</u></div>
    </div>
    <div data-k="v-list" style="display:none">
      <div class="ph"><h3>${LIST_NAME}</h3><div class="sub">People · 3 saved</div>
        <div class="right"><div class="b2">${ic('search')}Add from search</div><div class="b2 bgr" data-k="export" style="background:var(--grad-action);color:#fff;border:0">${ic('download')}<span data-k="exportt">Export CSV</span></div></div></div>
      <div class="table" style="max-width:100%">
        <div class="tr th"><div></div><div>Name</div><div>Job title</div><div>Company</div><div>Email</div><div></div></div>
        ${PEOPLE.slice(0, 3).map((p, i) => peopleRow(p, 10 + i, { check: false })).join('')}
      </div>
      <div class="pop" data-k="tip" style="width:auto;padding:8px 12px;background:#141417;color:#fff;border:0;font-weight:600;font-size:12.5px">Spends 20 credits</div>
    </div>`;
  const win = node(shell({ active: 'People', url: '/app/people', content }), parent);
  // List view rows: Jordan is already revealed by then.
  q(win, 'emt10').textContent = PEOPLE[0].email;
  q(win, 'em10').classList.add('rev');
  q(win, 'emc10').style.display = '';
  q(win, 'acc10').style.display = 'none';
  return win;
}

// Measure points inside a window (window-local coordinates, untransformed).
function measure(win, keys) {
  const saved = win.style.transform;
  win.style.transform = 'none';
  const base = win.getBoundingClientRect();
  const out = {};
  for (const [name, el] of Object.entries(keys)) {
    const r = el.getBoundingClientRect();
    out[name] = { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width, h: r.height, l: r.left - base.left, t: r.top - base.top };
  }
  win.style.transform = saved;
  return out;
}

// A camera maps window-local points to the screen: screen = pos + p * s.
const toScreen = (cam, p) => ({ x: cam.x + p.x * cam.s, y: cam.y + p.y * cam.s });

// ---------------------------------------------------------------------------
// Cursor and click ripples
// ---------------------------------------------------------------------------
const CURSOR = []; // { t, at: () => {x,y} | {x,y} } waypoints, absolute times
const CLICKS = [];
function cursorTo(t, at) {
  if (Number.isFinite(t)) CURSOR.push({ t, at });
}
function click(t) {
  if (Number.isFinite(t)) CLICKS.push(t);
}
const ripples = [0, 1, 2].map(() => node('<div class="ripple" style="opacity:0"></div>', fxEl));
function cursorFrame(t, visibleWindows) {
  const on = visibleWindows.some(([a, b]) => t >= a && t <= b);
  show(cursorEl, on);
  if (!on || !CURSOR.length) {
    for (const r of ripples) r.style.opacity = '0';
    return;
  }
  const pts = CURSOR.filter((c) => visibleWindows.some(([a, b]) => c.t >= a - 0.01 && c.t <= b + 0.01)).sort((a, b) => a.t - b.t);
  const resolve = (c) => (typeof c.at === 'function' ? c.at(t) : c.at);
  let i = pts.findIndex((c) => c.t > t);
  let pos;
  if (i === -1) pos = resolve(pts.at(-1));
  else if (i === 0) pos = resolve(pts[0]);
  else {
    const a = pts[i - 1];
    const b = pts[i];
    const k = prog(t, a.t, b.t, ease.inOut);
    const pa = resolve(a);
    const pb = resolve(b);
    pos = { x: lerp(pa.x, pb.x, k), y: lerp(pa.y, pb.y, k) };
  }
  const press = CLICKS.reduce((m, c) => Math.max(m, t >= c - 0.06 && t < c + 0.14 ? 1 : 0), 0);
  const size = TALL ? 1.25 : 1;
  put(cursorEl, { x: pos.x - 6 * size, y: pos.y - 4 * size, s: size * (press ? 0.86 : 1) });
  cursorEl.style.transformOrigin = '6px 4px';
  // ripples for the most recent clicks
  const recent = CLICKS.filter((c) => t >= c && t < c + 0.5).slice(-3);
  ripples.forEach((r, k) => {
    const c = recent[k];
    if (c === undefined) return (r.style.opacity = '0');
    const p = prog(t, c, c + 0.5, ease.out);
    put(r, { x: pos.x, y: pos.y, s: lerp(0.2, 1.5, p), o: 1 - p });
  });
}
const CURSOR_WINDOWS = [];

// ---------------------------------------------------------------------------
// Scene: hook
// ---------------------------------------------------------------------------
const BUILD = {};
const UPDATE = {};

BUILD.hook = (s, root) => {
  const qy = TALL ? 600 : 200;
  const qs = TALL ? 96 : 84;
  const qEl = node(`<div class="q" style="top:${qy}px;font-size:${qs}px">${TALL ? 'Still guessing<br>' : 'Still guessing '}<span class="hl">work emails?</span></div>`, root);
  const stop = node(`<div class="q" style="top:${TALL ? 880 : 470}px;font-size:${TALL ? 120 : 112}px;opacity:0">Stop guessing.</div>`, root);
  const gy = TALL ? 1180 : 600;
  const guesses = HOOK_GUESSES.map((g, i) =>
    node(`<div class="guess" style="top:${gy}px;font-size:${TALL ? 50 : 58}px"><s style="--strike:0">${g.text.replace('???', '<span style="color:#CF70FF">???</span>')}</s></div>`, root),
  );
  const tags = HOOK_GUESSES.map(() => node('<div class="tag" style="opacity:0">✕ bounced</div>', root));
  return { qEl, stop, guesses, tags, gy };
};
UPDATE.hook = (c, lt, s) => {
  put(c.qEl, { y: lerp(30, 0, prog(lt, 0.0, 0.45, ease.out4)), o: prog(lt, 0, 0.35) * (1 - prog(lt, 3.0, 3.2)), blur: (1 - prog(lt, 0, 0.4)) * 10 });
  // A log of guesses: the newest sits in the middle, older ones are struck
  // through and pushed up, fading as they go.
  const latest = HOOK_GUESSES.filter((g) => lt >= g.t).length - 1;
  const arrive = latest >= 0 ? prog(lt, HOOK_GUESSES[latest].t, HOOK_GUESSES[latest].t + 0.22, ease.out4) : 0;
  const gap = TALL ? 84 : 86;
  const gone = prog(lt, 3.05, 3.3, ease.in);
  HOOK_GUESSES.forEach((g, i) => {
    const el = c.guesses[i];
    const tag = c.tags[i];
    if (i > latest) {
      el.style.opacity = '0';
      tag.style.opacity = '0';
      return;
    }
    const age = latest - i - (1 - arrive); // slots above the newest, animated
    const w = el.offsetWidth || 600;
    const kIn = i === latest ? arrive : 1;
    const o = (age <= 0 ? 1 : Math.max(0, 0.55 - (age - 1) * 0.22)) * (1 - gone);
    put(el, { x: W / 2 - w / 2, y: -Math.max(0, age) * gap, s: lerp(1.3, 1, kIn) * (i === latest ? 1 : 0.92), o: o * kIn, blur: (1 - kIn) * 8 + gone * 6 });
    const struck = i < latest ? prog(lt, HOOK_GUESSES[i + 1].t, HOOK_GUESSES[i + 1].t + 0.12) : 0;
    el.firstElementChild.style.setProperty('--strike', String(struck));
    const kt = prog(lt, HOOK_GUESSES[i + 1]?.t ?? 99, (HOOK_GUESSES[i + 1]?.t ?? 99) + 0.2, ease.back);
    put(tag, { x: W / 2 + w * 0.46 + 24, y: c.gy - Math.max(0, age) * gap + 14, s: lerp(0.6, 0.92, kt), o: kt * o });
  });
  // the last guess pulses its question marks, then "Stop guessing." slams in
  const ks = prog(lt, 3.2, 3.45, ease.back);
  put(c.stop, { s: lerp(1.6, 1, ks), o: prog(lt, 3.2, 3.3), blur: (1 - prog(lt, 3.2, 3.4)) * 14 });
  c.stop.style.textShadow = `0 0 ${40 * ks}px rgba(190,61,255,.7)`;
  // everything rushes toward the camera into the flash
  const kz = prog(lt, 3.7, 4.0, ease.in);
  put(c.root, { s: 1 + kz * 0.5, o: 1 - kz * 0.6, blur: kz * 12 });
};

// ---------------------------------------------------------------------------
// Scene: brand
// ---------------------------------------------------------------------------
BUILD.brand = (s, root) => {
  const lw = TALL ? 900 : 980;
  const lh = (lw * 150) / 560;
  const cx = W / 2;
  const cy = TALL ? 820 : 430;
  const ring = node(`<div class="abs" style="width:300px;height:300px;border-radius:50%;border:3px solid #CF70FF;box-shadow:0 0 60px #AA00FF, inset 0 0 40px #AA00FF"></div>`, root);
  const logo = node(`<img class="abs" src="/frontend/public/logos/datapit-logo-dark.svg" style="width:${lw}px;height:${lh}px">`, root);
  const tag = caption(root, {
    head: '*Find work emails.* Build prospect lists.',
    pos: TALL ? { left: 90, top: cy + lh / 2 + 60, width: 900 } : { left: 260, top: cy + lh / 2 + 50, width: 1400 },
  });
  tag.inner.style.textAlign = 'center';
  tag.inner.querySelector('h2').style.fontSize = TALL ? '78px' : '68px';
  return { ring, logo, tag, lw, lh, cx, cy };
};
UPDATE.brand = (c, lt, s) => {
  const k = s.dur / 4;
  const kl = prog(lt, 0.05 * k, 0.75 * k, ease.out4);
  put(c.logo, { x: c.cx - c.lw / 2, y: c.cy - c.lh / 2, s: lerp(0.82, 1, kl), o: prog(lt, 0, 0.25 * k), blur: (1 - kl) * 10 });
  c.logo.style.clipPath = `inset(0 ${(1 - prog(lt, 0.05 * k, 0.6 * k, ease.out)) * 100}% 0 0)`;
  const kr = prog(lt, 0, 0.9 * k, ease.out);
  put(c.ring, { x: c.cx - 150 - c.lw * 0.36, y: c.cy - 150, s: lerp(0.2, 4.2, kr), o: (1 - kr) * 0.9 });
  capUpdate(c.tag, lt, 0.55 * k);
  // white flash from the hook decays here
  flashEl.style.opacity = String(Math.max(0, 1 - lt / 0.35) * 0.9);
};

// ---------------------------------------------------------------------------
// People app: search -> reveal -> lists (one continuous window in the wide cut)
// ---------------------------------------------------------------------------
const PEOPLE_SCENES = ['search', 'reveal', 'lists'];
const appLayer = node('<div class="layer" style="z-index:4"></div>', scenesEl);
let PA = null; // people app context
function buildPeople() {
  const win = buildPeopleApp(appLayer);
  const R = measure(win, {
    search: q(win, 'search'),
    sen: q(win, 'rail-Seniority'),
    loc: q(win, 'rail-Company location'),
    acc0: q(win, 'acc0'),
    em0: q(win, 'em0'),
    who0: q(win, 'row0').querySelector('.who'),
    cb0: q(win, 'cb0'), cb1: q(win, 'cb1'), cb2: q(win, 'cb2'),
    credits: q(win, 'credits'),
    navLists: q(win, 'nav-Lists'),
    openList: q(win, 'toast').querySelector('u'),
    table: win.querySelector('.table'),
  });
  // hidden parts: measure with them shown
  const pv = q(win, 'v-people');
  const lv = q(win, 'v-list');
  q(win, 'bulk').style.transform = 'translateX(-50%)'; // as it sits at runtime
  Object.assign(R, measure(win, { addto: q(win, 'addto'), bulk: q(win, 'bulk') }));
  pv.style.display = 'none';
  lv.style.display = '';
  Object.assign(R, measure(win, { export: q(win, 'export') }));
  lv.style.display = 'none';
  pv.style.display = '';
  // the popover opens above "Add to list"
  const pop = q(win, 'pop');
  pop.style.left = `${R.addto.x - 125 - SIDE_W}px`;
  pop.style.bottom = '76px';
  Object.assign(R, measure(win, { pick: q(win, 'pick') }));
  const tip = q(win, 'tip');
  // under the button, right-aligned (content starts 90px down, after chrome + top bar)
  tip.style.left = 'auto';
  tip.style.right = `${1140 - (R.export.l + R.export.w)}px`;
  tip.style.top = `${R.export.t - 90 + R.export.h + 10}px`;
  tip.style.whiteSpace = 'nowrap';
  PA = { win, R };
}

const BASE_CAM = TALL ? { x: -330 * 1.33, y: 640, s: 1.33 } : { x: 712, y: 178, s: 1 };
// Tall: the filters first (left of the window), then pan to the results.
const TALL_FILTERS = { x: -60 * 1.33, y: 640, s: 1.33 };
function peopleCam(t) {
  const cur = scenes.find((s) => t >= s.start && t < s.end);
  if (!cur || !PEOPLE_SCENES.includes(cur.id)) return null;
  const lt = t - cur.start;
  const idx = scenes.indexOf(cur);
  const prevPeople = idx > 0 && PEOPLE_SCENES.includes(scenes[idx - 1].id);
  const nextPeople = idx < scenes.length - 1 && PEOPLE_SCENES.includes(scenes[idx + 1].id);
  let cam = { ...BASE_CAM, ry: 0, o: 1, blur: 0 };
  if (TALL && cur.id === 'search') {
    const kp = prog(t, B.rows - 0.05, B.rows + 0.55, ease.inOut);
    cam.x = lerp(TALL_FILTERS.x, BASE_CAM.x, kp);
  }
  if (!prevPeople) {
    const k = prog(lt, 0, 0.9 * Math.min(1, cur.dur / 6), ease.out4);
    cam = { ...cam, x: cam.x + (1 - k) * (TALL ? 0 : 320), y: cam.y + (1 - k) * (TALL ? 260 : 40), s: cam.s * lerp(0.9, 1, k), ry: TALL ? 0 : (1 - k) * -16, rx: TALL ? (1 - k) * 14 : 0, o: k };
  }
  if (cur.id === 'reveal') {
    const k = cur.dur / 8;
    const zin = prog(lt, 0.15 * k, 1.0 * k, ease.inOut) * (1 - prog(lt, 4.1 * k, 5.0 * k, ease.inOut));
    const Z = TALL ? 1.9 : 1.45;
    // wide: keep the row from the name to the button in view, right of the caption
    const zoomed = TALL
      ? { x: 540 - ((PA.R.em0.x + PA.R.acc0.x) / 2) * Z, y: 1060 - PA.R.em0.y * Z, s: Z }
      : { x: 770 - (PA.R.who0.l - 12) * Z, y: 560 - PA.R.em0.y * Z, s: Z };
    cam.x = lerp(cam.x, zoomed.x, zin);
    cam.y = lerp(cam.y, zoomed.y, zin);
    cam.s = lerp(cam.s, zoomed.s, zin);
  }
  if (cur.id === 'lists' && !TALL) {
    const k = cur.dur / 8;
    const zb = prog(lt, 1.2 * k, 1.8 * k, ease.inOut) * (1 - prog(lt, 3.3 * k, 3.9 * k, ease.inOut));
    const Z = TALL ? 1.25 : 1.12;
    const target = { x: PA.R.bulk.x, y: PA.R.bulk.y - 80 };
    const focus = TALL ? { x: 540, y: 1150 } : { x: 712 + target.x * Z, y: 700 };
    cam.x = lerp(cam.x, focus.x - target.x * Z, zb);
    cam.y = lerp(cam.y, focus.y - target.y * Z, zb);
    cam.s = lerp(cam.s, Z, zb);
  }
  if (!nextPeople) {
    const ko = prog(lt, cur.dur - 0.3, cur.dur, ease.in);
    cam.o *= 1 - ko;
    cam.blur = ko * 8;
    cam.s *= lerp(1, 0.97, ko);
  }
  return cam;
}
const scrimFor = (t) => {
  const r = S('reveal');
  if (!r || TALL) return TALL ? 0.0 : 0;
  const lt = t - r.start;
  const k = r.dur / 8;
  return prog(lt, 0.15 * k, 1.0 * k) * (1 - prog(lt, 5.0 * k, 5.4 * k));
};

function updatePeople(t) {
  const cam = peopleCam(t);
  show(appLayer, !!cam);
  if (!cam) return;
  const { win, R } = PA;
  put(win, { x: cam.x, y: cam.y, s: cam.s, ry: cam.ry, rx: cam.rx, o: cam.o, blur: cam.blur, persp: cam.ry || cam.rx ? 1800 : 0 });
  scrim.style.opacity = String(scrimFor(t));

  // search: typing, filters, results
  const query = 'VP Engineering';
  const n = Math.floor(prog(t, B.typeFrom, B.typeTo, ease.lin) * query.length);
  const typing = t >= B.typeFrom - 0.35;
  q(win, 'search').classList.toggle('focus', typing && t < B.rows + 0.8);
  q(win, 'q').innerHTML = typing
    ? `${query.slice(0, n)}${t < B.rows && Math.floor(t * 2.4) % 2 === 0 ? '<span class="caret"></span>' : ''}`
    : '<span class="ph-t">Search by name or title…</span>';
  const f1 = prog(t, B.chip1, B.chip1 + 0.3, ease.back);
  const f2 = prog(t, B.chip2, B.chip2 + 0.3, ease.back);
  for (const [k, f] of [['c1', f1], ['c2', f2]]) {
    const chip = q(win, k);
    show(chip, f > 0);
    put(chip.firstElementChild, { s: lerp(0.5, 1, f), o: f });
    put(q(win, `${k}dot`), { s: f, o: f });
  }
  q(win, 'fcnt').textContent = String((t >= B.chip1 ? 1 : 0) + (t >= B.chip2 ? 1 : 0));
  // skeleton while the search runs, then rows cascade in
  const skel = q(win, 'skel');
  const loading = t >= B.typeFrom && t < B.rows;
  show(skel, t < B.rows + 0.25);
  skel.style.opacity = String(t < B.typeFrom ? 1 : 1 - prog(t, B.rows, B.rows + 0.25));
  for (let i = 0; i < 6; i++) q(win, `sk${i}`).style.backgroundPosition = `${loading ? -((t * 160 + i * 30) % 200) : 0}% 0`;
  PEOPLE.forEach((p, i) => {
    const row = q(win, `row${i}`);
    const k = prog(t, B.rows + i * 0.07, B.rows + i * 0.07 + 0.35, ease.out4);
    put(row, { y: lerp(14, 0, k), o: k });
  });

  // reveal: Jordan's row
  const pressed = t >= B.revealClick - 0.05 && t < B.revealClick + 0.12;
  const acc = q(win, 'acc0');
  put(acc, { s: pressed ? 0.93 : 1 });
  q(win, 'acct0').textContent = t >= B.revealClick && t < B.revealDone ? 'Revealing…' : 'Access email';
  show(acc, t < B.revealDone);
  const kd = prog(t, B.revealDone, B.revealDone + 0.7, ease.lin);
  const em = q(win, 'em0');
  em.classList.toggle('rev', t >= B.revealDone);
  q(win, 'emt0').textContent = t < B.revealDone ? mask(PEOPLE[0].email) : scramble(PEOPLE[0].email, mask(PEOPLE[0].email).padEnd(PEOPLE[0].email.length, ' '), kd, 3);
  show(q(win, 'emc0'), t >= B.revealDone + 0.7);
  const glow = prog(t, B.revealDone, B.revealDone + 0.2) * (1 - prog(t, B.revealDone + 1.0, B.revealDone + 1.8));
  q(win, 'row0').style.background = glow > 0 ? `rgba(124,0,186,${0.09 * glow})` : '';

  // credit badge
  q(win, 'bal').textContent = fmt(balanceAt(t));
  const pulse = SPEND.reduce((m, e) => Math.max(m, t >= e.t && t < e.t + 0.6 ? 1 - (t - e.t) / 0.6 : 0), 0);
  put(q(win, 'credits'), { s: 1 + 0.12 * pulse });
  q(win, 'credits').style.boxShadow = pulse ? `0 0 0 ${4 * pulse}px rgba(170,0,255,.25)` : '';

  // lists: select three, add to list, open the list, export
  B.listChecks.forEach((ct, i) => {
    const on = t >= ct;
    q(win, `cb${i}`).classList.toggle('on', on);
    q(win, `row${i}`).classList.toggle('sel', on && t < B.listView);
  });
  const bulk = q(win, 'bulk');
  const kb = prog(t, B.bulkIn, B.bulkIn + 0.35, ease.back) * (1 - prog(t, B.pickClick + 0.1, B.pickClick + 0.35));
  show(bulk, kb > 0.001);
  put(bulk, { x: -bulk.offsetWidth / 2, y: lerp(70, 0, kb), o: kb });
  const pop = q(win, 'pop');
  const kp = prog(t, B.addClick + 0.05, B.addClick + 0.25, ease.out) * (1 - prog(t, B.pickClick + 0.05, B.pickClick + 0.2));
  show(pop, kp > 0.001);
  put(pop, { y: lerp(10, 0, kp), s: lerp(0.96, 1, kp), o: kp });
  q(win, 'pick').classList.toggle('hov', t >= B.pickClick - 0.45);
  const toast = q(win, 'toast');
  const kt = prog(t, B.pickClick + 0.15, B.pickClick + 0.45, ease.back) * (1 - prog(t, B.listView + 0.6, B.listView + 0.9));
  show(toast, kt > 0.001);
  put(toast, { y: lerp(30, 0, kt), o: kt });
  // switch to the list
  const listOn = t >= B.listView;
  show(q(win, 'v-people'), !listOn);
  show(q(win, 'v-list'), listOn);
  q(win, 'nav-People').classList.toggle('on', !listOn);
  q(win, 'nav-Lists').classList.toggle('on', listOn);
  win.querySelector('.url').lastChild.textContent = listOn ? 'datapit.io/app/lists/q4-texas-pipeline' : 'datapit.io/app/people';
  if (listOn) {
    const kv = prog(t, B.listView, B.listView + 0.35, ease.out);
    put(q(win, 'v-list'), { y: lerp(12, 0, kv), o: kv });
    const tip = q(win, 'tip');
    const ktip = prog(t, B.exportHover, B.exportHover + 0.2) * (1 - prog(t, B.exportClick, B.exportClick + 0.15));
    show(tip, ktip > 0.001);
    put(tip, { y: lerp(6, 0, ktip), o: ktip });
    q(win, 'exportt').textContent = t >= B.exportClick && t < B.exportClick + 0.4 ? 'Exporting…' : 'Export CSV';
    put(q(win, 'export'), { s: t >= B.exportClick - 0.05 && t < B.exportClick + 0.12 ? 0.94 : 1 });
  }
}

// Floating effects owned by the people scenes: "-2 credits", team note, CSV file.
const flyReveal = node('<div class="fly" style="opacity:0">−2 credits</div>', fxEl);
const flyExport = node('<div class="fly" style="opacity:0">−20 credits</div>', fxEl);
const teamNote = node(
  `<div class="note" style="opacity:0;width:${TALL ? 760 : 470}px">
     <div class="av"><div style="background:#ede9fe;color:#6d28d9">M</div><div style="background:#e0f2fe;color:#0369a1">P</div><div style="background:#d1fae5;color:#047857">S</div></div>
     <div class="t">Your whole team sees it, free</div>
     <div class="s">A contact revealed once costs nothing for anyone else in the workspace.</div></div>`,
  fxEl,
);
const csvFile = node(
  `<div class="file" style="opacity:0;width:330px"><div class="ic">CSV</div><div><b>q4-texas-pipeline.csv</b><span>3 people · name, title, company, email</span></div></div>`,
  fxEl,
);
function flyChip(el, t, t0, from, to) {
  const k = prog(t, t0, t0 + 0.75, ease.inOut);
  const o = prog(t, t0, t0 + 0.12) * (1 - prog(t, t0 + 0.6, t0 + 0.8));
  show(el, o > 0.001);
  const arc = Math.sin(k * Math.PI) * -80;
  put(el, { x: lerp(from.x, to.x, k) - 60, y: lerp(from.y, to.y, k) + arc - 20, s: lerp(1.15, 0.7, k), o });
}
function updatePeopleFx(t) {
  const cam = peopleCam(t);
  if (cam && PA) {
    flyChip(flyReveal, t, B.revealDone, toScreen(cam, PA.R.acc0), toScreen(cam, PA.R.credits));
    flyChip(flyExport, t, B.exportClick + 0.4, toScreen(cam, PA.R.export), toScreen(cam, PA.R.credits));
  } else {
    show(flyReveal, false);
    show(flyExport, false);
  }
  const r = S('reveal');
  const k = r.dur / 8;
  const kn = prog(t, r.start + 4.6 * k, r.start + 5.0 * k, ease.back) * (1 - prog(t, r.end - 0.45, r.end - 0.15));
  show(teamNote, kn > 0.001);
  put(teamNote, TALL ? { x: 160, y: lerp(1700, 1660, kn), s: lerp(0.9, 1, kn), o: kn } : { x: 1330, y: lerp(800, 760, kn), s: lerp(0.9, 1, kn), o: kn });
  // the CSV file pops out of the export button and floats free
  const l = S('lists');
  const kf = prog(t, B.exportClick + 0.35, B.exportClick + 0.9, ease.back);
  const fo = kf * (1 - prog(t, l.end - 0.35, l.end - 0.05));
  show(csvFile, fo > 0.001);
  if (cam && PA && fo > 0) {
    const from = toScreen(cam, PA.R.export);
    const to = TALL ? { x: 540 - 165, y: 1680 } : { x: 1450, y: 700 };
    const drift = Math.sin((t - B.exportClick) * 2) * 6;
    put(csvFile, { x: lerp(from.x - 115, to.x, kf), y: lerp(from.y, to.y, kf) + drift, s: lerp(0.4, 1.1, kf), r: lerp(-8, 3, kf), o: fo });
  }
}

// ---------------------------------------------------------------------------
// Scene: search / reveal / lists captions + cursor paths
// ---------------------------------------------------------------------------
BUILD.search = (s, root) => ({
  cap: caption(root, { eyebrow: 'People search', head: 'Search *people* and companies.', sub: 'Filter by title, seniority, company and location. Searching and filtering cost nothing.' }),
});
UPDATE.search = (c, lt, s) => capUpdate(c.cap, lt, 0.35 * Math.min(1, s.dur / 6));

BUILD.reveal = (s, root) => ({
  cap: caption(root, { eyebrow: 'Reveal', head: 'Reveal a work email in *one click.*', sub: '2 credits a reveal. Once anyone on your team reveals a contact, it’s free for the whole workspace.' }),
});
UPDATE.reveal = (c, lt, s) => capUpdate(c.cap, lt, 0.3);

BUILD.lists = (s, root) => ({
  cap: caption(root, { eyebrow: 'Lists & export', head: 'Build lists. *Export* to CSV.', sub: 'Save people into named lists, then download them as one file for 20 credits.' }),
});
UPDATE.lists = (c, lt, s) => capUpdate(c.cap, lt, 0.3);

function peopleCursor() {
  const pt = (key, dx = 0, dy = 0) => (t) => {
    const cam = peopleCam(t) || BASE_CAM;
    const p = PA.R[key];
    return toScreen(cam, { x: p.x + dx, y: p.y + dy });
  };
  const s = S('search');
  if (s) {
    const k = s.dur / 10;
    CURSOR_WINDOWS.push([s.start + 0.8 * k, s.end]);
    cursorTo(s.start + 0.8 * k, pt('search', 260, 260));
    cursorTo(s.start + 1.25 * k, pt('search', 40, 2));
    click(s.start + 1.3 * k);
    cursorTo(s.start + 3.15 * k, pt('search', 60, 8));
    cursorTo(s.start + 3.45 * k, pt('sen', -40, -6));
    click(B.chip1 - 0.05);
    cursorTo(s.start + 3.85 * k, pt('loc', -30, -6));
    click(B.chip2 - 0.05);
    cursorTo(s.start + 5.0 * k, pt('em0', 40, 120));
    cursorTo(s.end, pt('em0', 60, 140));
  }
  const r = S('reveal');
  if (r) {
    const k = r.dur / 8;
    CURSOR_WINDOWS.push([r.start, r.start + 4.2 * k]);
    cursorTo(r.start + 0.3 * k, pt('em0', 60, 140));
    cursorTo(r.start + 1.25 * k, pt('acc0', -10, 2));
    click(B.revealClick);
    cursorTo(r.start + 2.4 * k, pt('acc0', 40, 60));
    cursorTo(r.start + 4.2 * k, pt('acc0', 50, 70));
  }
  const l = S('lists');
  if (l) {
    const k = l.dur / 8;
    CURSOR_WINDOWS.push([l.start + 0.1 * k, l.start + 7.0 * k]);
    cursorTo(l.start + 0.1 * k, pt('cb0', 140, 90));
    cursorTo(l.start + 0.55 * k, pt('cb0'));
    B.listChecks.forEach((ct, i) => {
      cursorTo(ct - 0.06, pt(`cb${i}`));
      click(ct);
    });
    cursorTo(l.start + 2.15 * k, pt('addto'));
    click(B.addClick);
    cursorTo(l.start + 2.9 * k, pt('pick', -40, 0));
    click(B.pickClick);
    cursorTo(l.start + 3.8 * k, pt('openList', 0, 2));
    click(B.navLists);
    cursorTo(l.start + 4.8 * k, pt('export', 0, 4));
    cursorTo(B.exportClick - 0.05, pt('export', 4, 4));
    click(B.exportClick);
    cursorTo(l.start + 7.0 * k, pt('export', 120, 160));
  }
}

// ---------------------------------------------------------------------------
// Scene: company profile
// ---------------------------------------------------------------------------
BUILD.company = (s, root) => {
  const content = `
    <div style="display:flex;align-items:center;gap:6px;color:#6b6b75;font-weight:700;font-size:12.5px;margin-bottom:12px">${ic('chevL').replace('<svg', '<svg width="14" height="14"')}Companies</div>
    <div class="ph" style="align-items:center"><div class="coini" style="width:52px;height:52px;border-radius:12px;font-size:22px;background:#fae8ff;color:#a21caf">L</div>
      <div><h3>Lumacrest</h3><div class="sub" style="margin:2px 0 0">lumacrest.io</div></div>
      <div class="right"><div class="b2">${ic('listPlus')}Add to list</div></div></div>
    <div class="banner" data-k="banner">${ic('info')}Viewing this profile used 20 credits — revisiting it later is free.</div>
    <div class="card" data-k="info" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:14px">
      ${[['globe', 'lumacrest.io', 'color:#7c00ba'], ['factory', 'Computer software', ''], ['pin', 'Austin, Texas', ''], ['users', '51–200 employees', '']]
        .map(([i, v, st], n) => `<div data-k="f${n}" style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px;${st}">${ic(i).replace('<svg', '<svg width="16" height="16" style="color:#6b6b75"')}${v}</div>`).join('')}
      <div data-k="f4" style="grid-column:1/-1;display:flex;gap:8px"><span class="pill n">React</span><span class="pill n">AWS</span><span class="pill n">Snowflake</span><span class="pill n">HubSpot</span></div>
    </div>
    <div style="font-weight:800;font-size:15px;margin:4px 0 10px">Contacts · 3</div>
    <div class="table">
      <div class="tr th"><div></div><div>Name</div><div>Job title</div><div>Company</div><div>Email</div><div></div></div>
      ${[PEOPLE[0], { ...PEOPLE[0], name: 'Priya Natarajan', title: 'Head of Data', email: 'priya.natarajan@lumacrest.io', av: ['#ffe4e6', '#be123c'] }, { ...PEOPLE[0], name: 'Leo Park', title: 'Engineering Manager', email: 'leo.park@lumacrest.io', av: ['#d1fae5', '#047857'] }]
        .map((p, i) => peopleRow(p, 20 + i, { check: false })).join('')}
    </div>`;
  const win = node(shell({ active: 'Companies', url: '/app/companies/lumacrest', content, height: 760 }), root);
  q(win, 'emt20').textContent = PEOPLE[0].email;
  q(win, 'em20').classList.add('rev');
  q(win, 'emc20').style.display = '';
  q(win, 'acc20').style.display = 'none';
  const cap = caption(root, { eyebrow: 'Companies', head: 'Open any *company.*', sub: 'Its details and the people who work there. The first view costs 20 credits; revisits are free.' });
  return { win, cap };
};
UPDATE.company = (c, lt, s, t) => {
  const k = s.dur / 6;
  const ke = prog(lt, 0, 0.8, ease.out4);
  const push = prog(lt, 0.8, s.dur, ease.inOut) * 0.03;
  put(c.win, TALL ? { x: 0, y: 700 + (1 - ke) * 200, s: 0.947 + push, o: ke } : { x: 712 + (1 - ke) * 300, y: 160, s: 1 + push, ry: (1 - ke) * -16, persp: 1800, o: ke });
  const kb = prog(lt, 1.0 * k, 1.3 * k, ease.back);
  put(q(c.win, 'banner'), { y: lerp(-8, 0, kb), o: kb });
  for (let n = 0; n < 5; n++) {
    const kf = prog(lt, (1.3 + n * 0.12) * k, (1.6 + n * 0.12) * k, ease.out4);
    put(q(c.win, `f${n}`), { y: lerp(10, 0, kf), o: kf });
  }
  for (let i = 0; i < 3; i++) {
    const kr = prog(lt, (2.0 + i * 0.12) * k, (2.35 + i * 0.12) * k, ease.out4);
    put(q(c.win, `row${20 + i}`), { y: lerp(12, 0, kr), o: kr });
  }
  q(c.win, 'bal').textContent = fmt(balanceAt(t));
  capUpdate(c.cap, lt, 0.35);
};

// ---------------------------------------------------------------------------
// Scene: Chrome extension (LinkedIn profile, then Gmail and a CRM)
// ---------------------------------------------------------------------------
function xcard({ tag, body, foot = 'REVEAL · 4 CR' }) {
  return `<div class="xcard"><div class="xh"><span class="led"></span><span class="xt">DATAPIT</span><span class="xtag">${tag}</span><span class="xx">×</span></div>
    <div class="xb">${body}</div><div class="xf"><span>${foot}</span><span>${tag.startsWith('LINK') ? 'SCAN' : 'REFRESH'}</span></div></div>`;
}
BUILD.extension = (s, root) => {
  const BW = 1140;
  const BH = TALL ? 900 : 790;
  const win = node(
    `<div class="bwin" style="width:${BW}px;height:${BH}px">
      <div class="chrome"><div class="dot" style="background:#ff5f57"></div><div class="dot" style="background:#febc2e"></div><div class="dot" style="background:#28c840"></div>
        <div class="tab" data-k="tab">Maya Okafor</div></div>
      <div class="urlbar"><span style="color:#888">‹ ›</span><div class="u">${ic('lock').replace('<svg', '<svg width="12" height="12"')}<span data-k="url">linkedin.com/in/maya-okafor</span></div><div class="ext">◈</div></div>
      <div class="page" data-k="p-li" style="background:#f3f2ef">
        <div class="prof"><div class="cover"></div><div class="pic">MO</div><div class="nm">Maya Okafor</div><div class="hd">VP Engineering at Orbitwell</div><div class="loc">Dallas, Texas · 500+ connections</div><div class="bt"><div>Message</div><div>More</div></div></div>
        <div class="prof" style="top:400px;padding:20px 24px"><div style="font-weight:700;font-size:18px;margin-bottom:8px">Experience</div><div class="ln" style="width:70%"></div><div class="ln" style="width:52%"></div><div class="ln" style="width:61%"></div><div class="ln" style="width:44%"></div></div>
        <div class="side2"><div class="ghost"><div class="ln" style="width:60%"></div><div class="ln"></div><div class="ln" style="width:80%"></div></div><div class="ghost"><div class="ln" style="width:50%"></div><div class="ln"></div><div class="ln" style="width:70%"></div></div></div>
      </div>
      <div class="page" data-k="p-mail" style="display:none"><div class="mail">
        <div class="ml">${[70, 55, 62, 48, 58].map((w) => `<div class="ln" style="width:${w}%;background:#dfe3ea"></div>`).join('')}</div>
        <div class="mr"><div class="subj">Intro: Lumacrest × Northpeak</div>
          <div class="from"><i style="background:#6d28d9">JB</i><div><b>Jordan Bennett</b> <span class="addr">&lt;jordan.bennett@lumacrest.io&gt;</span><div class="addr">to hannah.cole@vanteohealth.com, alex.tan@brightvane.io</div></div></div>
          <div class="ln" style="width:72%"></div><div class="ln" style="width:66%"></div><div class="ln" style="width:58%"></div><div class="ln" style="width:40%"></div></div>
      </div></div>
      <div class="page" data-k="p-crm" style="display:none"><div class="crm">
        <div class="cl"><div class="big">HC</div><div style="font-size:22px;font-weight:700;color:#33475b">Hannah Cole</div><div style="color:#516f90;font-size:14px">VP Engineering, Data at Vanteo Health</div>
          <div class="f">Email</div><div class="v mono">hannah.cole@vanteohealth.com</div><div class="f">Company</div><div class="v">Vanteo Health</div><div class="f">Lifecycle stage</div><div class="v">Lead</div></div>
        <div style="flex:1;padding:22px;display:flex;flex-direction:column;gap:14px"><div class="ghost"><div class="ln" style="width:40%"></div><div class="ln"></div><div class="ln" style="width:70%"></div></div><div class="ghost"><div class="ln" style="width:55%"></div><div class="ln" style="width:85%"></div></div></div>
      </div></div>
      <div class="abs" data-k="x-li">${xcard({ tag: 'LINK//SCAN', body: `
        <div data-k="x-load" style="display:flex;align-items:center;gap:10px;color:#7f8bb0"><span data-k="spin" style="width:16px;height:16px;border-radius:50%;border:2px solid rgba(34,211,238,.25);border-top-color:#22d3ee;display:inline-block"></span>Checking this profile against DataPit…</div>
        <div data-k="x-found" style="display:none"><span class="xpill ok" data-k="x-pill">✓ FOUND IN DATAPIT</span><div class="xn">Maya Okafor</div><div class="xs">VP Engineering · Orbitwell</div>
          <div class="xbtn" data-k="x-btn">REVEAL EMAIL · 4 CREDITS</div><div class="xval" data-k="x-val" style="display:none"></div></div>` })}</div>
      <div class="abs" data-k="x-mail">${xcard({ tag: 'MAIL//SCAN', body: `
        <span class="xpill ok">2 OF 3 IN DATAPIT</span>
        <div class="xp" style="margin-top:8px"><div class="xn" style="margin-top:0;font-size:14px">Jordan Bennett</div><div class="xs">VP of Engineering · Lumacrest</div><div class="xa">jordan.bennett@lumacrest.io</div><span class="xmini">REVEAL · 4 CR</span></div>
        <div class="xp"><div class="xn" style="margin-top:0;font-size:14px">Hannah Cole</div><div class="xs">VP Engineering, Data · Vanteo Health</div><div class="xa">hannah.cole@vanteohealth.com</div><span class="xmini">REVEAL · 4 CR</span></div>
        <div class="xp"><div class="xa" style="margin-top:0">alex.tan@brightvane.io</div><div class="xs">Not in DataPit</div></div>` })}</div>
      <div class="abs" data-k="x-crm">${xcard({ tag: 'CRM//SCAN', body: `
        <span class="xpill ok">1 OF 1 IN DATAPIT</span>
        <div class="xp" style="margin-top:8px"><div class="xn" style="margin-top:0;font-size:14px">Hannah Cole</div><div class="xs">VP Engineering, Data · Vanteo Health</div><div class="xa">hannah.cole@vanteohealth.com</div><span class="xmini">REVEAL · 4 CR</span></div>` })}</div>
    </div>`,
    root,
  );
  const cards = ['x-li', 'x-mail', 'x-crm'].map((k) => q(win, k));
  for (const c of cards) {
    c.style.left = `${BW - 340 - 26}px`;
    c.style.top = '0px';
  }
  const capA = caption(root, { eyebrow: 'Chrome extension', head: '*Free* Chrome extension.', sub: 'Check who’s in DataPit and reveal their work email without leaving the page.' });
  const capB = caption(root, { eyebrow: 'Chrome extension', head: 'Works where you *prospect.*' });
  const surfaces = ['LinkedIn', 'Sales Navigator', 'Gmail', 'Google Calendar', 'HubSpot', 'Salesforce', 'Company websites'];
  const chips = surfaces.map((n) => node(`<div class="surf" style="opacity:0;z-index:9"><i></i>${n}</div>`, root));
  const fly = node('<div class="fly" style="opacity:0">−4 credits</div>', root);
  return { win, cards, capA, capB, chips, fly, BW, BH };
};
const EXT_CAM = () => (TALL ? { x: -40, y: 690, s: 1 } : { x: 712, y: 150, s: 1 });
UPDATE.extension = (c, lt, s, t) => {
  const k = s.dur / 14;
  const montage = s.dur >= 10; // the tall cut keeps only LinkedIn
  const swap = (montage ? 7.5 : 8.4) * k;
  const ke = prog(lt, 0, 0.8, ease.out4);
  const base = EXT_CAM();
  const cam = { x: base.x + (1 - ke) * (TALL ? 0 : 300), y: base.y + (1 - ke) * (TALL ? 200 : 0), s: base.s };
  put(c.win, { ...cam, ry: TALL ? 0 : (1 - ke) * -16, persp: 1800, o: ke });

  // pages: LinkedIn, then Gmail, then the CRM (wide only)
  const mailAt = montage ? 7.6 * k : Infinity;
  const crmAt = montage ? 10.4 * k : Infinity;
  const page = lt >= crmAt ? 'crm' : lt >= mailAt ? 'mail' : 'li';
  show(q(c.win, 'p-li'), page === 'li');
  show(q(c.win, 'p-mail'), page === 'mail');
  show(q(c.win, 'p-crm'), page === 'crm');
  const pageIn = page === 'li' ? 1 : prog(lt, page === 'mail' ? mailAt : crmAt, (page === 'mail' ? mailAt : crmAt) + 0.3);
  q(c.win, `p-${page}`).style.opacity = String(pageIn);
  q(c.win, 'url').textContent = { li: 'linkedin.com/in/maya-okafor', mail: 'mail.google.com/mail/u/0/#inbox/FMfcgzQXJW', crm: 'app.hubspot.com/contacts/48213/record/0-1/90133' }[page];
  q(c.win, 'tab').textContent = { li: 'Maya Okafor', mail: 'Intro: Lumacrest × Northpeak', crm: 'Hannah Cole | Contact' }[page];

  // LinkedIn card: launcher -> loading -> found -> reveal
  const [li, mail, crm] = c.cards;
  const cardY = (el) => c.BH - el.firstElementChild.offsetHeight - 26;
  const kli = prog(lt, 1.0 * k, 1.35 * k, ease.back) * (page === 'li' ? 1 : 0);
  show(li, kli > 0.001);
  put(li, { x: 0, y: cardY(li) + lerp(30, 0, kli), s: lerp(0.85, 1, kli), o: kli });
  li.style.transformOrigin = '100% 100%';
  const found = lt >= 2.0 * k;
  show(q(c.win, 'x-load'), !found);
  show(q(c.win, 'x-found'), found);
  put(q(c.win, 'spin'), { r: lt * 540 });
  const clickT = B.extClick - s.start;
  const revealed = lt >= clickT + 0.35;
  show(q(c.win, 'x-btn'), !revealed);
  put(q(c.win, 'x-btn'), { s: lt >= clickT - 0.05 && lt < clickT + 0.12 ? 0.95 : 1 });
  q(c.win, 'x-btn').textContent = lt >= clickT && !revealed ? 'REVEALING…' : 'REVEAL EMAIL · 4 CREDITS';
  q(c.win, 'x-pill').textContent = revealed ? '✓ REVEALED' : '✓ FOUND IN DATAPIT';
  const val = q(c.win, 'x-val');
  show(val, revealed);
  val.textContent = scramble('maya.okafor@orbitwell.io', '************************', prog(lt, clickT + 0.35, clickT + 1.0, ease.lin), 5);

  // Gmail and CRM cards
  const kmail = page === 'mail' ? prog(lt, mailAt + 0.25, mailAt + 0.6, ease.back) : 0;
  show(mail, kmail > 0.001);
  put(mail, { y: cardY(mail) + lerp(30, 0, kmail), s: lerp(0.85, 1, kmail), o: kmail });
  mail.style.transformOrigin = '100% 100%';
  const kcrm = page === 'crm' ? prog(lt, crmAt + 0.25, crmAt + 0.6, ease.back) : 0;
  show(crm, kcrm > 0.001);
  put(crm, { y: cardY(crm) + lerp(30, 0, kcrm), s: lerp(0.85, 1, kcrm), o: kcrm });
  crm.style.transformOrigin = '100% 100%';

  // "-4 credits" off the reveal button
  const btnScreen = { x: cam.x + (c.BW - 26 - 170) * cam.s, y: cam.y + (c.BH - 80) * cam.s };
  const kf = prog(lt, clickT + 0.35, clickT + 1.2, ease.out);
  const fo = prog(lt, clickT + 0.35, clickT + 0.45) * (1 - prog(lt, clickT + 1.0, clickT + 1.3));
  show(c.fly, fo > 0.001);
  put(c.fly, { x: btnScreen.x - 60, y: btnScreen.y - kf * 140 - 40, s: lerp(1.1, 1, kf), o: fo });

  // captions, then the list of places it works
  capUpdate(c.capA, lt, 0.35, swap);
  capUpdate(c.capB, lt, swap + 0.2);
  if (!c.chipPos) {
    // flow the chips into rows under the headline
    const maxW = TALL ? 912 : 600;
    const x0 = TALL ? 84 : 112;
    let x = 0;
    let row = 0;
    c.chipPos = c.chips.map((chip) => {
      const w = chip.offsetWidth;
      if (x > 0 && x + w > maxW) {
        x = 0;
        row += 1;
      }
      const pos = { x: x0 + x, row };
      x += w + 14;
      return pos;
    });
  }
  const y0 = TALL ? 450 : 650;
  c.chips.forEach((chip, i) => {
    const step = 0.12 * (montage ? 1 : 0.6);
    const kc = prog(lt, swap + 0.6 + i * step, swap + 0.95 + i * step, ease.back);
    const { x, row } = c.chipPos[i];
    put(chip, { x, y: y0 + row * 78 + lerp(20, 0, kc), s: lerp(0.7, 1, kc), o: kc });
  });
};

// ---------------------------------------------------------------------------
// Scene: credits ledger (billing)
// ---------------------------------------------------------------------------
BUILD.credits = (s, root) => {
  const rows = [
    ['Extension reveal', -4, 'Maya Okafor', 'Just now', 'n'],
    ['Company view', -20, 'Lumacrest', '1 min ago', 'n'],
    ['CSV export', -20, '—', '2 min ago', 'n'],
    ['Reveal', -2, 'Jordan Bennett', '4 min ago', 'n'],
    ['Monthly grant', 800, '—', 'Dec 1', 'p'],
  ];
  const content = `
    <div class="ph"><h3>Billing</h3><div class="sub">Your plan, credit balance, and every credit movement on one ledger.</div></div>
    <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-bottom:16px">
      <div><div class="metric">Current plan</div><div>Free</div></div>
      <div><div class="metric">Your balance</div><div data-k="mbal">0</div></div>
      <div><div class="metric">Used this cycle</div><div data-k="mused">0</div></div>
    </div>
    <div style="font-weight:800;font-size:15px;margin:4px 0 10px">Transaction history</div>
    <div class="table">
      <div class="lt th"><div>Type</div><div>Credits</div><div>Contact</div><div>Date</div></div>
      ${rows.map(([type, d, who, when, pc], i) => `<div class="lt" data-k="l${i}"><div><span class="pill ${pc}">${type}</span></div><div class="${d > 0 ? 'pos' : 'neg'}">${d > 0 ? '+' : '−'}${fmt(Math.abs(d))}</div><div style="font-weight:600">${who}</div><div style="color:#6b6b75">${when}</div></div>`).join('')}
    </div>`;
  const win = node(shell({ active: 'Billing', url: '/app/billing', content, height: 700 }), root);
  const cap = caption(root, { eyebrow: 'Credits', head: 'Every credit, *accounted for.*', sub: 'Each seat gets its own monthly credits, and every spend lands on one ledger your workspace can see.' });
  return { win, cap, n: rows.length };
};
UPDATE.credits = (c, lt, s, t) => {
  const ke = prog(lt, 0, 0.8, ease.out4);
  put(c.win, { x: 712 + (1 - ke) * 300, y: 190, s: 1 + prog(lt, 0.8, s.dur, ease.inOut) * 0.03, ry: (1 - ke) * -16, persp: 1800, o: ke });
  const bal = balanceAt(t);
  const kc = prog(lt, 0.6, 1.8, ease.out);
  q(c.win, 'mbal').textContent = fmt(bal * kc);
  q(c.win, 'mused').textContent = fmt((START_BALANCE - bal) * kc);
  q(c.win, 'bal').textContent = fmt(bal);
  for (let i = 0; i < c.n; i++) {
    const kr = prog(lt, 1.0 + i * 0.3, 1.4 + i * 0.3, ease.out4);
    put(q(c.win, `l${i}`), { x: lerp(-30, 0, kr), o: kr });
  }
  capUpdate(c.cap, lt, 0.35);
};

// ---------------------------------------------------------------------------
// Scene: plans
// ---------------------------------------------------------------------------
BUILD.plans = (s, root) => {
  const cap = caption(root, { head: 'Start *free.*', pos: { left: 0, top: 170, width: W } });
  cap.inner.style.textAlign = 'center';
  cap.inner.querySelector('h2').style.fontSize = '110px';
  const a = node(`<div class="plan-card" style="width:600px"><div class="k">Free plan</div><div class="big">800</div><div class="u">credits every month</div></div>`, root);
  const b = node(`<div class="plan-card" style="width:600px"><div class="k">Paid seat blocks</div><div class="big"><span class="hl">$29</span></div><div class="u">a month for 5 paid seats + 1 free</div></div>`, root);
  const chips = ['No purchase needed', 'Free email verifier'].map((t) => node(`<div class="chip abs">${ic('check').replace('<svg', '<svg width="20" height="20" style="color:#CF70FF"')}${t}</div>`, root));
  return { cap, a, b, chips };
};
UPDATE.plans = (c, lt) => {
  c.chips.forEach((chip, i) => {
    const kc = prog(lt, 0.9 + i * 0.12, 1.2 + i * 0.12, ease.back);
    const cw = chip.offsetWidth;
    put(chip, { x: W / 2 + (i === 0 ? -cw - 12 : 12), y: 760 + lerp(16, 0, kc), o: kc });
  });
  capUpdate(c.cap, lt, 0.1);
  const ka = prog(lt, 0.3, 0.8, ease.back);
  const kb = prog(lt, 0.45, 0.95, ease.back);
  put(c.a, { x: W / 2 - 630, y: 420 + lerp(60, 0, ka), s: lerp(0.9, 1, ka), o: ka });
  put(c.b, { x: W / 2 + 30, y: 420 + lerp(60, 0, kb), s: lerp(0.9, 1, kb), o: kb });
  const n = prog(lt, 0.4, 1.4, ease.out);
  c.a.querySelector('.big').textContent = fmt(800 * n);
};

// ---------------------------------------------------------------------------
// Scene: call to action
// ---------------------------------------------------------------------------
BUILD.cta = (s, root) => {
  const lw = TALL ? 760 : 700;
  const lh = (lw * 150) / 560;
  const logo = node(`<img class="abs" src="/frontend/public/logos/datapit-logo-dark.svg" style="width:${lw}px;height:${lh}px">`, root);
  const cap = caption(root, {
    head: '*Find work emails.* Build prospect lists.',
    pos: TALL ? { left: 70, top: 760, width: 940 } : { left: 160, top: 440, width: 1600 },
  });
  cap.inner.style.textAlign = 'center';
  cap.inner.querySelector('h2').style.fontSize = TALL ? '92px' : '80px';
  const btn = node(`<div class="btn-cta abs">Start free at datapit.io ${ic('arrow').replace('<svg', '<svg width="34" height="34"')}</div>`, root);
  const chips = ['800 free credits every month', 'Free Chrome extension'].map((t) => node(`<div class="chip abs">${ic('check').replace('<svg', '<svg width="20" height="20" style="color:#CF70FF"')}${t}</div>`, root));
  return { logo, lw, lh, cap, btn, chips };
};
UPDATE.cta = (c, lt, s) => {
  const k = s.dur / 6;
  const kl = prog(lt, 0, 0.6 * k, ease.out4);
  put(c.logo, { x: W / 2 - c.lw / 2, y: (TALL ? 470 : 200) + lerp(30, 0, kl), s: lerp(0.9, 1, kl), o: kl, blur: (1 - kl) * 8 });
  capUpdate(c.cap, lt, 0.4 * k);
  const kb = prog(lt, 1.2 * k, 1.6 * k, ease.back);
  const pulse = 1 + 0.03 * Math.sin(Math.max(0, lt - 1.6 * k) * Math.PI * 2);
  const bw = c.btn.offsetWidth;
  put(c.btn, { x: W / 2 - bw / 2, y: (TALL ? 1200 : 690) + lerp(30, 0, kb), s: lerp(0.8, 1, kb) * (kb >= 1 ? pulse : 1), o: kb });
  c.btn.style.boxShadow = `0 18px 50px rgba(148,0,222,.45), 0 0 ${60 * kb * (pulse - 0.97) * 20}px rgba(190,61,255,.5)`;
  c.chips.forEach((chip, i) => {
    const kc = prog(lt, (1.7 + i * 0.15) * k, (2.0 + i * 0.15) * k, ease.back);
    const cw = chip.offsetWidth;
    const x = TALL ? W / 2 - cw / 2 : W / 2 + (i === 0 ? -cw - 12 : 12);
    const y = TALL ? 1400 + i * 84 : 860;
    put(chip, { x, y: y + lerp(16, 0, kc), o: kc });
  });
  // fade to black over the last second
  flashEl.style.background = '#05000a';
  flashEl.style.opacity = String(prog(lt, s.dur - 1.3, s.dur - 0.04, ease.inOut));
};

// ---------------------------------------------------------------------------
// Build everything, then expose seek()
// ---------------------------------------------------------------------------
async function init() {
  await document.fonts.load('800 40px "Montserrat Variable"');
  await document.fonts.load('500 20px "Montserrat Variable"');
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))));
  if (scenes.some((s) => PEOPLE_SCENES.includes(s.id))) buildPeople();
  for (const s of scenes) {
    const root = sceneRoot(s);
    s.root = root;
    s.ctx = BUILD[s.id](s, root);
    s.ctx.root = root;
  }
  await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))));
  peopleCursor();
  const e = S('extension');
  if (e) {
    const k = e.dur / 14;
    const base = EXT_CAM();
    const ctx = e.ctx;
    const btn = () => ({ x: base.x + (ctx.BW - 26 - 170) * base.s, y: base.y + (ctx.BH - 80) * base.s });
    CURSOR_WINDOWS.push([e.start + 2.4 * k, e.start + 5.4 * k]);
    cursorTo(e.start + 2.4 * k, () => ({ x: btn().x - 260, y: btn().y + 160 }));
    cursorTo(B.extClick - 0.1, btn);
    click(B.extClick);
    cursorTo(e.start + 5.4 * k, () => ({ x: btn().x + 60, y: btn().y + 120 }));
  }
  window.__ready = true;
}

function seek(t) {
  flashEl.style.background = '#fff';
  flashEl.style.opacity = '0';
  background(t);
  for (const s of scenes) {
    const on = t >= s.start && t < s.end;
    show(s.root, on);
    if (!on) continue;
    const lt = t - s.start;
    if (s.id !== 'hook') envelope(s.root, lt, s.dur, { noOut: s === scenes.at(-1), inT: 0.3 });
    else put(s.root, {});
    UPDATE[s.id](s.ctx, lt, s, t);
  }
  if (PA) {
    updatePeople(t);
    updatePeopleFx(t);
  }
  // white flash on the drop
  if (t >= DROP - 0.06 && t < DROP) flashEl.style.opacity = String(prog(t, DROP - 0.06, DROP));
  cursorFrame(t, CURSOR_WINDOWS);
}

window.seek = seek;
window.__format = F;
init().then(() => seek(Number(new URLSearchParams(location.search).get('t') || 0)));
