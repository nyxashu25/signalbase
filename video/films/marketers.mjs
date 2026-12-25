// 15. Marketers, 35 seconds. Words and timing: video/SCRIPTS.md; row 1 as corrected after the claims check.
// Starred addresses in an export, and the same file with the one that mattered filled in.
const REVEAL = 17.5; // where the reveal and the new file start
const FILE = 25.5;
const rows = [
  { id: '1', at: 0, until: 6.2, lead: 0.3, pauses: { 'CSV?': 0.75 }, text: 'Those stars in your campaign CSV? The email was still hidden when you exported.' },
  { id: '2', at: 6.2, until: REVEAL, speed: 1.06, pauses: { 'first.': 0.2, 'industry,': 0.45, 'location,': 0.85, 'department': 0.2 }, text: 'Build the audience first. Filter companies by industry, size and location, then narrow their people by department and seniority. Searching is free.' },
  { id: '3', at: REVEAL, until: FILE, pauses: { 'downloading.': 0.45 }, text: 'Reveal the work emails you need before downloading. An export costs twenty credits for up to five thousand rows.' },
  { id: '4', at: FILE, until: 33, pauses: { 'file.': 0.6, 'there.': 0.8 }, text: 'Open the new file. The revealed address is there. Now you can take the list to your sending tool.' },
];

async function shoot({ open, createWorld }) {
  const { companySizes, contentOf } = await import('./marketers-world.mjs');
  const world = createWorld();
  const size = { world, width: 1500 };
  const tools = (app) => ({
    ...app, rest: () => app.page.mouse.move(700, 98),
    option: (name) => app.page.locator('label', { hasText: new RegExp(`^${name}`) }).locator('input'),
    top: (group) => app.page.getByRole('button', { name: new RegExp(`${group} filter`) }).first().evaluate((el) => { el.closest('.overflow-y-auto').scrollTop = 0; }),
    expand: async (...names) => { for (const n of names) await app.page.getByRole('button', { name: `Expand ${n} filter` }).click(); },
  });
  const tick = async (app, name, first) => { await app.option(name).click(); await app.rest(); await app.settle(); await app.top(first); };

  // Company search: industry, size, location.
  const c = tools(await open('/app/companies', { ...size, height: 1000, prepare: companySizes(world) }));
  await c.expand('Industry', '# Employees', 'Location');
  await c.top('Industry');
  await c.rest();
  await c.snap('companies', { software: c.option('Software') });
  await tick(c, 'Software', 'Industry');
  await c.snap('companies-industry', { size: c.option('51–200') });
  await tick(c, '51–200', 'Industry');
  await c.snap('companies-size', { london: c.option('London') });
  await tick(c, 'London', 'Industry');
  await c.snap('companies-found', { name: contentOf(c.page.getByRole('row', { name: /Loomvale/ }).locator('td').nth(1)) });
  await c.close();

  // People search is its own screen with its own filters, so the company goes in again.
  const people = async (height) => {
    const app = tools(await open('/app/people', { ...size, height }));
    await app.expand('Seniority', 'Department', 'Company');
    return { ...app, company: app.page.getByPlaceholder('e.g. Acme'), row: (name) => app.page.getByRole('row', { name: new RegExp(name) }) };
  };
  const p = await people(1000);
  await p.company.fill('loomvale');
  await p.company.press('Enter');
  await p.rest();
  await p.settle();
  await p.top('Seniority');
  await p.snap('people', { marketing: p.option('Marketing'), company: p.page.getByRole('button', { name: 'Remove loomvale' }).locator('..') });
  await tick(p, 'Marketing', 'Seniority');
  await p.snap('people-department', { manager: p.option('Manager') });
  await tick(p, 'Manager', 'Seniority');
  await p.snap('people-found', { maya: p.row('Maya Vale') });
  await p.close();

  const b = await people(700);
  await b.company.fill('loomvale');
  await b.company.press('Enter');
  await b.settle();
  await tick(b, 'Marketing', 'Seniority');
  await tick(b, 'Manager', 'Seniority');
  const maya = b.row('Maya Vale');
  const access = maya.getByRole('button', { name: /Access email/ });
  const csv = b.page.getByRole('button', { name: 'Export CSV' });
  const email = (name) => b.row(name).locator('td').nth(4);
  await b.snap('hidden', { access, maya, email: email('Maya Vale') });
  world.delay = 1500;
  await access.click();
  await b.page.waitForTimeout(150);
  await b.snap('revealing', {}, { settle: false });
  await b.settle(1700);
  await b.rest();
  await b.snap('revealed', { email: email('Maya Vale'), theo: email('Theo Brandt'), csv });
  world.delay = 1200;
  await csv.click();
  await b.page.waitForTimeout(150);
  await b.snap('exporting', {}, { settle: false });
  await b.settle(1400);
  await b.rest();
  await b.snap('exported', { credits: b.page.getByRole('link', { name: /Credit balance/ }) });
}

