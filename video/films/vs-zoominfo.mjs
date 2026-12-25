// 26. DataPit vs ZoomInfo, 30 seconds. Words and timing: video/SCRIPTS.md.
// Three people pin what they need next to the page's tables; the rows answer them.
import { photoTable, sourceLabel, tableOf } from './alt-shared.mjs';

const rows = [
  { id: '1', at: 0, until: 7.2, speed: 1.08, lead: 0.1, text: 'Sales has circled phone numbers. Operations has underlined CRM sync. Finance has one more question.' },
  { id: '2', at: 7.2, until: 18, speed: 1.08, pauses: { 'requirements.': 0.06 }, text: 'Start with the requirements. ZoomInfo offers phone data, intent and CRM connections. DataPit offers people search, work email reveals and a Chrome extension.' },
  { id: '3', at: 18, until: 28, speed: 1.05, pauses: { 'terms.': 0.3, 'setup.': 0.25 }, text: 'Then check the buying terms. ZoomInfo quotes for your setup. DataPit publishes its prices. Take the rows your team cares about into the decision.' },
];
const PAGE = '/compare/datapit-vs-zoominfo';

async function shoot(studio) {
  const beside = { w: { width: 700, height: 1100 }, p: { width: 520, height: 1500 } };
  await photoTable(studio, PAGE, 'pins', { table: 3, sizes: beside, rows: { phone: 'Phone numbers', crm: 'CRM integrations' } });
  await photoTable(studio, PAGE, 'needs', { table: 3, sizes: { w: { width: 900, height: 1100 }, p: { width: 520, height: 1500 } }, rows: { phone: 'Phone numbers', intent: 'Intent data', crm: 'CRM integrations' } });
  await photoTable(studio, PAGE, 'offers', { table: 3, rows: { search: 'People search', email: 'Email finding' } });
  // The two plan tables, folded to each plan and what it costs. ZoomInfo's free and pay-as-you-go
  // prices are on the page too, so they stay next to the plans that are sold by quote.
  const two = (first) => `main table{min-width:0!important;table-layout:fixed!important} main table tr>:nth-child(n+3){display:none} main table tr>:first-child{width:${first}!important;min-width:0!important}`;
  const sizes = (width) => ({ w: { width, height: 1100 }, p: { width: 500, height: 1100 } });
  await photoTable(studio, PAGE, 'zoominfo', { table: 1, sizes: sizes(412), css: two('52%'), rows: { lite: 'ZoomInfo Lite', pro: 'Professional (Sales)', copilot: 'Copilot Advanced (Sales)', gtm: 'GTM AI pay-as-you-go' } });
  await photoTable(studio, PAGE, 'datapit', { table: 0, sizes: sizes(278), css: two('46%'), rows: { free: 'Free', basic: 'Basic', pro: 'Professional', org: 'Organization' } });
  for (const [f, width] of [['w', 900], ['p', 500]]) {
    const page = await studio.open('/chrome-extension', { user: null, width, height: 819 });
    await page.snap(`extension-${f}`, { trail: page.page.getByText('Chrome extension', { exact: true }), title: page.page.getByRole('heading', { level: 1 }), add: page.page.getByRole('link', { name: /Add to Chrome/ }) });
    await page.close();
  }
}

