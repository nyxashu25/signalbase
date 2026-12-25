// 19. Cognism alternative, 30 seconds. Words and timing: video/SCRIPTS.md.
// A draft quote request that is one line short.
import { photoPricing, photoSearch, photoTable, rowViews, scrolled, sourceLabel, tableOf, typed } from './alt-shared.mjs';
import { desk, mail } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 6, pauses: { 'data.”': 0.35 }, text: 'Your quote request says “sales data.” Add one line before you send it.' },
  { id: '2', at: 6, until: 17, pauses: { 'connection.': 0.8 }, text: 'Tell Cognism if you need phone coverage, intent data or a CRM connection. Ask for a quote that covers the way your team works.' },
  { id: '3', at: 17, until: 28, pauses: { 'seats.': 0.2 }, text: 'For an email-led team, try finding one work address in DataPit. Basic starts at twenty-nine dollars a month for six seats. Compare both against your shortlist.' },
];
const PAGE = '/alternatives/cognism';
// Phones: "No" and "Not yet" need little room, so Cognism's longer answers get the width and all three rows stay large.
const ANSWERS = `main table{min-width:0!important;table-layout:fixed!important}
  main table tr>:nth-child(1){width:118px!important;min-width:0!important}
  main table tr>:nth-child(2){width:96px!important}`;

async function shoot(studio) {
  const app = await photoSearch(studio, { world: studio.createWorld(), title: 'procurement', person: /Jonas Keller/ });
  await app.close();
  await photoPricing(studio);
  await photoTable(studio, PAGE, 'basis', { rows: { model: 'Pricing model', seats: 'How seats are counted' } });
  await photoTable(studio, PAGE, 'price', { rows: { price: 'Lowest paid price' } });
  await photoTable(studio, PAGE, 'needs', { narrow: ANSWERS, sizes: { w: { width: 900, height: 1100 }, p: { width: 500, height: 1700 } }, rows: { phone: 'Phone numbers', crm: 'CRM integrations', intent: 'Intent data' } });
}