function direct(kit) {
  const { PHONE, FRAME, prog, track, said, el, everyFrame, layer, at, appWindow, stagePointer, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // --- the exported file, column for column what the product writes (backend/src/controllers/searchController.js) ---
  const COLS = [['First Name', 212], ['Last Name', 212], ['Title', 484], ['Company', 210], ['Department', 236], ['Email', 520], ['Phone', 150], ['Email Status', 250]];
  const PEOPLE = [
    ['Maya', 'Vale', 'Marketing lead', 'm********@l*******.example', 'maya.vale@loomvale.example'],
    ['Theo', 'Brandt', 'Marketing manager', 't**********@l*******.example'], ['Ines', 'Duarte', 'Content marketing manager', 'i**********@l*******.example'],
  ];
  const HEAD = 100; // the file tabs
  const ROW = 88;
  const EMAIL = COLS.slice(0, 5).reduce((sum, [, w]) => sum + w, 70);
  const WIDE = COLS.reduce((sum, [, w]) => sum + w, 70);
  const file = (from, to, { camera, opened = 1e9, marks = [] }) => {
    const on = layer(from, to);
    const [fx, fy, fw, fh] = FRAME.full;
    const node = el(`<div class="frame" style="left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px;background:var(--bg)"></div>`, on);
    const view = el(`<div style="position:absolute;left:0;right:0;top:${HEAD}px;bottom:0;overflow:hidden"></div>`, node);
    const set = el('<div class="layer" style="transform-origin:0 0"></div>', view);
    const cell = (x, y, w, h, text, more = '') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-right:2px solid var(--border);border-bottom:2px solid var(--border);display:flex;align-items:center;padding:0 18px;white-space:nowrap;overflow:hidden;${more}">${text}</div>`;
    const grid = (full) => {
      let html = cell(0, 0, 70, 56, '', 'background:var(--surface)');
      let x = 70;
      COLS.forEach(([name, w], c) => {
        html += cell(x, 0, w, 56, 'ABCDEFGH'[c], 'background:var(--surface);color:var(--muted);justify-content:center;font-size:28px');
        for (let r = 0; r < 12; r++) {
          const who = PEOPLE[r - 1];
          const open_ = full && who?.[4];
          const text = r === 0 ? name : who ? [who[0], who[1], who[2], 'Loomvale', 'Marketing', open_ ? who[4] : who[3], '', open_ ? 'Revealed' : 'Masked'][c] : '';
          html += cell(x, 56 + r * ROW, w, ROW, text, r === 0 ? 'font-weight:700' : '');
        }
        x += w;
      });
      for (let r = 0; r < 12; r++) html += cell(0, 56 + r * ROW, 70, ROW, r + 1, 'background:var(--surface);color:var(--muted);justify-content:center;padding:0;font-size:28px');
      return el(`<div class="layer" style="font:400 34px/1 var(--sans)">${html}</div>`, set);
    };
    const before = grid(false);
    const after = grid(true);
    const outlines = marks.map((m) => ({ m, o: el(`<div class="abs" style="left:${EMAIL - 3}px;top:${56 + m.row * ROW - 3}px;width:${526}px;height:${ROW + 4}px;border-radius:8px;box-shadow:inset 0 0 0 5px var(--primary)"></div>`, set) }));
    const bar = el(`<div style="position:absolute;left:0;right:0;top:0;height:${HEAD}px;background:var(--sunken);border-bottom:2px solid var(--border)"></div>`, node);
    const tab = (x, w, name) => el(`<div style="position:absolute;left:${x}px;bottom:-2px;width:${w}px;height:78px;border-radius:14px 14px 0 0;border:2px solid var(--border);display:flex;align-items:center;justify-content:center;font:600 ${by(34, 32)}px/1 var(--sans);white-space:nowrap">${name}</div>`, bar);
    const tabs = [tab(24, by(410, 390), 'datapit-people.csv'), opened < 1e8 && tab(by(446, 424), by(480, 450), 'datapit-people (1).csv')];
    const size = [fw, fh - HEAD];
    everyFrame((t) => {
      if (t < from || t >= to) return;
      const isNew = t >= opened + 0.08;
      before.style.display = isNew ? 'none' : '';
      after.style.display = isNew ? '' : 'none';
      tabs.forEach((n, i) => {
        if (!n) return;
        const front = !!i === isNew;
        n.style.background = front ? 'var(--bg)' : 'var(--surface)';
        n.style.borderBottomColor = front ? 'var(--bg)' : 'var(--border)';
        n.style.color = front ? 'var(--text)' : 'var(--muted)';
      });
      for (const { o, m } of outlines) o.style.opacity = Math.min(prog(t, m.from, 0.25), t < m.to ? 1 : 0);
      const [x, y, k] = camera(t);
      const cy = Math.max(y, size[1] / 2 / k); // never above the first line
      set.style.transform = `translate(${size[0] / 2 - x * k}px,${size[1] / 2 - cy * k}px) scale(${k})`;
    });
    return { on, tabs, tabAt: [fx + by(446, 424) + by(480, 450) / 2, fy + HEAD - 34] };
  };
  const onCell = [EMAIL + 260, 0, by(1.75, 1.72)];

  // 0:00 The stars in the file, and the same stars in the app.
  const hidden = said('1', 'The') - 0.12;
  file(0, hidden, {
    camera: track([{ t: 0, v: [EMAIL + by(220, 260), 0, by(1.3, 1.45)] }, { t: 0.15, v: onCell, dur: 1.8 }]),
    marks: [{ row: 1, from: said('1', 'stars') - 0.05, to: 9 }],
  });
  const build = said('2', 'Build') - 0.05;
  const app = layer(hidden, build);
  appWindow(app, {
    states: [{ t: 0, shot: 'hidden' }],
    view: [{ t: 0, at: at('hidden', 'email', 0, -6), w: by(560, 400) }, { t: said('1', 'hidden') - 0.2, at: by([1130, 290], [1170, 300]), w: by(740, 470), dur: 1.5 }],
    marks: [{ from: hidden, to: 8, on: ['hidden', 'email'], pad: [-4, -8] }],
  });

  // 0:06 First search: companies. The camera holds every filter and the list together, so each press shows what it does;
  // the new picture comes when the ring has nearly gone, as an answer from the server would.
  const ANSWER = 0.3;
  const people = said('2', 'their') - 0.1;
  const first = layer(build, people);
  const industry = said('2', 'industry') + 0.05;
  const size = said('2', 'size') + 0.15;
  const place = said('2', 'location') + 0.6;
  appWindow(first, {
    states: [{ t: 0, shot: 'companies' }, { t: industry + ANSWER, shot: 'companies-industry' }, { t: size + ANSWER, shot: 'companies-size' }, { t: place + ANSWER, shot: 'companies-found' }],
    view: [
      { t: 0, at: by([640, 300], [420, 330]), w: by(1120, 660) },
      { t: said('2', 'audience'), at: by([580, 431], [342, 436]), w: by(980, 520), dur: 1.4 },
    ],
    frame: [{ t: 0, v: FRAME.label }],
    pointer: [
      { to: by([650, 440], [290, 398]) },
      { t: industry, to: at('companies', 'software', 2, 3), click: ['companies', 'software'], travel: by(0.9, 0.7) },
      { t: size, to: at('companies-industry', 'size', 2, 3), click: ['companies-industry', 'size'], travel: 0.35 },
      { t: place, to: at('companies-size', 'london', 2, 3), click: ['companies-size', 'london'], travel: 0.4 },
      { t: place + 1, to: [560, 520], travel: 0.6 },
    ],
    marks: [{ from: place + ANSWER + 0.05, to: 20, on: ['companies-found', 'name'], pad: [10, 8] }],
  });
  label(first, '1. Company search', { from: build + 0.1, to: people + 0.3 });

  // 0:13 Second search: people, with its own filters. The company just found is already in it.
  const second = layer(people, REVEAL);
  const department = said('2', 'department') + 0.4;
  const seniority = said('2', 'seniority') + 0.55;
  const searching = seniority + ANSWER + 0.25;
  appWindow(second, {
    states: [{ t: 0, shot: 'people' }, { t: department + ANSWER, shot: 'people-department' }, { t: seniority + ANSWER, shot: 'people-found' }],
    view: [{ t: 0, at: by([510, 566], [335, 566]), w: by(860, 500) }, { t: searching, at: by([926, 320], [620, 330]), w: by(1080, 510), dur: 0.9 }],
    frame: [{ t: 0, v: FRAME.label }],
    pointer: [
      { to: by([498, 644], [545, 656]) },
      { t: department, to: at('people', 'marketing', 2, 3), click: ['people', 'marketing'], travel: 0.6 },
      { t: seniority, to: at('people-department', 'manager', 2, 3), click: ['people-department', 'manager'], travel: 0.4 },
      { t: searching + 0.9, to: [770, 150], travel: 0.9 },
    ],
    marks: [{ from: people, to: department + ANSWER, on: ['people', 'company'], pad: [8, 6] }],
  });
  const which = label(second, '2. People search', { from: people, to: REVEAL });
  label(second, 'Searching: 0 credits', { from: said('2', 'Searching') - 0.1, to: REVEAL, after: which, strong: true });

  // 0:17.5 Reveal first, export second.
  const work = layer(REVEAL, FILE);
  const reveal = said('3', 'emails') + 0.15;
  const download = said('3', 'export') + 0.3;
  const charged = said('3', 'twenty') + 0.1; // the balance drops from 798 to 778 as the price is said
  const lower = said('3', 'An') - 0.55;
  appWindow(work, {
    states: [{ t: 0, shot: 'hidden' }, { t: reveal + 0.1, shot: 'revealing' }, { t: reveal + 0.5, shot: 'revealed' }, { t: download + 0.1, shot: 'exporting' }, { t: charged, shot: 'exported' }],
    view: [
      { t: 0, at: by([926, 320], [620, 330]), w: by(1080, 510) },
      { t: REVEAL + 0.02, at: by([1130, 280], [1165, 300]), w: by(740, 474), dur: 0.8 },
      { t: said('3', 'downloading') - 0.1, at: by([1110, 170], [1204, 240]), w: by(780, 545), dur: 0.9 },
    ],
    frame: [{ t: 0, v: FRAME.label }, { t: REVEAL + 0.02, v: FRAME.full, dur: 0.8 }, { t: lower, v: FRAME.label, dur: 0.6 }],
    pointer: [
      { to: [770, 150] },
      { t: reveal, to: at('hidden', 'access', 6, 6), click: ['hidden', 'access'], travel: 0.65 },
      { t: download, to: at('revealed', 'csv', 4, 6), click: ['revealed', 'csv'], travel: 0.9 },
      { t: download + 1.7, to: [1080, 125], travel: 0.9 },
    ],
    marks: [
      { from: reveal + 0.6, to: said('3', 'An'), on: ['revealed', 'email'], pad: [-6, -8] },
      { from: charged + 0.1, to: 40, on: ['exported', 'credits'], pad: [6, 5] },
    ],
  });
  const cost = label(work, 'CSV export: 20 credits', { from: said('3', 'costs') - 0.05, to: FILE + 0.3, strong: true });
  label(work, 'Up to 5,000 rows', { from: said('3', 'five') - 0.1, to: FILE + 0.3, after: cost });

  // 0:25.5 The new file: one address filled in, the others still starred.
  const opened = said('4', 'new') + 0.25;
  const now = said('4', 'Now') - 0.3;
  const { on, tabs, tabAt } = file(FILE, 33.45, {
    opened,
    camera: track([{ t: 0, v: onCell }, { t: opened + 0.5, v: [EMAIL + by(330, 260), 0, by(1.5, 1.6)], dur: 1.4 }, { t: now, v: by([WIDE / 2, 0, 1800 / WIDE], [WIDE - 586, 0, 0.86]), dur: 1.5 }]),
    marks: [{ row: 1, from: said('4', 'revealed') - 0.1, to: 40 }],
  });
  stagePointer(on, [
    { to: [tabAt[0] + by(420, 160), tabAt[1] + 330] }, { t: opened, to: [tabAt[0] + 20, tabAt[1] + 6], click: tabs[1], travel: 0.6 },
    { t: opened + 1.1, to: [tabAt[0] + by(500, 210), tabAt[1] + by(680, 770)], travel: 0.9 },
  ], FILE, 33.45);
  endCard({ from: 33, action: 'Build a campaign list' });
}

export default { id: 'marketers', duration: 35, endCard: 33, rows, shoot, direct };
