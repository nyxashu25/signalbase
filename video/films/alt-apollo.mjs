// 18. Apollo alternative, 30 seconds. Words and timing: video/SCRIPTS.md.
// A team has a sender and a brief, but nobody to send it to: the list gets filled.
import { photoSearch, photoTable, seat, sourceLabel, tableOf, typed, icon } from './alt-shared.mjs';
import { desk, sheet } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 6, pauses: { 'sender.': 0.4 }, text: 'Your team already has a sender. What’s missing is a list worth sending to.' },
  { id: '2', at: 6, until: 19, pauses: { 'calling.': 0.45 }, text: 'Apollo combines prospecting with outreach tools such as sequences and calling. In DataPit, search for the person, reveal their work email and export the list for your sender.' },
  { id: '3', at: 19, until: 28, pauses: { 'month.': 0.5 }, text: 'For six people, DataPit Basic is twenty-nine dollars a month. Compare that with the parts of Apollo your team uses.' },
];
const LIST = [['Ruth', 'Adeyemi', 'Marketing manager', 'ruth.adeyemi@pinecove.example'], ['Theo', 'Brandt', 'Marketing manager', 'theo.brandt@loomvale.example'], ['Ines', 'Duarte', 'Content marketing manager', 'ines.duarte@loomvale.example']];

async function shoot(studio) {
  // Two of the three marketing managers were opened last week, so one reveal completes the list.
  const world = studio.createWorld({ revealed: ['ruth', 'ines'], earlier: { iris: [['EMAIL_REVEAL', -2, 'ruth', '2027-01-06T11:06:00Z'], ['EMAIL_REVEAL', -2, 'ines', '2027-01-06T10:52:00Z']] } });
  const app = await photoSearch(studio, { world, title: 'marketing manager', person: /Theo Brandt/ });
  world.delay = 1200;
  await app.targets.csv.click();
  await app.page.mouse.move(700, 790);
  await app.page.waitForTimeout(150);
  await app.snap('exporting', {}, { settle: false });
  await app.settle(1400);
  await app.snap('exported');
  await app.close();
  await photoTable(studio, '/alternatives/apollo', 'table', { rows: { price: 'Lowest paid price', sequences: 'Email sequences', dialer: 'Dialer' } });
}