function direct(kit) {
  const { PHONE, FRAME, prog, ease, said, el, everyFrame, layer, box, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // --- the three notes ---
  const NOTES = [['Sales', 'Phone numbers', -2], ['Operations', 'CRM sync', 1.5], ['Finance', 'What will it cost?', -1]];
  const drawn = (d, extra) => `<svg data-k="pen" viewBox="0 0 400 100" preserveAspectRatio="none" style="position:absolute;${extra};overflow:visible"><path d="${d}" pathLength="100" fill="none" stroke="var(--primary)" stroke-width="6" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  const PEN = [drawn('M60 14 C170 -8 330 -4 385 34 C420 66 330 104 190 102 C60 100 -14 78 6 44 C20 18 110 4 230 8', by('left:-34px;top:-20px;width:calc(100% + 68px);height:calc(100% + 40px)', 'left:-24px;top:-15px;width:calc(100% + 48px);height:calc(100% + 30px)')), drawn('M4 60 C120 40 260 70 396 46 C300 72 180 76 60 92', 'left:0;bottom:-26px;width:100%;height:30px'), ''];
  /** times: when each note arrives and is marked by its owner; hot: [which note, from, to] while it's being talked about. */
  const notes = (parent, { arrive = [-9, -9, -9], mark = [-9, -9], hot = [] } = {}) => NOTES.map(([who, what, r], i) => {
    const [x, y, w, h] = by([44, 56 + i * 296, 420, 262], [36 + i * 342, 34, 324, 228]);
    const node = el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#ffeda0;border-radius:6px;box-shadow:0 16px 30px rgba(60,40,0,.17);padding:${by('30px 34px', '22px 24px')};color:#3a2a00;font:400 ${by(44, 34)}px/1.35 var(--hand)">
      <div style="font:600 ${by(32, 30)}px/44px var(--sans)">${who}</div>
      <div style="margin-top:${by(34, 24)}px"><span style="position:relative;display:inline-block">${what}${PEN[i]}</span></div></div>`, parent);
    const pen = node.querySelector('[data-k="pen"] path');
    everyFrame((t) => {
      const p = prog(t, arrive[i], 0.4);
      node.style.transform = `translateY(${-50 * (1 - p)}px) rotate(${r}deg) scale(${1 + 0.05 * (1 - p)})`;
      node.style.opacity = p;
      if (pen) { const k = prog(t, mark[i], 0.7, ease.inOut); pen.style.strokeDasharray = `${100 * k} 200`; pen.style.opacity = k > 0.01 ? 1 : 0; }
      const on = hot.some(([n, a, b]) => n === i && t >= a && t < b);
      node.style.outline = on ? '5px solid var(--primary)' : 'none';
    });
    return node;
  });
  const AREA = by([510, 136, 1350, 788], [36, 396, 1008, 670]);

  // 0:00 Two requirements, then a question.
  const start = 7.22;
  const open = layer(0, start);
  const pins = tableOf(kit, 'pins');
  const f1 = pins.window({ area: AREA });
  sourceLabel(kit, open, f1.frame, { from: 0.2, to: start });
  const [circle, line, third] = [said('1', 'circled') - 0.1, said('1', 'underlined') - 0.1, said('1', 'Finance') - 0.1];
  appWindow(open, {
    frame: [{ t: 0, v: f1.frame }], states: [{ t: 0, shot: pins.shot }], view: [{ t: 0, at: f1.at, w: f1.w }],
    pointer: [{ to: pins.beside('phone') }, { t: said('1', 'CRM') + 0.2, to: pins.beside('crm'), travel: 0.7 }],
    marks: [pins.mark('phone', said('1', 'phone') - 0.05, said('1', 'Operations')), pins.mark('crm', said('1', 'CRM') - 0.05, third + 0.5)],
  });
  notes(open, { arrive: [-9, -9, third], mark: [circle, line] });

  // 0:07 The requirements, one row at a time.
  const offersFrom = said('2', 'DataPit') - 0.2;
  const extFrom = said('2', 'Chrome') - 0.35;
  const termsFrom = 18.02;
  const simple = (T, from, to, marks, pointer) => {
    const node = layer(from, to);
    const f = T.window();
    sourceLabel(kit, node, f.frame, { from: from - 1, to: to + 1 });
    appWindow(node, { frame: [{ t: 0, v: f.frame }], states: [{ t: 0, shot: T.shot }], view: [{ t: 0, at: f.at, w: f.w }], pointer, marks });
  };
  const needs = tableOf(kit, 'needs');
  const [p, i, c] = [said('2', 'phone') - 0.15, said('2', 'intent') - 0.15, said('2', 'CRM') - 0.15];
  simple(needs, start, offersFrom, [needs.mark('phone', p, i + 0.1), needs.mark('intent', i, c + 0.1), needs.mark('crm', c, offersFrom + 1)],
    [{ to: needs.beside('phone') }, { t: i + 0.3, to: needs.beside('intent'), travel: 0.4 }, { t: c + 0.3, to: needs.beside('crm'), travel: 0.4 }]);
  const offers = tableOf(kit, 'offers');
  const [s, e] = [said('2', 'people') - 0.15, said('2', 'work') - 0.15];
  simple(offers, offersFrom, extFrom, [offers.mark('search', s, e + 0.1), offers.mark('email', e, extFrom + 1)],
    [{ to: offers.beside('search') }, { t: e + 0.35, to: offers.beside('email'), travel: 0.5 }]);

  // The extension on its own page: the comparison table's line about it is older than the product.
  const ext = layer(extFrom, termsFrom);
  const shot = `extension-${PHONE ? 'p' : 'w'}`;
  const title = box(shot, 'title');
  const add = box(shot, 'add');
  const w = by(900, 500);
  const y0 = title.y - by(76, 70);
  const h = Math.min(FRAME.label[3], ((add.y + add.h + by(18, 6) - y0) * FRAME.label[2]) / w);
  const frame = [FRAME.label[0], FRAME.label[1] + (FRAME.label[3] - h) / 2, FRAME.label[2], h];
  sourceLabel(kit, ext, frame, { from: extFrom - 1, to: termsFrom + 1, text: 'DataPit’s Chrome extension' });
  appWindow(ext, {
    frame: [{ t: 0, v: frame }], states: [{ t: 0, shot }],
    view: [{ t: 0, at: [by(450, 250), y0 + (h * w) / frame[2] / 2], w }],
  });

  // 0:18 What it costs, as each side publishes it: next to each other, or one after the other on a phone.
  const backTo = said('3', 'Take') - 0.2;
  const terms = layer(termsFrom, backTo);
  const quote = said('3', 'quotes') - 0.15;
  const publish = said('3', 'publishes') - 0.15;
  const turn = said('3', 'DataPit') - 0.45;
  const step = FRAME.full[2] + 40;
  const plans = [
    ['zoominfo', 'Selected ZoomInfo plans', by([510, 160, 790, 764], [36, 396, 1008, 670]), ['pro', 'copilot'], quote],
    ['datapit', 'DataPit plans', by([1328, 160, 532, 764], [36, 396, 1008, 670]), ['free', 'basic', 'pro', 'org'], publish],
  ];
  plans.forEach(([name, text, area, marked, from], k) => {
    const T = tableOf(kit, name);
    const f = T.window({ area, gap: by(16, 8) });
    const v = [f.frame[0], area[1], f.frame[2], f.frame[3]];
    const aside = (n) => [v[0] + n * step, v[1], v[2], v[3]];
    kit.label(terms, text, { from: PHONE && k ? turn + 0.35 : termsFrom - 1, to: PHONE && !k ? turn + 0.1 : backTo + 1, x: v[0] + 4, y: v[1] - 92 });
    appWindow(terms, {
      frame: PHONE ? [{ t: 0, v: aside(k) }, { t: turn, v: aside(k - 1), dur: 0.6 }] : [{ t: 0, v }],
      states: [{ t: 0, shot: T.shot }], view: [{ t: 0, at: f.at, w: f.w }],
      marks: marked.map((r) => T.mark(`${r}.2`, from, backTo + 1)),
    });
  });
  notes(terms, { hot: [[2, said('3', 'check') - 0.1, backTo]] });

  // 0:25 The rows this team asked for, each lit up with its note: things to weigh, not things ticked off.
  const last = layer(backTo, 28.5);
  sourceLabel(kit, last, f1.frame, { from: backTo - 1, to: 28.5 });
  const [r1, r2] = [said('3', 'rows') - 0.1, said('3', 'cares') - 0.1];
  appWindow(last, {
    frame: [{ t: 0, v: f1.frame }], states: [{ t: 0, shot: pins.shot }], view: [{ t: 0, at: f1.at, w: f1.w }],
    pointer: [{ to: pins.beside('phone') }, { t: r2 + 0.3, to: pins.beside('crm'), travel: 0.6 }],
    marks: [pins.mark('phone', r1, 29), pins.mark('crm', r2, 29)],
  });
  notes(last, { hot: [[0, r1, 29], [1, r2, 29]] });
  endCard({ from: 28, action: 'Read the ZoomInfo comparison' });
}

export default { id: 'vs-zoominfo', duration: 30, endCard: 28, rows, shoot, direct };
