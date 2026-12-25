// 33. Cold email deliverability, 35 seconds. Words and timing: video/SCRIPTS.md.
// One envelope: who may send it, who signed it, whether that matches From, and why that still isn't the inbox.
// The third line is 12.3 s long, so the edit points sit up to 2 s before the script's.
import { desk } from './props.mjs';
import { PANEL, boxOf, caret, envelope, from, letters, outline, photographGuide, spokenLetters, tick } from './guide-kit.mjs';

const rows = [
  { id: '1', at: 0, until: 7.4, lead: 0.35, pauses: { 'email.': 0.5 }, text: 'Anyone can type your company’s name in an email. The receiving server needs more to go on.' },
  { id: '2', at: 7.4, until: 18.9, pauses: { 'senders.': 0.3, 'check.': 0.3 }, text: 'SPF lists allowed senders. DKIM adds a signature the receiver can check. DMARC checks whether a passing result lines up with the domain in From.' },
  { id: '3', at: 18.9, until: 33, speed: 1.04, pauses: { 'delivery.': 0.2, 'complaints.': 0.2 }, text: 'Authentication is one part of delivery. Increase volume gradually and watch complaints. For Gmail, aim below zero point one percent and avoid ever reaching zero point three percent.' },
];

async function shoot(studio) {
  const heading = (page) => page.getByRole('heading', { name: 'What do the records look like?' });
  await photographGuide(studio, '/blog/cold-email-deliverability', 'records', { top: heading, heights: [760, 1000], targets: (page) => ({ heading: heading(page) }) });
}

const DOMAIN = 'loomvale.example';
const GREEN = 'var(--success)';