function direct(kit) {
  const { PHONE, W, FRAME, prog, ease, track, said, saidEnd, el, everyFrame, layer, at, appWindow, stagePointer, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // --- the recipients; with `fills`, the three people arrive in the list at that moment ---
  const recipients = (set, place, fills = 1e9) => {
    const pad = by(38, 32);
    const list = sheet(kit, set, { ...place, pad: 0, html: `
      <div style="display:flex;align-items:center;justify-content:space-between;height:${by(130, 104)}px;padding:0 ${pad}px;font:600 ${by(46, 44)}px/1 var(--head)">Recipients<span data-k="count" style="font:600 ${by(36, 34)}px/1 var(--sans);color:var(--muted)"></span></div>
      ${LIST.map(([a, b, , mail]) => `<div data-k="row" style="height:${by(150, 118)}px;border-top:2px dashed var(--border);display:flex;flex-direction:column;justify-content:center;gap:${by(18, 14)}px;padding:0 ${pad}px;font:500 ${by(40, 36)}px/1 var(--sans)"><b style="font-weight:600">${a} ${b}</b><span style="font-size:${by(36, 34)}px;color:var(--muted)">${mail}</span></div>`).join('')}
      <i data-k="caret" style="position:absolute;left:${pad}px;top:${by(130 + 47, 104 + 31)}px;width:5px;height:58px;border-radius:3px;background:var(--primary)"></i>` });
    const count = list.querySelector('[data-k="count"]');
    const caret = list.querySelector('[data-k="caret"]');
    const people = [...list.querySelectorAll('[data-k="row"]')];
    everyFrame((t) => {
      const here = people.map((n, i) => prog(t, fills + i * 0.16, 0.3));
      people.forEach((n, i) => { for (const part of n.children) part.style.opacity = here[i]; n.style.borderTopStyle = here[i] > 0.5 ? 'solid' : 'dashed'; });
      const n = here.filter((k) => k > 0.3).length;
      count.textContent = `${n} ${n === 1 ? 'person' : 'people'}`;
      caret.style.opacity = t < fills && t % 1 < 0.56 ? 1 : 0;
    });
    return list;
  };

  // --- the brief beside the recipients ---
  const campaign = (from, to, { zoom }) => {
    const node = layer(from, to);
    const d = desk(kit, node, { camera: zoom });
    sheet(kit, d.set, { ...by({ x: 70, y: 136, w: 640, h: 604 }, { x: 34, y: 34, w: 940, h: 370 }), pad: by(46, 38), html: `
      <div style="font:600 32px/1 var(--sans);color:var(--muted)">Campaign brief</div>
      <div style="font:600 ${by(54, 50)}px/1.2 var(--head);margin:${by(20, 14)}px 0 ${by(38, 22)}px">Spring launch</div>
      ${[['Message', 'Written'], ['Sender', 'Ready']].map(([a, b], i) => `<div data-k="${i ? 'sender' : 'message'}" style="display:flex;align-items:center;gap:20px;border-top:2px solid var(--border);padding:${by(32, 16)}px 0;font:500 ${by(42, 40)}px/1.2 var(--sans)"><span style="color:var(--muted);flex:1">${a}</span>${b}${icon.check(46)}</div>`).join('')}
      ${PHONE ? '' : `<div style="display:flex;border-top:2px solid var(--border);padding:32px 0;font:500 42px/1.2 var(--sans)"><span style="color:var(--muted);flex:1">Recipients</span><span>None</span></div>`}` });
    recipients(d.set, by({ x: 770, y: 136, w: 960, h: 604 }, { x: 34, y: 440, w: 940, h: 554 }));
  };

  // --- the exported file beside the same list: the first columns, in the order the product writes them (searchController.js) ---
  const handoff = (from, to, fills) => {
    const node = layer(from, to);
    const d = desk(kit, node, { camera: track([{ t: 0, v: by([660, 438, 1.16], [504, 470, 1.04]) }, { t: fills - 0.3, v: [FRAME.full[2] / 2, FRAME.full[3] / 2, 1], dur: 0.7 }]) });
    const [head, line] = by([130, 118], [92, 68]);
    const cols = by([60, 200, 188, 450], [60, 204, 192, 480]); // wide enough for the longest title
    const cells = (r, texts) => `<div style="display:flex;height:${line}px">${texts.map((text, i) => `<div style="width:${cols[i]}px;flex:none;border-right:2px solid var(--border);border-bottom:2px solid var(--border);display:flex;align-items:center;padding:0 14px;white-space:nowrap;overflow:hidden;font:${r === 0 ? 700 : 400} 32px/1 var(--sans);${i ? '' : 'background:var(--surface);color:var(--muted);justify-content:center;padding:0;font-weight:400'}">${text}</div>`).join('')}</div>`;
    const file = sheet(kit, d.set, { ...by({ x: 24, y: 136, w: 902, h: 604 }, { x: 34, y: 28, w: 940, h: 366 }), pad: 0, html: `
      <div style="height:${head}px;display:flex;align-items:center;gap:20px;padding:0 ${by(34, 28)}px;background:var(--sunken);border-bottom:2px solid var(--border);font:600 ${by(42, 38)}px/1 var(--sans)">datapit-people.csv</div>
      ${cells(0, [1, 'First Name', 'Last Name', 'Title'])}${LIST.map((who, i) => cells(i + 1, [i + 2, ...who.slice(0, 3)])).join('')}` });
    const mark = el(`<div style="position:absolute;left:4px;right:4px;top:${head + 2 * line - 3}px;height:${line + 4}px;border-radius:10px;box-shadow:inset 0 0 0 5px var(--primary)"></div>`, file);
    recipients(d.set, by({ x: 1020, y: 136, w: 740, h: 604 }, { x: 34, y: 456, w: 940, h: 540 }), fills);
    const way = el(`<div class="abs" style="left:${by(941, 474)}px;top:${by(406, 395)}px;transform:rotate(${by(0, 90)}deg)">${icon.arrow(by(64, 60), 'var(--primary)')}</div>`, d.set);
    everyFrame((t) => { mark.style.opacity = prog(t, from + 0.15, 0.25); way.style.opacity = prog(t, fills - 0.25, 0.25); });
  };
  const emptyRow = by([1190, 380, 1.42], [504, 640, 1.06]);

  // 0:00 Everything is ready except the people.
  campaign(0, 5.95, { zoom: track([
    { t: 0, v: by([600, 440, 1.16], [505, 440, 1.03]) }, { t: said('1', 'sender') - 0.3, v: by([470, 470, 1.3], [505, 400, 1.06]), dur: 0.9 },
    { t: said('1', 'missing') - 0.35, v: by([1190, 400, 1.2], [505, 560, 1.04]), dur: 1.1 }, { t: saidEnd('1', 'to'), v: emptyRow, dur: 1 },
  ]) });

  // 0:06 The two ways of working, the same size and the same weight.
  const appFrom = said('2', 'search') - 0.54;
  const flow = layer(5.95, appFrom);
  const strip = (i, name, steps) => {
    const [x, y, w, h] = by([60, 60 + i * 442, 1800, 408], [36, 40 + i * 520, 1008, 484]);
    const node = el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 18px 44px rgba(60,0,90,.1);padding:${by('44px 48px', '44px 34px')}">
      <div style="font:600 ${by(56, 52)}px/1 var(--head)">${name}</div>
      <div style="display:flex;align-items:center;gap:${by(26, 12)}px;margin-top:${by(54, 70)}px">${steps.map(([text], k) => `${k ? icon.arrow(by(52, 34)) : ''}<div data-k="s" style="flex:1;height:${by(206, 250)}px;border-radius:18px;border:4px solid var(--border);background:var(--surface);display:flex;align-items:center;justify-content:center;text-align:center;font:600 ${by(46, 38)}px/1.2 var(--sans)">${text}</div>`).join('')}</div></div>`, flow);
    const boxes = [...node.querySelectorAll('[data-k="s"]')];
    everyFrame((t) => boxes.forEach((b, k) => {
      const p = prog(t, steps[k][1], 0.3);
      b.style.borderColor = p > 0.02 ? `rgba(124,0,186,${p})` : 'var(--border)';
      b.style.background = p > 0.5 ? 'var(--tint)' : 'var(--surface)';
    }));
  };
  const start = said('2', 'In') - 0.24; // all three lit before the cut
  strip(0, 'Apollo', [['Prospecting', said('2', 'prospecting') - 0.1], ['Sequences', said('2', 'sequences') - 0.1], ['Calling', said('2', 'calling') - 0.1]]);
  strip(1, 'DataPit', [[by('Search people', 'Search<br>people'), start], [by('Reveal email', 'Reveal<br>email'), start + 0.15], [by('Export CSV', 'Export<br>CSV'), start + 0.3]]);

  // 0:12 One person, from the search to the file. Each result stands still before the next step.
  const found = said('2', 'the', 0) - 0.19;
  const reveal = said('2', 'reveal') + 0.54;
  const csv = said('2', 'export') + 0.25;
  const back = csv + 1.15; // the finished export stays for half a second
  const search = layer(appFrom, back);
  const pan = found + 0.72;
  const button = at('found', 'reveal', 6, 6);
  const export_ = at('revealed', 'csv', 4, 6);
  const letters = typed('t', 17, 0, 1).slice(9).map((s, i) => ({ ...s, t: i ? appFrom + 0.1 + i * 0.065 : 0 })); // "marketing" is there already
  appWindow(search, {
    states: [...letters, { t: found, shot: 'found' }, { t: reveal + 0.1, shot: 'revealing' }, { t: reveal + 0.42, shot: 'revealed' }, { t: csv + 0.1, shot: 'exporting' }, { t: csv + 0.48, shot: 'exported' }],
    view: [{ t: 0, at: by([420, 380], [335, 400]), w: by(800, 510) }, { t: pan, at: by([1056, 215], [1206, 256]), w: by(800, 500), dur: 0.6 }],
    pointer: [
      { to: at('t-0', 'title', 60, 60) }, { t: pan + 0.6, to: at('found', 'reveal', -70, 40), travel: 0.6 }, // with the page
      { t: reveal - 0.24, to: button, travel: 0.32 }, { t: reveal, to: button, click: ['found', 'reveal'], travel: 0.02 },
      { t: csv - 0.26, to: export_, travel: 0.5 }, { t: csv, to: export_, click: ['revealed', 'csv'], travel: 0.02 },
    ],
    marks: [{ from: reveal + 0.5, to: back + 1, on: ['revealed', 'email'], pad: [-6, -8] }],
  });

  // 0:17 The downloaded file, then the same list with somebody on it.
  handoff(back, 19.05, back + 0.75);

  // 0:19 Six people, one price.
  const pricesFrom = said('3', 'Compare') - 0.3;
  const six = layer(19.05, pricesFrom);
  const card = el(`<div class="abs" style="${by('left:210px;top:110px;width:1500px;height:740px', 'left:60px;top:90px;width:960px;height:900px')};background:var(--bg);border:2px solid var(--border);border-radius:26px;box-shadow:0 26px 60px rgba(60,0,90,.12)"></div>`, six);
  const d = by(176, 190);
  const seats = [0, 1, 2, 3, 4, 5].map((i) => seat(kit, card, by({ x: 90 + i * 229, y: 96, d, name: i < 5 ? 'Paid' : 'Free' }, { x: 100 + (i % 3) * 285, y: 70 + Math.floor(i / 3) * 290, d, name: i < 5 ? 'Paid' : 'Free', size: 36 })));
  const brace = el(`<div class="abs" style="${by('left:90px;top:396px;width:1320px;height:46px', 'left:90px;top:640px;width:780px;height:40px')};border:5px solid var(--primary);border-top:0;border-radius:0 0 22px 22px"></div>`, card);
  const price = el(`<div class="abs" style="top:${by(490, 712)}px;width:100%;text-align:center"><div data-k="sum" style="font:700 ${by(104, 88)}px/1 var(--head)">$29 a month</div><div data-k="plan" style="margin-top:24px;font:600 ${by(42, 38)}px/1 var(--sans);color:var(--muted)">DataPit Basic: 5 paid seats + 1 free</div></div>`, card);
  const [sum, plan] = ['sum', 'plan'].map((k) => price.querySelector(`[data-k="${k}"]`));
  everyFrame((t) => {
    if (t < 19 || t > pricesFrom) return;
    seats.forEach((s, i) => s.fill(prog(t, said('3', 'six') - 0.25 + i * 0.09, 0.35)));
    const b = prog(t, said('3', 'Basic') - 0.2, 0.6, ease.inOut);
    brace.style.clipPath = `inset(-6px ${50 - 50 * b}% -6px ${50 - 50 * b}%)`;
    const p = prog(t, said('3', 'twenty-nine') - 0.15, 0.4);
    sum.style.opacity = p;
    sum.style.transform = `translateY(${20 * (1 - p)}px)`;
    plan.style.opacity = prog(t, said('3', 'Basic') - 0.1, 0.35);
  });

  // 0:23 The page's own comparison: the price, then the parts a team might use.
  const table = tableOf(kit, 'table');
  const compare = layer(pricesFrom, 28.5);
  const win = table.window();
  sourceLabel(kit, compare, win.frame, { from: pricesFrom + 0.15, to: 28.5 });
  const parts = said('3', 'Apollo') + 0.14; // the price is what "that" means: it stays lit until here
  const second = parts + 0.8;
  appWindow(compare, {
    states: [{ t: 0, shot: table.shot }],
    view: [{ t: 0, at: win.at, w: win.w }],
    frame: [{ t: 0, v: win.frame }],
    pointer: [{ to: table.beside('price') }, { t: parts + 0.4, to: table.beside('sequences'), travel: 0.5 }, { t: second + 0.3, to: table.beside('dialer'), travel: 0.6 }],
    marks: [table.mark('price', pricesFrom + 0.2, parts + 0.1), table.mark('sequences', parts, 29), table.mark('dialer', second, 29)],
  });
  endCard({ from: 28, action: 'Compare the workflows' });
}

export default { id: 'alt-apollo', duration: 30, endCard: 28, rows, shoot, direct };