function direct(kit) {
  const { PHONE, clamp, track, said, saidEnd, everyFrame, layer, at, box, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // 0:00 The request, and the line it needs.
  const basisFrom = said('2', 'Ask') - 0.25;
  const draft = layer(0, basisFrom);
  const near = by([890, 446, 1.15], [504, 545, 1.04]);
  const d = desk(kit, draft, { camera: track([{ t: 0, v: by([900, 438, 1], [504, 515, 1]) }, { t: said('1', 'Add') - 0.4, v: near, dur: 1.2 }]) });
  const card = mail(kit, d.set, { ...by({ x: 200, y: 50, w: 1400, h: 776, size: 44 }, { x: 34, y: 34, w: 940, h: 962, size: 46 }), to: 'Cognism', subject: 'Quote request', body: `
    Our team needs <span data-k="vague" style="border-radius:8px;padding:0 6px;margin:0 -6px">sales data</span>.<i data-k="c1"></i><br><span data-k="line"></span><i data-k="c2"></i>` });
  const k = (n) => card.querySelector(`[data-k="${n}"]`);
  k('caret').style.display = 'none';
  for (const n of ['c1', 'c2']) Object.assign(k(n).style, { display: 'inline-block', width: '5px', height: '54px', borderRadius: '3px', background: 'var(--primary)', verticalAlign: '-12px', marginLeft: '6px' });
  k('body').style.lineHeight = by(1.75, 1.7);
  const LINE = 'We need phone coverage, intent data and a CRM connection.';
  const upTo = (s) => LINE.indexOf(s) + s.length;
  const keys = [[said('2', 'phone') - 0.75, 0], [saidEnd('2', 'coverage'), upTo('coverage,')], [said('2', 'intent') - 0.1, upTo('coverage,')], [saidEnd('2', 'data') + 0.1, upTo('data')], [saidEnd('2', 'connection') + 0.15, LINE.length]];
  const letters = (t) => {
    let i = 0;
    while (i + 1 < keys.length && t >= keys[i + 1][0]) i += 1;
    if (t < keys[0][0]) return 0;
    if (i === keys.length - 1) return LINE.length;
    const [[t0, n0], [t1, n1]] = [keys[i], keys[i + 1]];
    return Math.round(n0 + (n1 - n0) * clamp((t - t0) / (t1 - t0)));
  };
  const down = said('1', 'line') - 0.1; // the cursor goes to a new line
  everyFrame((t) => {
    if (t > basisFrom) return;
    k('line').textContent = LINE.slice(0, letters(t));
    const typing = t > keys[0][0] && t < keys.at(-1)[0];
    const on = typing || t % 1 < 0.56 ? 1 : 0;
    k('c1').style.opacity = t < down ? on : 0;
    k('c2').style.opacity = t >= down ? on : 0;
    k('vague').style.background = t > said('1', 'sales') - 0.1 && t < down ? 'var(--sunken)' : 'none';
  });

  // 0:12 How each one is priced, on the page.
  const appFrom = Math.max(16.05, saidEnd('2', 'works') + 0.7);
  const table = (T, from, to, { marks, pointer, first, text }) => {
    const node = layer(from, to);
    const f = T.window();
    sourceLabel(kit, node, f.frame, { from: from + (first ? 0.15 : -1), to: to + 1, text });
    appWindow(node, { frame: [{ t: 0, v: f.frame }], states: [{ t: 0, shot: T.shot }], view: [{ t: 0, at: f.at, w: f.w }], marks, pointer });
  };
  const basis = tableOf(kit, 'basis');
  const covers = said('2', 'covers') - 0.1;
  table(basis, basisFrom, appFrom, { first: true, pointer: [{ to: basis.beside('model') }, { t: covers + 0.35, to: basis.beside('seats'), travel: 0.6 }], marks: [basis.mark('model', said('2', 'quote') - 0.2, covers + 0.1), basis.mark('seats', covers, appFrom + 1)] });

  // 0:17 One work address.
  const priceFrom = said('3', 'Basic') - 0.22;
  const app = layer(appFrom, priceFrom);
  const v = rowViews(kit);
  // The row stands still first; then the page moves, with the pointer; then the pointer goes to the button, rests and presses.
  const field = appFrom + 0.55; // a click in the field, then the typing
  const found = appFrom + 1.45;
  const reveal = said('3', 'finding') + 0.42;
  const typing = { at: by([420, 380], [300, 400]), w: by(800, 480) };
  const row = { at: v.wide.at, w: by(1070, 490) };
  const toRow = found + 0.05;
  const toButton = said('3', 'team') + 0.24;
  const rest = at('t-0', 'title', 60, 60);
  const button = at('found', 'reveal', 6, 6);
  appWindow(app, {
    states: [...typed('t', 11, field + 0.1, found - 0.15), { t: found, shot: 'found' }, { t: reveal + 0.1, shot: 'revealing' }, { t: reveal + 0.42, shot: 'revealed' }],
    view: [{ t: 0, ...typing }, { t: toRow, ...row, dur: 0.6 }, { t: toButton, ...v.close, dur: 0.7 }],
    pointer: [
      { to: rest },
      { t: field, to: at('t-0', 'title', 0, 8), click: ['t-0', 'title'], travel: 0.3 },
      { t: toRow + 0.6, to: scrolled(rest, typing, row), travel: 0.6 },
      { t: toButton + 0.7, to: scrolled(scrolled(rest, typing, row), row, v.close), travel: 0.7 },
      { t: reveal - 0.28, to: button, travel: 0.42 },
      { t: reveal, to: button, click: ['found', 'reveal'], travel: 0.05 },
    ],
    marks: [{ from: reveal + 0.5, to: priceFrom + 1, on: ['revealed', 'email'], pad: [-6, -8] }],
  });

  // 0:22 The public price, then the same price on its row.
  const rowFrom = said('3', 'month') - 0.05;
  const pub = layer(priceFrom, rowFrom);
  const b = box('pricing', 'Basic');
  const price = box('pricing', 'Basic.price');
  appWindow(pub, {
    states: [{ t: 0, shot: 'pricing' }],
    view: [{ t: 0, at: [b.x + b.w / 2, price.y + 14], w: by(700, 400) }, { t: priceFrom + 0.1, at: [b.x + b.w / 2, price.y + 14], w: by(560, 340), dur: 1.4 }],
    pointer: [{ to: [price.x + price.w + 40, price.y + price.h + 2] }],
    marks: [{ from: said('3', 'twenty-nine') - 0.15, to: rowFrom + 1, on: ['pricing', 'Basic.price'], pad: [10, 8] }],
  });
  const both = said('3', 'Compare') - 0.2;
  const line = tableOf(kit, 'price');
  table(line, rowFrom, both, { text: 'Selected row from the comparison', pointer: [{ to: line.beside('price') }], marks: [line.mark('price', rowFrom + 0.1, both + 1)] });

  // 0:25 The three lines from the request, on the page.
  const needs = tableOf(kit, 'needs');
  const step = 0.62;
  table(needs, both, 28.5, {
    pointer: [{ to: needs.beside('phone') }, { t: both + 0.3 + step, to: needs.beside('crm'), travel: 0.4 }, { t: both + 0.3 + 2 * step, to: needs.beside('intent'), travel: 0.4 }],
    marks: ['phone', 'crm', 'intent'].map((r, i) => needs.mark(r, both + 0.15 + i * step, 29)),
  });
  endCard({ from: 28, action: 'Compare Cognism and DataPit' });
}

export default { id: 'alt-cognism', duration: 30, endCard: 28, rows, shoot, direct };
