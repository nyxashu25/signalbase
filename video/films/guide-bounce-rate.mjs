// 34. Email bounce rate, 30 seconds. Words and timing: video/SCRIPTS.md.
// A hundred envelopes, three come back: the sum, then what each bounce means.
import { desk } from './props.mjs';
import { PANEL, boxOf, envelope, letters, onStage, outline } from './guide-kit.mjs';

const rows = [
  { id: '1', at: 0, until: 6, lead: 0.35, pauses: { 'out.': 0.35, 'back.': 0.4 }, text: 'A hundred emails go out. Three come back. What’s your bounce rate?' },
  { id: '2', at: 6, until: 16, pauses: { 'percent.': 0.5, 'hundred.': 0.4 }, text: 'Three percent. Divide bounced emails by emails sent, then multiply by a hundred. Now look at why those three came back.' },
  { id: '3', at: 16, until: 28, pauses: { 'address.': 0.6, 'mailbox.': 0.45 }, text: 'A hard bounce is permanent. Remove that address. A soft bounce can be temporary, like a full mailbox. Check the reason before deciding what to do next.' },
];

function direct(kit) {
  const { PHONE, FRAME, prog, ease, track, said, saidEnd, el, move, everyFrame, layer, stagePointer, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const CARD = 28;
  const mix = (a, b, k) => a + (b - a) * k;

  // --- 0:00 a hundred go out, three come back, and the sum ---
  const apart = said('2', 'why') - 0.1; // the two notices come forward
  const sum = layer(0, apart);
  const { set } = desk(kit, sum);
  const G = by({ x: 70, y: 62, dx: 93, dy: 76, w: 78 }, { x: 64, y: 40, dx: 89, dy: 53, w: 66 });
  const out = [said('1', 'hundred') - 0.1, saidEnd('1', 'out') + 0.1];
  const slot = (r, c) => [G.x + c * G.dx, G.y + r * G.dy];
  const BACK = [[2, 6], [5, 3], [8, 8]];
  const small = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const [x, y] = slot(r, c);
      const home = el(`<div class="abs" style="left:${x}px;top:${y}px;width:${G.w}px;height:${G.w * 0.7}px;border:3px dashed #b9a2c8;border-radius:8px"></div>`, set);
      const env = el(`<div class="abs" style="transform-origin:0 0">${envelope(G.w, { line: 2.4 })}</div>`, set);
      small.push({ env, home, x, y, n: r * 10 + c, back: BACK.findIndex(([a, b]) => a === r && b === c) });
    }
  }
  small.sort((a, b) => a.back - b.back); // the three that travel are drawn last, on top
  small.forEach((s) => set.appendChild(s.env));

  const E = by({ x: 1082, y: 286, dx: 222, w: 200 }, { x: 64, y: 604, dx: 178, w: 160 }); // where the three wait
  const words = el(`<div class="abs" style="left:${by(1082, 632)}px;top:${by(62, 588)}px;font:600 ${by(54, 46)}px/1 var(--head)"><div data-k="sent"></div><div data-k="came" style="margin-top:${by(40, 30)}px;color:var(--danger)">3 came back</div></div>`, set);
  const [sent, came] = ['sent', 'came'].map((k) => words.querySelector(`[data-k="${k}"]`));
  const returned = (i) => said('1', 'Three') + 0.05 + i * 0.2;
  const stamp = (w) => `<div data-k="stamp" style="position:absolute;left:0;right:0;bottom:${w * 0.055}px;text-align:center;font:600 ${w * by(0.145, 0.19)}px/1 var(--sans);color:var(--danger)">Returned</div>`;
  const fly = small.filter((s) => s.back >= 0);
  fly.forEach((s) => { s.stamp = el(stamp(G.w), s.env); });

  const P = by({ x: 1082, y: 500, w: 646, h: 316 }, { x: 64, y: 752, w: 880, h: 238 });
  const panel = el(`<div class="abs" style="left:${P.x}px;top:${P.y}px;width:${P.w}px;height:${P.h}px;${PANEL};padding:${by(34, 24)}px ${by(38, 44)}px">
    <div style="font:600 ${by(36, 36)}px/1 var(--sans);color:var(--muted)">Bounce rate</div>
    <div data-k="ask" class="abs" style="left:0;top:${by(98, 70)}px;width:100%;text-align:center;font:700 ${by(150, 130)}px/1 var(--head);color:var(--primary)">?</div>
    <div data-k="sum" style="position:absolute;left:0;right:0;top:${by(112, 88)}px;display:flex;justify-content:center;align-items:flex-start;gap:${by(15, 24)}px;font:600 ${by(64, 80)}px/1 var(--head);white-space:nowrap">
      ${[['a', '3', 'bounced'], ['b', '÷'], ['c', '100', 'sent'], ['d', '×'], ['e', '100'], ['f', '='], ['g', '3%']].map(([k, big, note]) => `<span data-k="${k}" style="display:flex;flex-direction:column;align-items:center;${k === 'g' ? 'color:var(--primary)' : ''}">${big}<i style="font:500 ${by(30, 32)}px/1 var(--sans);color:var(--muted);margin-top:${by(24, 16)}px;width:0;display:flex;${k === 'c' ? `transform:translateX(${by(26, 0)}px);` : ''}justify-content:${k === 'a' ? by('flex-start;align-self:flex-start', 'center') : 'center'}">${note ?? ''}</i></span>`).join('')}
    </div></div>`, set);
  const part = (k) => panel.querySelector(`[data-k="${k}"]`);
  const answer = said('2', 'Three');
  const shows = {
    a: said('2', 'bounced') - 0.05, b: said('2', 'by') - 0.05, c: said('2', 'sent') - 0.35, d: said('2', 'multiply') - 0.05,
    e: said('2', 'hundred') - 0.05, f: said('2', 'hundred') + 0.3, g: answer - 0.05,
  };
  everyFrame((t) => {
    if (t >= apart) return;
    let n = 0;
    for (const s of small) {
      const at = s.n < 40 ? -1 : out[0] + ((out[1] - out[0]) * (s.n - 40)) / 60;
      const p = prog(t, at, 0.22);
      if (p > 0) n += 1;
      const trip = s.back < 0 ? 0 : prog(t, returned(s.back), 0.85, ease.inOut);
      const lift = Math.sin(Math.PI * trip) * by(70, 26);
      move(s.env, { x: mix(s.x - 26 * (1 - p), E.x + s.back * E.dx, trip), y: mix(s.y, E.y, trip) - lift, s: mix(1, E.w / G.w, trip), o: p });
      s.home.style.opacity = trip > 0.05 ? 1 : 0;
      if (s.stamp) s.stamp.style.opacity = prog(t, returned(s.back) + 0.6, 0.25);
    }
    sent.textContent = `${n} sent`;
    came.style.opacity = prog(t, said('1', 'come'), 0.3);
    const p = prog(t, said('1', 'What’s') - 0.25, 0.5);
    move(panel, { y: 40 * (1 - p), o: p });
    part('ask').style.opacity = t < answer - 0.05 ? 1 : 0;
    for (const [k, when] of Object.entries(shows)) part(k).style.opacity = prog(t, when, 0.22);
  });

  // --- 0:14 two of the three, opened ---
  const why = layer(apart, CARD + 0.45);
  const two = desk(kit, why);
  two.set.style.isolation = 'isolate';
  const N = by({ w: 800, h: 480, x: [70, 930], y: [56, 56], th: 230, gap: 26 }, { w: 904, h: 302, x: [52, 52], y: [32, 530], th: 148, gap: 18 });
  const NOTICES = [ // wide: how wide the address is at 40 px
    { to: 'jonas.keller@harborly.example', wide: 601, kind: 'Hard bounce', code: '550 5.1.1', why: 'The mailbox doesn’t exist.', end: 'Permanent error', tray: 'Suppression list', note: 'Never send again', tone: 'var(--danger)' },
    { to: 'ruth.adeyemi@pinecove.example', wide: 647, kind: 'Soft bounce', code: '452 4.2.2', why: 'The mailbox is full.', end: 'Temporary error', tray: 'Under review', note: 'Check the reason first', tone: 'var(--primary)' },
  ];
  const S = by({ head: 74, pad: 40, small: 34, addr: 40, code: 41 }, { head: 62, pad: 34, small: 32, addr: 38, code: 40 });
  const cards = NOTICES.map((n, i) => {
    const x = N.x[i];
    const y = N.y[i];
    const card = el(`<div class="abs" style="left:${x}px;top:${y}px;width:${N.w}px;height:${N.h}px;${PANEL};overflow:hidden">
      <div style="height:${S.head}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${S.pad}px;background:var(--surface);border-bottom:2px solid var(--border);font:600 ${S.small - 2}px/1 var(--sans);color:var(--muted)"><span>Delivery notice</span></div>
      <div style="padding:${by(30, 20)}px ${S.pad}px;font:400 ${S.small}px/1.4 var(--sans)">Your email wasn’t delivered to
        <div style="height:${S.addr * 1.9}px;margin:${by('14px 0 26px', '4px 0 8px')}"></div>
        <div data-k="code" style="font:600 ${S.code}px/1.25 var(--sans);display:inline-block">${n.code} <span data-k="why"></span></div>
        <div data-k="end" style="margin-top:${by(14, 0)}px;color:${n.tone};font-weight:600;font-size:${S.small + 2}px;${by('', 'display:none')}">${n.end}</div></div></div>`, two.set);
    letters(card.querySelector('[data-k="why"]'), n.why);
    const kind = el(`<div class="label strong" style="left:0;top:0;font-size:${by(34, 32)}px;padding:${by('15px 24px', '11px 20px')};background:${n.tone};border-color:${n.tone}">${n.kind}</div>`, two.set);
    const tray = el(`<div class="abs" style="left:${x}px;top:${y + N.h + N.gap}px;width:${N.w}px;height:${N.th}px;border-radius:22px;border:4px dashed #b48fd0;background:#f3eafa;padding:${by('28px 36px', '16px 26px')};font:600 ${by(40, 34)}px/1 var(--head);white-space:nowrap">${n.tray}<span style="font:500 ${by(32, 30)}px/1 var(--sans);color:var(--muted);margin-left:${by(20, 16)}px">${n.note}</span></div>`, two.set);
    const from = [x + S.pad - 6, y + S.head + by(30, 20) + S.small * 1.4 + by(14, 4)];
    const drop = [x + by(36, 22), y + N.h + N.gap + by(102, 60)];
    const ghost = el(`<div class="abs" style="left:${from[0]}px;top:${from[1]}px;height:${S.addr * 1.9}px;border-radius:14px;border:3px dashed #cdbad8"></div>`, two.set);
    const chip = el(`<div class="abs" style="z-index:6"><div style="height:${S.addr * 1.9}px;display:flex;align-items:center;padding:0 22px;border-radius:14px;background:var(--sunken);font:600 ${S.addr}px/1 var(--sans);white-space:nowrap">${n.to}</div></div>`, two.set);
    return { n, x, y, card, kind, tray, chip, ghost, from, drop, w: 44 + (n.wide * S.addr) / 40 };
  });
  // The three envelopes start where the last scene left them; two open, the third waits.
  const waiting = [0, 1, 2].map((i) => el(`<div class="abs" style="transform-origin:0 0;z-index:7"><div style="position:relative">${envelope(E.w, { line: (2.4 * E.w) / G.w })}${stamp(E.w)}</div></div>`, two.set));

  const grab = said('3', 'Remove') + 0.15;
  const dropAt = saidEnd('3', 'address') + 0.35;
  const grab2 = said('3', 'deciding') - 0.05;
  const drop2 = saidEnd('3', 'do') + 0.1;
  const carry = [[grab, dropAt], [grab2, drop2]];
  everyFrame((t) => {
    if (t < apart || t > CARD + 0.45) return;
    waiting.forEach((e, i) => {
      const x0 = E.x + i * E.dx;
      const p = prog(t, apart + 0.05 + i * 0.12, 0.7, ease.inOut);
      if (i === 2) return move(e, { x: x0 + by(500, 700) * p, y: E.y + by(160, 300) * p, o: 1 - prog(t, apart + 0.4, 0.4, ease.lin) });
      const tx = N.x[i] + (N.w - E.w * 1.6) / 2;
      const ty = N.y[i] + (N.h - E.w * 1.12) / 2;
      return move(e, { x: mix(x0, tx, p), y: mix(E.y, ty, p), s: mix(1, 1.6, p), o: 1 - prog(t, apart + 0.8 + i * 0.12, 0.25, ease.lin) });
    });
    cards.forEach((c, i) => {
      const p = prog(t, apart + 0.72 + i * 0.12, 0.45);
      move(c.card, { y: 30 * (1 - p), o: p });
      const named = said('3', i ? 'soft' : 'hard') - 0.1;
      const k = prog(t, named, 0.35);
      move(c.kind, { x: c.x + N.w - c.kind.offsetWidth - by(16, 12), y: c.y + (S.head - c.kind.offsetHeight) / 2, o: k });
      const tr = prog(t, i ? said('3', 'Check') - 0.1 : said('3', 'Remove') - 0.25, 0.4);
      move(c.tray, { y: 24 * (1 - tr), o: tr });
      const [a, b] = carry[i];
      const go = prog(t, a + 0.12, b - a - 0.12, ease.inOut);
      const up = Math.min(prog(t, a, 0.15), 1 - prog(t, b, 0.15));
      move(c.chip, { x: mix(c.from[0], c.drop[0], go), y: mix(c.from[1], c.drop[1], go) + 30 * (1 - p), o: p });
      c.chip.firstChild.style.boxShadow = up > 0 ? `0 ${18 * up}px ${34 * up}px rgba(60,0,90,${0.26 * up})` : '';
      c.chip.firstChild.style.background = t >= b ? 'var(--bg)' : 'var(--sunken)';
      c.ghost.style.width = `${c.chip.offsetWidth}px`;
      c.ghost.style.opacity = go > 0.02 ? 1 : 0;
    });
  });
  // The words that decide it.
  const inCard = (i, key) => () => boxOf([cards[i].card.querySelector(`[data-k="${key}"]`)], cards[i].card);
  outline(kit, cards[0].card, inCard(0, 'code'), { from: said('3', 'permanent') - 0.1, to: grab + 0.1, pad: [12, 5], color: 'var(--danger)' });
  outline(kit, cards[1].card, inCard(1, 'code'), { from: said('3', 'full') - 0.15, to: CARD + 1, pad: [12, 5] });

  const st = onStage(FRAME.full);
  const mid = (c, spot, dx = 0) => st(0, [spot[0] + c.w - 14 + dx, spot[1] + S.addr * 1.05]);
  stagePointer(why, [
    { to: st(0, by([905, 290], [890, 262])) },
    { t: grab, to: mid(cards[0], cards[0].from), click: cards[0].chip.firstChild, travel: 0.75 },
    { t: dropAt, to: mid(cards[0], cards[0].drop), travel: dropAt - grab - 0.12 },
    ...by([{ t: said('3', 'temporary') + 0.4, to: st(0, [1690, 330]), travel: 0.9 }], [
      // Aside first, then down the edge: straight down would cover "Soft bounce" as it's said.
      { t: said('3', 'soft') + 0.45, to: st(0, [964, 462]), travel: 0.6 },
      { t: said('3', 'temporary') + 0.1, to: st(0, [964, 742]), travel: 0.85 },
    ]),
    { t: grab2, to: mid(cards[1], cards[1].from), click: cards[1].chip.firstChild, travel: 0.7 },
    { t: drop2, to: mid(cards[1], cards[1].drop), travel: drop2 - grab2 - 0.12 },
  ], said('3', 'hard') + 0.4, CARD + 0.45);
  endCard({ from: CARD, action: 'Read the bounce-rate guide' });
}

export default { id: 'guide-bounce-rate', duration: 30, endCard: 28, rows, direct };