function direct(kit) {
  const { PHONE, FRAME, prog, ease, track, said, saidEnd, el, move, everyFrame, layer, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const CARD = 33;
  const whole = [FRAME.full[2] / 2, FRAME.full[3] / 2, 1];
  const mix = (a, b, k) => a + (b - a) * k;

  // --- 0:00 an envelope with a company's name typed on it, as far as the receiving server ---
  const toCards = said('2', 'SPF') - 0.2;
  const trip = layer(0, toCards);
  const go = said('1', 'The') - 0.1;
  const stop = said('1', 'needs') - 0.05;
  const E = by({ w: 780, a: [90, 160], b: [470, 226] }, { w: 780, a: [114, 60], b: [114, 116] });
  const road = desk(kit, trip, { camera: track([{ t: 0, v: by([480, 433, 1.3], [504, 340, 1.2]) }, { t: go, v: whole, dur: stop - go }]) });
  const S = by({ x: 1330, y: 226, w: 380, h: 546 }, { x: 114, y: 800, w: 780, h: 200 });
  const rack = (w) => `<div style="flex:1;display:flex;align-items:center;gap:18px;border:3px solid var(--border);border-radius:16px;background:var(--surface);padding:0 26px"><i style="width:18px;height:18px;border-radius:50%;background:#b9a2c8"></i><i style="width:18px;height:18px;border-radius:50%;background:#b9a2c8"></i><i style="height:12px;flex:1;border-radius:6px;background:var(--sunken)"></i></div>`.repeat(w);
  el(`<div class="abs" style="left:${S.x}px;top:${S.y}px;width:${S.w}px;height:${S.h}px;${PANEL};padding:${by('34px 30px', '24px 28px')};display:flex;flex-direction:column;gap:20px"><div style="font:600 ${by(38, 38)}px/1 var(--sans);text-align:center">Receiving server</div>${rack(by(4, 1))}</div>`, road.set);
  const ask = el(`<div class="abs" style="font:600 ${by(44, 40)}px/1 var(--sans);white-space:nowrap;background:var(--primary);color:#fff;border-radius:18px;padding:${by('24px 32px', '20px 28px')}">Did ${DOMAIN} really send this?</div>`, road.set);
  const post = el(`<div class="abs" style="width:${E.w}px;height:${E.w * 0.7}px;filter:drop-shadow(0 22px 30px rgba(60,0,90,.14))">${envelope(E.w, { line: 7, stroke: '#cbb6d8' })}
    <div class="abs" style="left:56px;top:${E.w * 0.42}px;font:500 34px/1 var(--sans);color:var(--muted)">From</div>
    <div class="abs" data-k="name" style="left:56px;top:${E.w * 0.42 + 46}px;font:700 66px/1.1 var(--head);white-space:pre"></div>
    <div class="abs" data-k="mail" style="left:56px;top:${E.w * 0.42 + 130}px;font:600 50px/1.1 var(--sans);white-space:pre"></div></div>`, road.set);
  const name = letters(post.querySelector('[data-k="name"]'), 'Loomvale');
  const addr = letters(post.querySelector('[data-k="mail"]'), `hello@${DOMAIN}`);
  const spread = (n, a, b) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / n);
  const nameAt = spread(name.length, said('1', 'type'), saidEnd('1', 'company’s'));
  const addrAt = spread(addr.length, said('1', 'name'), saidEnd('1', 'email') + 0.15);
  const ink = caret(kit, post, 62);
  everyFrame((t) => {
    if (t >= toCards) return;
    const show = (spans, times) => { let n = 0; spans.forEach((s, i) => { const on = t >= times[i]; s.style.visibility = on ? '' : 'hidden'; if (on) n = i + 1; }); return n; };
    const a = show(name, nameAt);
    const b = show(addr, addrAt);
    if (t > go) ink.hide();
    else if (!a) ink.place(t, name[0], { before: true });
    else if (!b) ink.place(t, name[a - 1], { busy: true });
    else ink.place(t, addr[b - 1], { busy: b < addr.length });
    const k = prog(t, go, stop - go, ease.inOut);
    move(post, { x: mix(E.a[0], E.b[0], k), y: mix(E.a[1], E.b[1], k) });
    const q = prog(t, said('1', 'more') - 0.1, 0.4);
    move(ask, { x: by(1710, 504 + ask.offsetWidth / 2) - ask.offsetWidth, y: by(72, 700) + 18 * (1 - q), o: q });
  });
  outline(kit, post, () => boxOf(addr.slice(6), post), { from: stop + 0.1, to: toCards + 1, pad: [6, 6] });

  // --- 0:07 the three checks ---
  const toRoute = said('3', 'Authentication') - 0.2;
  const checks = layer(toCards, toRoute);
  const C = by(
    { spf: [60, 44, 800, 380], dkim: [60, 448, 800, 380], dmarc: [900, 44, 840, 784] },
    { spf: [24, 24, 960, 480], dkim: [24, 528, 960, 478], dmarc: [24, 1064, 960, 960] },
  );
  const toDkim = said('2', 'DKIM') - 0.1;
  const toDmarc = said('2', 'DMARC') - 0.5;
  const { set } = desk(kit, checks, {
    camera: track(by(
      [{ t: 0, v: [460, 234, 1.9] }, { t: toDkim, v: [460, 638, 1.9], dur: 0.8 }, { t: toDmarc, v: whole, dur: 1 }],
      [{ t: 0, v: whole }, { t: toDmarc, v: [504, 1544, 1], dur: 1 }],
    )),
  });
  const P = by(38, 44);
  const box = ([x, y, w, h], title, sub, body) => el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${PANEL};padding:${by('30px 38px', '36px 44px')}">
    <div style="display:flex;align-items:baseline;gap:24px;font:500 ${by(34, 38)}px/1 var(--sans);color:var(--muted)"><b style="font:700 ${by(58, 64)}px/1 var(--head);color:var(--primary)">${title}</b>${sub}</div>${body}
    <div data-k="pass" class="abs" style="left:auto;right:${P}px;top:${by(28, 34)}px;display:flex;align-items:center;gap:12px;background:#e4f3ec;border-radius:14px;padding:${by('14px 20px', '14px 22px')};font:600 ${by(34, 38)}px/1 var(--sans);color:${GREEN}">${tick(by(34, 38))}Pass</div></div>`, set);
  const F = by(38, 44);
  const spf = box(C.spf, 'SPF', 'Allowed senders', `
    <div data-k="who" style="font:500 ${by(32, 38)}px/1 var(--sans);color:var(--muted);margin-top:${by(28, 42)}px">${DOMAIN} allows</div>
    ${['mail.loomvale.example', 'post.mailroom.example'].map((s, i) => `<div data-k="s${i}" style="display:flex;align-items:center;gap:18px;margin-top:${by(12, 16)}px;height:${by(58, 76)}px;padding:0 20px;border-radius:14px;border:2px solid var(--border);font:600 ${F}px/1 var(--sans)">${s}</div>`).join('')}
    <div data-k="came" style="display:flex;align-items:center;gap:18px;margin-top:${by(18, 26)}px;font:500 ${by(32, 38)}px/1 var(--sans)">${envelope(by(56, 66), { line: 4 })}Sent from mail.loomvale.example</div>`);
  const seal = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="display:block"><circle cx="50" cy="50" r="46" fill="#7c00ba" stroke="#fff" stroke-width="7"/><path d="M24 60c8-26 18-30 18-14s-6 22 2 16 10-20 16-16-2 16 4 16 8-4 14-8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const dkim = box(C.dkim, 'DKIM', 'Signature', `
    <div style="display:flex;align-items:center;gap:${by(44, 48)}px;margin-top:${by(48, 60)}px">
      <div style="position:relative">${envelope(by(270, 320), { line: 6 })}<div data-k="seal" class="abs" style="left:${by(168, 200)}px;top:${by(88, 106)}px">${seal(by(124, 146))}</div></div>
      <div style="font:600 ${F}px/1.3 var(--sans)"><div data-k="by"><span style="font-weight:500;color:var(--muted)">Signed by</span><br>${DOMAIN}</div><div data-k="ok" style="margin-top:${by(18, 26)}px;color:${GREEN}">Signature checks out</div></div></div>`);
  const X = by(404, 452); // where every domain starts
  const G = by(42, 48);
  const rowAt = by({ from: 176, spf: 330, or: 410, dkim: 480, end: 598 }, { from: 220, spf: 412, or: 508, dkim: 596, end: 744 });
  const dmarc = box(C.dmarc, 'DMARC', 'Does it line up?', `
    <div data-k="band" class="abs" style="left:${X - 18}px;top:${rowAt.from - by(28, 32)}px;height:${rowAt.dkim - rowAt.from + by(100, 116)}px;border-radius:18px;border:5px solid var(--primary);background:#f3e6fc"></div>
    ${[['from', '<span>From</span>', 'hello@'], ['spf', `${tick(by(36, 40), 'var(--success)')}<span>SPF passed for</span>`, ''], ['dkim', `${tick(by(36, 40), 'var(--success)')}<span>DKIM passed for</span>`, '']].map(([k, label_, pre]) => `<div data-k="${k}" class="abs" style="left:0;top:${rowAt[k]}px;width:100%;height:${G * 1.2}px">
      <div class="abs" style="left:${P}px;height:100%;display:flex;align-items:center;gap:12px;font:500 ${by(34, 38)}px/1 var(--sans);color:var(--muted);white-space:nowrap">${label_}</div>
      <div class="abs" data-k="pre" style="left:auto;right:${C.dmarc[2] - 4 - X}px;font:600 ${G}px/1.2 var(--sans);color:var(--control)">${pre}</div>
      <div class="abs" data-k="dom" style="left:${X}px;font:600 ${G}px/1.2 var(--sans)">${DOMAIN}</div></div>`).join('')}
    <div data-k="or" class="abs" style="left:${P + by(48, 52)}px;top:${rowAt.or}px;font:500 ${by(34, 38)}px/1 var(--sans);color:var(--muted)">or</div>
    <div data-k="end" class="abs" style="left:${P}px;top:${rowAt.end}px;right:${P}px;width:auto;border-top:2px solid var(--border);padding-top:${by(34, 40)}px;font:600 ${by(42, 48)}px/1.35 var(--sans)">The domains match.<br><span style="font-weight:500;color:var(--muted);font-size:${by(34, 40)}px">One matching pass is enough.</span></div>`);
  const k = (card, key) => card.querySelector(`[data-k="${key}"]`);
  const pop = (node, when, t, dy = 14) => { const p = prog(t, when, 0.35); move(node, { y: dy * (1 - p), o: p }); };
  const matched = said('2', 'senders') + 0.1; // early enough to read the match before the camera leaves
  const aligned = said('2', 'lines') - 0.1;
  everyFrame((t) => {
    if (t < toCards || t >= toRoute) return;
    pop(k(spf, 'who'), said('2', 'lists') - 0.35, t);
    pop(k(spf, 's0'), said('2', 'lists') - 0.1, t);
    pop(k(spf, 's1'), said('2', 'allowed') - 0.05, t);
    pop(k(spf, 'came'), said('2', 'allowed') + 0.1, t);
    const hit = t >= matched;
    Object.assign(k(spf, 's0').style, { borderColor: hit ? GREEN : 'var(--border)', background: hit ? '#e4f3ec' : 'var(--bg)' });
    pop(k(spf, 'pass'), matched + 0.05, t, 0);
    pop(dkim, toDkim - 0.1, t, 24);
    const sealIn = prog(t, said('2', 'signature') - 0.1, 0.35);
    move(k(dkim, 'seal'), { s: 1.5 - 0.5 * sealIn, o: sealIn });
    pop(k(dkim, 'by'), said('2', 'signature') + 0.1, t);
    pop(k(dkim, 'ok'), said('2', 'check') - 0.1, t);
    pop(k(dkim, 'pass'), said('2', 'check') + 0.1, t, 0);
    pop(dmarc, toDmarc + 0.1, t, 24);
    pop(k(dmarc, 'from'), said('2', 'DMARC') + 0.1, t);
    pop(k(dmarc, 'spf'), said('2', 'passing') - 0.1, t);
    pop(k(dmarc, 'or'), said('2', 'result') - 0.1, t);
    pop(k(dmarc, 'dkim'), said('2', 'result') + 0.05, t);
    const b = prog(t, aligned, 0.4);
    k(dmarc, 'band').style.width = `${k(dmarc, 'dom').offsetWidth + 36}px`;
    k(dmarc, 'band').style.opacity = b;
    move(k(dmarc, 'pre'), { x: -24 * b }); // the name steps aside, the domain stays in line
    pop(k(dmarc, 'end'), said('2', 'From') - 0.05, t);
    pop(k(dmarc, 'pass'), said('2', 'From') - 0.05, t, 0);
  });

  // --- 0:18 a pass is not the inbox yet ---
  const toPanel = said('3', 'Increase') - 0.2;
  const route = layer(toRoute, toPanel);
  const way = desk(kit, route);
  const ST = by([[70, 370, 470, 350], [665, 370, 470, 350], [1260, 370, 470, 350]], [[250, 110, 724, 220], [250, 405, 724, 220], [250, 700, 724, 220]]);
  const small = by(210, 176);
  // The road from check to check; the last stretch, to the inbox, is still open.
  el(by(`<svg class="abs" style="overflow:visible"><path d="M305 220H900" stroke="#7c00ba" stroke-width="8"/><path d="M900 220H1495" stroke="#b48fd0" stroke-width="8" stroke-dasharray="6 26" stroke-linecap="round"/></svg>`,
    `<svg class="abs" style="overflow:visible"><path d="M126 220V515" stroke="#7c00ba" stroke-width="8"/><path d="M126 515V810" stroke="#b48fd0" stroke-width="8" stroke-dasharray="6 26" stroke-linecap="round"/></svg>`), way.set);
  const line = (mark, text, color = 'var(--text)') => `<div style="display:flex;align-items:center;gap:18px;color:${color}">${mark}${text}</div>`;
  const open = `<i style="width:${by(36, 34)}px;height:${by(36, 34)}px;border-radius:50%;border:4px solid #b9a2c8"></i>`;
  const station = ([x, y, w, h], title, body, dim) => el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${PANEL};${dim ? 'background:#f3eafa;box-shadow:none;border:4px dashed #b48fd0;' : ''}padding:${by('36px 38px', '30px 38px')}"><div style="font:700 ${by(48, 46)}px/1 var(--head)">${title}</div><div style="display:${by('grid', 'flex')};gap:${by('24px', '18px 34px')};flex-wrap:wrap;margin-top:${by(40, 32)}px;font:600 ${by(38, 38)}px/1 var(--sans)">${body}</div></div>`, way.set);
  station(ST[0], 'Authentication', ['SPF', 'DKIM', 'DMARC'].map((s) => line(tick(by(38, 36)), s)).join(''));
  station(ST[1], 'Reputation', ['Volume', 'Complaints'].map((s) => line(open, s)).join(''));
  station(ST[2], 'Inbox', line('', 'Not there yet', 'var(--muted)'), true);
  const rider = el(`<div class="abs">${envelope(small, { line: 6, stroke: '#7c00ba' })}</div>`, way.set);
  const leave = said('3', 'one') - 0.25;
  everyFrame((t) => {
    if (t < toRoute || t >= toPanel) return;
    const p = prog(t, leave, 1.1, ease.inOut);
    move(rider, by({ x: mix(305, 900, p) - small / 2, y: 220 - small * 0.35 }, { x: 126 - small / 2, y: mix(220, 515, p) - small * 0.35 }));
  });

  // --- 0:21 reputation: volume, and Gmail's two lines ---
  const toGuide = saidEnd('3', 'percent', 1) + 0.25;
  const panel = layer(toPanel, toGuide);
  const toGmail = said('3', 'For') - 0.3;
  const V = by([60, 146, 560, 584], [24, 24, 960, 366]);
  const M = by([650, 146, 1090, 584], [24, 414, 960, 592]);
  const rep = desk(kit, panel, PHONE ? {} : { camera: track([{ t: 0, v: whole }, { t: toGmail, v: [M[0] + M[2] / 2, 438, 1.38], dur: 1.1 }]) });
  const plain = ([x, y, w, h], html) => el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${PANEL};padding:${by('42px 46px', '36px 44px')}">${html}</div>`, rep.set);
  const volume = plain(V, `<div style="font:700 ${by(46, 46)}px/1.15 var(--head)">Volume</div><div style="font:500 ${by(36, 38)}px/1.3 var(--sans);color:var(--muted);margin-top:14px">Raise it gradually</div>`);
  const N = 8;
  const floor = V[3] - by(56, 40);
  const bw = by(42, 78);
  const bars = Array.from({ length: N }, (_, i) => {
    const h = by(130, 44) * 1.17 ** i;
    const n = el(`<div class="abs" style="left:${by(46, 44) + i * by(60, 113)}px;top:${floor - h}px;width:${bw}px;height:${h}px;border-radius:10px 10px 4px 4px;background:var(--primary);transform-origin:50% 100%"></div>`, volume);
    return n;
  });
  const gauge = plain(M, `<div style="font:700 ${by(46, 46)}px/1.15 var(--head)">Complaints</div><div style="font:500 ${by(36, 38)}px/1.3 var(--sans);color:var(--muted);margin-top:14px">Gmail user-reported spam rate</div>`);
  const g = by({ x: 46, y: 326, w: 990, h: 92 }, { x: 44, y: 330, w: 868, h: 84 });
  const unit = g.w / 0.4; // 0 to 0.4%
  const zone = (a, b, color) => el(`<div class="abs" style="left:${g.x + a * unit}px;top:${g.y}px;width:${(b - a) * unit}px;height:${g.h}px;background:${color};transform-origin:0 50%"></div>`, gauge);
  zone(0, 0.4, 'var(--sunken)');
  const good = zone(0, 0.1, GREEN);
  const bad = zone(0.3, 0.4, 'var(--danger)');
  const mark = (v, color, text) => el(`<div class="abs" style="left:${g.x + v * unit - 3}px;top:${g.y - 16}px;width:6px;height:${g.h + 32}px;background:${color}"><div style="position:absolute;top:${g.h + 48}px;left:3px;width:0;display:flex;justify-content:${v ? 'center' : 'flex-start'};font:700 ${by(52, 50)}px/1 var(--head);color:${color}">${text}</div></div>`, gauge);
  mark(0, 'var(--control)', '0');
  const low = mark(0.1, GREEN, '0.1%');
  const high = mark(0.3, 'var(--danger)', '0.3%');
  const say = (side, color, text) => el(`<div class="abs" style="${side === 'l' ? `left:${g.x}px` : `left:auto;right:${M[2] - 4 - g.x - g.w}px`};top:${g.y - by(94, 88)}px;font:600 ${by(46, 44)}px/1 var(--sans);color:${color};white-space:nowrap">${text}</div>`, gauge);
  const aim = say('l', GREEN, 'Aim below 0.1%');
  const never = say('r', 'var(--danger)', 'Never reach 0.3%');
  const lowAt = said('3', 'below') - 0.05;
  const highAt = said('3', 'avoid') - 0.05;
  everyFrame((t) => {
    if (t < toPanel || t >= toGuide) return;
    const a = said('3', 'Increase');
    const b = saidEnd('3', 'gradually');
    bars.forEach((n, i) => { const p = prog(t, a + ((b - a) * i) / N, 0.35); n.style.transform = `scaleY(${p})`; n.style.opacity = p ? 1 : 0; });
    pop(gauge, said('3', 'watch') - 0.15, t, 26);
    if (!PHONE) { const away = prog(t, toGmail, 0.7, ease.inOut); move(volume, { x: -160 * away, o: 1 - away }); } // wide: the camera goes in on the other card
    const l = prog(t, lowAt, 0.6);
    good.style.transform = `scaleX(${l})`;
    pop(aim, lowAt, t);
    low.style.opacity = prog(t, lowAt + 0.35, 0.3);
    const h = prog(t, highAt, 0.6);
    bad.style.transform = `scaleX(${h})`;
    pop(never, highAt, t);
    high.style.opacity = prog(t, highAt, 0.3);
  });

  // --- 0:31 the guide's part on setting up the domain ---
  const guide = layer(toGuide, CARD + 0.45);
  const shot = by('records-w', 'records-p');
  appWindow(guide, { states: [{ t: 0, shot }], view: [{ t: 0, ...from(kit, shot, 'heading', by(640, 430), by(14, 30)) }, { t: toGuide + 0.5, ...from(kit, shot, 'heading', by(640, 430), by(3, 12)), dur: 1.4 }] });
  endCard({ from: CARD, action: 'Read the deliverability guide' });
}

export default { id: 'guide-deliverability', duration: 35, endCard: 33, rows, shoot, direct };
