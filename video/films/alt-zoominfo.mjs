// 24. ZoomInfo alternative, 30 seconds. Words and timing: video/SCRIPTS.md.
// A new rep's first task, on a sticky note that stays beside the screen to the end.
import { photoSearch, photoTable, scrolled, sourceLabel, tableOf, typed, icon } from './alt-shared.mjs';
import { desk, sheet, sticky } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 7, pauses: { 'day.': 0.4 }, text: 'It’s your first rep’s first day. By lunch, you want one name and one work email.' },
  { id: '2', at: 7, until: 17, pauses: { 'plan.': 0.2, 'address,': 0.2 }, text: 'Try that assignment on DataPit’s free plan. Find the marketing lead, reveal the address, then check the public monthly prices for a growing team.' },
  { id: '3', at: 17, until: 28, pauses: { 'shortlist.': 0.5 }, text: 'If the role also needs intent data, calling and a connected CRM, put ZoomInfo on the shortlist. Compare the two against that first-day brief.' },
];

// Phones: DataPit's short answers need little room, so ZoomInfo's longer ones get the width and all three rows fit at once.
const ANSWERS = `main table{min-width:0!important;table-layout:fixed!important}
  main table tr>:nth-child(1){width:118px!important;min-width:0!important}
  main table tr>:nth-child(2){width:120px!important}`;

async function shoot(studio) {
  const world = studio.createWorld({ plan: 'FREE' });
  const app = await photoSearch(studio, { world, title: 'marketing lead', company: 'loomvale', person: /Maya Vale/ });
  await app.close();
  {
    const page = await studio.open('/pricing', { user: null });
    const group = page.page.getByRole('group', { name: 'Billing interval' });
    await group.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().y + window.scrollY - 100));
    const plans = ['Basic', 'Professional', 'Organization'];
    await page.page.evaluate((names) => {
      for (const name of names) {
        const h = [...document.querySelectorAll('main li h3')].find((x) => x.textContent.trim() === name);
        const price = h.closest('li').querySelector(':scope > p');
        price.dataset.film = name;
        price.style.width = 'fit-content'; // the outline hugs the words
      }
    }, plans);
    await page.snap('prices', { interval: group, monthly: page.page.getByRole('button', { name: 'Monthly' }), ...Object.fromEntries(plans.map((n) => [n, page.page.locator(`[data-film="${n}"]`)])) });
    await page.close();
  }
  const sizes = { w: { width: 760, height: 1100 }, p: { width: 540, height: 1700 } };
  await photoTable(studio, '/alternatives/zoominfo', 'needs', { sizes, narrow: ANSWERS, rows: { phone: 'Phone numbers', crm: 'CRM integrations', intent: 'Intent data' } });
  await photoTable(studio, '/alternatives/zoominfo', 'brief', { sizes, rows: { free: 'Free plan', email: 'Email finding' } });
}

