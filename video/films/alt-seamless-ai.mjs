// 23. Seamless.AI alternative, 30 seconds. Words and timing: video/SCRIPTS.md.
// A budget sheet with one empty cell.
import { photoPricing, photoTable, sourceLabel, tableOf } from './alt-shared.mjs';
import { desk, sheet } from './props.mjs';
import { scrollTable } from './table-scroll.mjs';

const rows = [
  { id: '1', at: 0, until: 6, pauses: { 'cell.': 0.5 }, text: 'Your budget sheet has one empty cell. How much will the team spend each month?' },
  { id: '2', at: 6, until: 17, pauses: { 'included.': 0.5, 'alone?': 0.35 }, text: 'For DataPit Basic, enter twenty-nine dollars for five paid seats and one included. Working alone? The free plan includes eight hundred credits each month.' },
  { id: '3', at: 17, until: 28, pauses: { 'need.': 0.5 }, text: 'For Seamless.AI, request a quote for the paid setup you need. Compare phone coverage, calling and CRM integrations alongside the monthly total.' },
];
const PAGE = '/alternatives/seamless-ai';
// Wide cut: DataPit's short answers need less room, so Seamless.AI's longer ones get it and all four rows fit at once.
const ANSWERS = `main table{table-layout:fixed!important}
  main table tr>:nth-child(1){width:150px!important;min-width:0!important}
  main table tr>:nth-child(2){width:240px!important}`;

async function shoot(studio) {
  await photoPricing(studio);
  const rows = { price: 'Lowest paid price', phone: 'Phone numbers', calls: 'Email sequences', crm: 'CRM integrations' };
  await photoTable(studio, PAGE, 'needs', { sizes: { w: { width: 880, height: 1100 } }, css: ANSWERS, rows });
  await photoTable(studio, PAGE, 'needs', { sizes: { p: { width: 500, height: 1700 } }, rows });
}