function direct(kit) {
  const { PHONE, FRAME, prog, ease, track, said, saidEnd, el, everyFrame, layer, at, box, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const tick = (key) => `<span data-k="${key}" style="display:inline-flex;vertical-align:-.12em;margin-right:.4em;width:.86em;height:.86em;border:.08em solid #3a2a00;border-radius:.14em"><span style="margin:-.32em 0 0 -.02em">${icon.check('1.25em', '#146b49')}</span></span>`;
  /** Words appear as if they were being written. */
  const write = (node, from, dur = 0.55) => everyFrame((t) => {
    node.style.clipPath = `inset(-20% ${100 - 104 * prog(t, from, dur, ease.lin)}% -20% -4%)`;
    node.style.opacity = t < from ? 0 : 1;
  });
  const k = (node, name) => node.querySelector(`[data-k="${name}"]`);
  const ticks = (node, times) => Object.entries(times).forEach(([name, from]) => everyFrame((t) => { k(node, name).firstElementChild.style.opacity = prog(t, from, 0.2); }));

  // 0:00 The first task of the first day.
  const cut = 5.95;
  const open = layer(0, cut);
  const d = desk(kit, open, { camera: track([
    { t: 0, v: by([900, 438, 1], [504, 500, 1]) }, { t: said('1', 'By') - 0.3, v: by([1215, 440, 1.2], [504, 592, 1.08]), dur: 1.1 },
  ]) });
  sheet(kit, d.set, { ...by({ x: 90, y: 80, w: 760, h: 716 }, { x: 34, y: 34, w: 940, h: 420 }), pad: by(50, 40), html: `
    <div style="font:600 32px/1 var(--sans);color:var(--muted)">First day</div>
    <div style="font:600 ${by(56, 50)}px/1.2 var(--head);margin:18px 0 ${by(36, 20)}px">Nina, sales</div>
    ${[['9:00', 'Meet the team', 1], ['9:30', 'Laptop and logins', 1], ['10:00', 'First task', 0]].map(([a, b, ok]) => `<div style="display:flex;align-items:center;gap:26px;border-top:2px solid var(--border);padding:${by(32, 16)}px 0;font:500 ${by(42, 38)}px/1.2 var(--sans)"><span style="color:var(--muted);width:${by(130, 116)}px">${a}</span><span style="flex:1">${b}</span>${ok ? icon.check(44) : ''}</div>`).join('')}` });
  const task = sticky(kit, d.set, { ...by({ x: 920, y: 130, w: 620, h: 600, size: 52 }, { x: 150, y: 500, w: 720, h: 480, size: 46 }), r: 2, lines: ['Before lunch:', 'Find the marketing lead at Loomvale.', `<span data-k="l1" style="display:inline-block">${tick('a')}One name</span>`, `<span data-k="l2" style="display:inline-block">${tick('b')}One work email</span>`] });
  task.style.lineHeight = by(1.6, 1.5);
  write(k(task, 'l1'), said('1', 'one') - 0.1);
  write(k(task, 'l2'), said('1', 'work') - 0.15);
  ticks(task, { a: 99, b: 99 });

  // The same note stays beside the screen from here on.
  const WINDOW = by([450, 48, 1410, 876], [36, 262, 1008, 804]);
  const note = (parent, done, more = []) => {
    const lines = [`<span style="font-size:${by(1, 1)}em">${by('First day', 'First day')}</span>`, by('Find the marketing lead at Loomvale.', ''), `${tick('a')}Name`, `${tick('b')}Work email`, ...more.map(([text, , key]) => `<span data-k="${key}" style="display:inline-block">${text}</span>`)];
    const node = PHONE
      ? el(`<div class="abs" style="left:36px;top:26px;width:1008px;height:200px;background:#ffeda0;border-radius:6px;box-shadow:0 14px 28px rgba(60,40,0,.16);padding:20px 34px;display:flex;gap:${more.length ? 40 : 60}px;font:400 35px/1.55 var(--hand);color:#3a2a00">
          <div style="width:${more.length ? 340 : 470}px">${more.length ? '<b>First-day brief</b><br>Marketing lead<br>at Loomvale' : '<b>First day</b><br>Find the marketing lead<br>at Loomvale.'}</div>
          <div style="white-space:nowrap">${more.length ? '' : '<br>'}${lines[2]}<br>${lines[3]}</div>${more.length ? `<div style="white-space:nowrap">${lines.slice(4).join('<br>')}</div>` : ''}</div>`, parent)
      : sticky(kit, parent, { x: 44, y: 64, w: 366, h: more.length ? 640 : 440, r: -1.5, size: 32, lines });
    if (!PHONE) { node.style.lineHeight = 1.7; node.style.padding = '28px 28px'; }
    ticks(node, done);
    more.forEach(([, from, key]) => write(k(node, key), from));
    return node;
  };

  // 0:06 Her task, on the free plan.
  const pricesFrom = said('2', 'public') - 0.05;
  const app = layer(cut, pricesFrom);
  const reveal = said('2', 'reveal') + 0.2;
  const found = 8.55;
  const r = box('found', 'row');
  const y = r.y + r.h / 2;
  const result = { at: by([800, 262], [606, 262]), w: by(860, 500) };
  const close = { at: by([1090, y + 20], [1456 - 250, y + 20]), w: by(730, 500) };
  const pan = said('2', 'marketing') + by(0.1, -0.1);
  const beside = at('found', 'name', 66, 14);
  appWindow(app, {
    frame: [{ t: 0, v: WINDOW }],
    states: [...typed('t', 14, 6.3, 7.1), ...typed('c', 8, 7.6, 8.2), { t: found, shot: 'found' }, { t: reveal + 0.1, shot: 'revealing' }, { t: reveal + 0.45, shot: 'revealed' }],
    view: [
      { t: 0, at: by([420, 480], [300, 480]), w: by(720, 480) },
      { t: found - 0.15, ...result, dur: 0.9 },
      // The page moves first, so the button is there before the pointer sets off for it.
      { t: pan, ...close, dur: 0.75 },
    ],
    pointer: [
      { to: at('t-0', 'title', 90, 90) }, { t: 6.3, to: at('t-0', 'title', -60, 8), click: ['t-0', 'title'], travel: 0.25 }, { t: 7.55, to: at('c-0', 'company', -60, 8), click: ['c-0', 'company'], travel: 0.4 },
      { t: found + 0.55, to: [560, 420], travel: 0.6 }, { t: said('2', 'Find') + 0.15, to: beside, travel: 0.6 },
      // On the phone the page moves a whole screen: the pointer keeps its place in the window meanwhile.
      ...by([], [{ t: pan + 0.75, to: scrolled(beside, result, close), travel: 0.75 }]),
      { t: reveal, to: at('found', 'reveal', 6, 6), click: ['found', 'reveal'], travel: by(0.7, 0.42) },
    ],
    marks: [{ from: said('2', 'Find') - 0.1, to: reveal, on: ['found', 'row'], pad: [-3, -3] }, { from: reveal + 0.5, to: pricesFrom + 1, on: ['revealed', 'email'], pad: [-6, -8] }],
  });
  note(app, { a: by(said('2', 'lead') - 0.1, said('2', 'marketing')), b: reveal + 0.7 });
  const plan = said('2', 'free') - 0.1;
  label(app, 'Free plan', { from: plan, to: pricesFrom + 1, strong: true, ...by({ x: 60, y: 540 }, { x: 820, y: 44 }) });

  // 0:13 What it costs when the team grows, by the month.
  const needsFrom = 17.05;
  const prices = layer(pricesFrom, needsFrom);
  const p = 'prices';
  const month = box(p, 'monthly');
  // The phone cut starts with the billing choice alone, then opens on the two plans a small team would look at.
  const down = said('2', 'prices') - 0.05;
  const tall = (98 * WINDOW[2]) / 540;
  const strip = [WINDOW[0], WINDOW[1] + (WINDOW[3] - tall) / 2, WINDOW[2], tall];
  const price = box(p, 'Basic');
  appWindow(prices, {
    frame: PHONE ? [{ t: 0, v: strip }, { t: down, v: WINDOW, dur: 0.85 }] : [{ t: 0, v: WINDOW }],
    states: [{ t: 0, shot: p }],
    view: [{ t: 0, at: by([1082, 270], [1082, 127]), w: by(720, 540) }, { t: down, at: by([882, 370], [728, 418]), w: by(930, 612), dur: 0.85 }],
    pointer: [{ to: [month.x + month.w / 2 + 30, month.y + month.h + by(40, 4)] }, { t: said('2', 'monthly') + 0.2, to: [month.x + month.w / 2 + 50, month.y + month.h - 4], travel: 0.5 }, { t: down + 0.85, to: [price.x + price.w + 48, price.y + 6], travel: 0.7 }],
    marks: [
      { from: pricesFrom, to: down + 0.3, on: [p, 'interval'], pad: [5, 5] },
      ...[['Basic', down + 0.7], ['Professional', down + 1.05], ...by([['Organization', down + 1.4]], [])].map(([n, t]) => ({ from: t, to: needsFrom + 1, on: [p, n], pad: [8, 7] })),
    ],
  });
  note(prices, { a: 0, b: 0 });

  // 0:17 A bigger job adds to the note, and to the rows worth reading.
  const both = said('3', 'Compare') - 0.25;
  const needs = tableOf(kit, 'needs');
  const brief = tableOf(kit, 'brief');
  const AREA = by([450, 136, 1410, 788], [36, 342, 1008, 726]);
  const extra = [['+ Intent data', said('3', 'intent') - 0.1, 'x1'], ['+ Calling', said('3', 'calling') - 0.1, 'x2'], ['+ Connected CRM', said('3', 'connected') - 0.1, 'x3']];
  const scene = (from, to) => {
    const node = layer(from, to);
    note(node, { a: 0, b: 0 }, extra);
    return { node, source: (frame) => sourceLabel(kit, node, frame, { from: from + (from === needsFrom ? 0.15 : -1), to: 28.5 }) };
  };
  const [i1, i2, i3, i4] = [said('3', 'intent') - 0.1, said('3', 'calling') - 0.1, said('3', 'connected') - 0.1, said('3', 'put') - 0.1];
  const path = (T) => [{ to: T.beside('intent') }, { t: i2 + 0.35, to: T.beside('phone'), travel: 0.55 }, { t: i3 + 0.4, to: T.beside('crm'), travel: 0.55 }];
  const outlines = (T) => [T.mark('intent', i1, i2 + 0.1), T.mark('phone', i2, i3 + 0.1), T.mark('crm', i3, i4 + 0.2), ...['intent', 'phone', 'crm'].map((x) => T.mark(`${x}.3`, i4 + 0.1, both + 1))];
  const one = scene(needsFrom, both);
  const win = needs.window({ area: AREA });
  one.source(win.frame);
  appWindow(one.node, { frame: [{ t: 0, v: win.frame }], states: [{ t: 0, shot: needs.shot }], view: [{ t: 0, at: win.at, w: win.w }], pointer: path(needs), marks: outlines(needs) });
  const m = said('3', 'against') + 0.2;
  const two = scene(both, 28.5);
  const last = brief.window({ area: AREA });
  two.source(last.frame);
  appWindow(two.node, {
    frame: [{ t: 0, v: last.frame }], states: [{ t: 0, shot: brief.shot }], view: [{ t: 0, at: last.at, w: last.w }],
    pointer: [{ to: brief.beside('free') }, { t: m + 0.3, to: brief.beside('email'), travel: 0.6 }], marks: [brief.mark('free', both + 0.15, m), brief.mark('email', m, 29)],
  });
  endCard({ from: 28, action: 'Compare ZoomInfo and DataPit' });
}

export default { id: 'alt-zoominfo', duration: 30, endCard: 28, rows, shoot, direct };