function direct(kit) {
  const { PHONE, FRAME, ease, clamp, prog, track, said, saidEnd, el, everyFrame, layer, box, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const whole = [FRAME.full[2] / 2, FRAME.full[3] / 2, 1];

  // An invented budget. Everything else in it is filled in.
  const grid = by({ x: 150, y: 58, w: 1500, title: 108, letters: 56, row: 118, cols: [90, 850, 556], size: 44 }, { x: 34, y: 74, w: 940, title: 112, letters: 56, row: 142, cols: [70, 510, 356], size: 42 });
  const LINES = [['Item', 'Monthly cost'], ['Desk space', '$1,200'], ['Training', '$150'], ['Contact data, 6&nbsp;people', ''], ['Travel', '$400']];
  const budget = (parent) => {
    const line = (cells, h, style) => `<div style="display:flex;height:${h}px;border-top:2px solid var(--border);${style}">${cells.map((c, i) => `<div ${c.k ? `data-k="${c.k}"` : ''} style="width:${grid.cols[i]}px;flex:none;display:flex;align-items:center;padding:0 ${i ? 32 : 0}px;${i ? 'border-left:2px solid var(--border)' : 'justify-content:center;background:var(--surface);font:500 30px/1 var(--sans);color:var(--muted)'}">${c.v ?? c}</div>`).join('')}</div>`;
    return sheet(kit, parent, { x: grid.x, y: grid.y, w: grid.w, h: grid.title + grid.letters + grid.row * LINES.length + 4, pad: 0, html: `
      <div style="height:${grid.title}px;display:flex;align-items:center;padding:0 40px;font:600 ${by(48, 46)}px/1 var(--head)">Team budget</div>
      ${line(['', 'A', 'B'], grid.letters, 'background:var(--surface);font:500 30px/1 var(--sans);color:var(--muted)')}
      ${LINES.map(([a, b], i) => line([String(i + 1), a, { v: b, k: `cost${i}` }], grid.row, `font:${i ? 500 : 600} ${grid.size}px/1.2 var(--sans)`)).join('')}` });
  };
  /** The empty cell, in the desk's own pixels. */
  const gap = { x: grid.x + 2 + grid.cols[0] + grid.cols[1], y: grid.y + 2 + grid.title + grid.letters + 3 * grid.row, w: grid.w - 4 - grid.cols[0] - grid.cols[1], h: grid.row };
  const close = by([945, 500, 1.24], [504, 530, 1.05]);
  const onStage = ([cx, cy, s]) => [FRAME.full[0] + FRAME.full[2] / 2 + (gap.x - cx) * s, FRAME.full[1] + FRAME.full[3] / 2 + (gap.y - cy) * s, gap.w * s, gap.h * s];

  // 0:00 Everything has a number except one line.
  const cardFrom = 5.75;
  const open = layer(0, cardFrom);
  const cam = track([{ t: 0, v: whole }, { t: said('1', 'empty') - 0.4, v: close, dur: 1.2 }]);
  const d = desk(kit, open, { camera: cam });
  const first = budget(d.set).querySelector('[data-k="cost3"]');
  first.innerHTML = `<i style="width:5px;height:58px;border-radius:3px;background:var(--primary)"></i>`;
  everyFrame((t) => { first.firstChild.style.opacity = t % 1 < 0.56 ? 1 : 0; });

  // 0:06 The cell's outline becomes the outline of the Basic card.
  const cellFrom = said('2', 'enter') - 0.12;
  const seatsFrom = said('2', 'five') - 0.1;
  const plans = (from, to, extra) => {
    const node = layer(from, to);
    appWindow(node, { states: [{ t: 0, shot: 'pricing' }], ...extra });
    return node;
  };
  const basic = box('pricing', 'Basic');
  const free = box('pricing', 'Free');
  const vw = by(660, 344);
  const look = (b) => [b.x + b.w / 2, b.y + by(150, 160)];
  plans(cardFrom, cellFrom, { view: [{ t: 0, at: look(basic), w: vw }], marks: [{ from: said('2', 'Basic') + 0.05, to: 99, on: ['pricing', 'Basic.price'], pad: [8, 7] }] });
  const s = FRAME.full[2] / vw;
  const vh = FRAME.full[3] / s;
  const [cx, cy] = look(basic);
  const x0 = clamp(cx - vw / 2, 0, 1456 - vw);
  const y0 = clamp(cy - vh / 2, 0, 819 - vh);
  const cardRect = [FRAME.full[0] + (basic.x - x0) * s, FRAME.full[1] + (basic.y - y0) * s, basic.w * s, Math.min(basic.h * s, FRAME.full[3] - (basic.y - y0) * s + 40)];
  const outline = layer(0, cellFrom);
  const clip = el(`<div class="abs" style="left:${FRAME.full[0]}px;top:${FRAME.full[1]}px;width:${FRAME.full[2]}px;height:${FRAME.full[3]}px;overflow:hidden;border-radius:22px"></div>`, outline);
  const edge = el('<div class="abs" style="border:6px solid var(--primary)"></div>', clip);
  everyFrame((t) => {
    if (t > cellFrom) return;
    const a = onStage(cam(t));
    const k = prog(t, cardFrom - 0.35, 0.8, ease.inOut);
    const r = a.map((v, i) => v + (cardRect[i] - v) * k);
    Object.assign(edge.style, { left: `${r[0] - FRAME.full[0]}px`, top: `${r[1] - FRAME.full[1]}px`, width: `${r[2]}px`, height: `${r[3]}px`, borderRadius: `${4 + 18 * k}px`, opacity: prog(t, said('1', 'empty') - 0.15, 0.3) });
  });

  // 0:07 The number goes in.
  const fill = layer(cellFrom, seatsFrom);
  const d2 = desk(kit, fill, { camera: () => close });
  const filled = budget(d2.set).querySelector('[data-k="cost3"]');
  Object.assign(filled.style, { boxShadow: 'inset 0 0 0 5px var(--primary)', fontWeight: 600 });
  everyFrame((t) => { filled.textContent = '$29'.slice(0, Math.max(0, Math.min(3, Math.floor((t - said('2', 'twenty-nine') + 0.1) / 0.16) + 1))); });

  // 0:09 What it covers; then the plan for one person, on its own.
  const quoteFrom = 17.02;
  const alone = said('2', 'Working') - 0.3;
  plans(seatsFrom, quoteFrom, {
    view: [{ t: 0, at: look(basic), w: vw }, { t: alone, at: look(free), w: vw, dur: 1 }, { t: said('2', 'eight') - 0.5, at: [by(free.x + 190, free.x + 146), box('pricing', 'Free.credits').y - by(85, 60)], w: by(500, 320), dur: 1 }],
    marks: [{ from: seatsFrom + 0.1, to: alone + 0.2, on: ['pricing', 'Basic.seats'], pad: [8, 6] }, { from: said('2', 'eight') - 0.1, to: 99, on: ['pricing', 'Free.credits'], pad: [8, 6] }],
  });

  // 0:17 Two columns, one treatment.
  const tableFrom = said('3', 'Compare') - 0.3;
  const quote = layer(quoteFrom, tableFrom);
  const q = desk(kit, quote, { camera: () => whole });
  const c = by({ x: 90, y: 138, w: 1620, h: 600, cols: [380, 620, 620], size: 48, head: 140 }, { x: 34, y: 180, w: 940, h: 670, cols: [212, 364, 364], size: 38, head: 150 });
  const options = sheet(kit, q.set, { x: c.x, y: c.y, w: c.w + 4, h: c.h + 4, pad: 0, html: [['Contact data', 'DataPit', 'Seamless.AI'], ['Paid plan', 'Basic', 'Pro or Enterprise'], ['Monthly cost', '$29', '']].map((cells, r) => `
    <div style="display:flex;height:${r ? (c.h - c.head) / 2 : c.head}px;${r ? 'border-top:2px solid var(--border);' : 'background:var(--surface);'}">${cells.map((v, i) => `<div data-k="${r}${i}" style="width:${c.cols[i]}px;flex:none;display:flex;align-items:center;padding:0 ${by(40, 24)}px;${i ? 'border-left:2px solid var(--border);' : 'color:var(--muted);'}font:${i && r !== 1 ? 600 : 500} ${i ? c.size : by(42, 34)}px/1.25 var(--sans)">${v}</div>`).join('')}</div>`).join('') });
  const ask = options.querySelector('[data-k="22"]');
  const known = options.querySelector('[data-k="21"]');
  ask.style.borderRadius = '0 0 20px 0'; // it fills the sheet's rounded corner
  const NOTE = 'Request a quote';
  everyFrame((t) => {
    if (t < quoteFrom - 0.1 || t > tableFrom) return;
    const from = said('3', 'request') - 0.1;
    ask.textContent = NOTE.slice(0, Math.round(NOTE.length * clamp((t - from) / (saidEnd('3', 'quote') + 0.1 - from))));
    const p = prog(t, said('3', 'Seamless.AI') - 0.05, 0.3);
    for (const n of [ask, known]) n.style.boxShadow = p > 0.03 ? `inset 0 0 0 5px rgba(124,0,186,${p})` : 'none';
  });

  // 0:21 The rows to weigh next to the price.
  const table = layer(tableFrom, 28.5);
  const [phone, calls, crm, price] = [said('3', 'phone') - 0.15, said('3', 'calling') - 0.15, said('3', 'CRM') - 0.15, said('3', 'monthly') - 0.2];
  // Calling has no row of its own: it's in Seamless.AI's cell of this one, so only that cell is pointed at.
  const pointer = (T) => { const c = T.box('calls.3'); return [{ to: T.beside('phone') }, { t: calls + 0.35, to: [c.x - 26, c.y + c.h - by(26, 40)], travel: 0.55 }, { t: crm + 0.35, to: T.beside('crm'), travel: 0.5 }, { t: price + 0.35, to: T.beside('price'), travel: 0.55 }]; };
  const marks = (T) => [T.mark('phone', phone, calls + 0.05), T.mark('calls.3', calls, crm + 0.1), T.mark('crm', crm, price + 0.1), T.mark('price', price, 29)];
  let frame;
  if (PHONE) {
    // Two rows at a time, under the product names.
    ({ frame } = scrollTable(kit, table, 'needs', { area: FRAME.label, fit: ['calls', 'crm'], moves: [{ t: calls - 0.45, bottom: 'crm' }, { t: price - 0.45, top: 'price' }], pointer, marks }));
  } else {
    const T = tableOf(kit, 'needs');
    const win = T.window();
    ({ frame } = win);
    appWindow(table, { frame: [{ t: 0, v: frame }], states: [{ t: 0, shot: T.shot }], view: [{ t: 0, at: win.at, w: win.w }], pointer: pointer(T), marks: marks(T) });
  }
  sourceLabel(kit, table, frame, { from: tableFrom + 0.15, to: 29 });
  endCard({ from: 28, action: 'Compare Seamless.AI and DataPit' });
}

export default { id: 'alt-seamless-ai', duration: 30, endCard: 28, rows, shoot, direct };
