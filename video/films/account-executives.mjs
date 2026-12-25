// 14. Account executives, 35 seconds. Words and timing: video/SCRIPTS.md.
// One meeting invite with two empty seats, and the list that fills them.
const rows = [
  { id: '1', at: 0, until: 5, text: 'Tomorrow’s meeting is with Loomvale. Who else belongs in the conversation?' },
  { id: '2', at: 5, until: 17, lead: 0.45, pauses: { 'company.': 0.75, 'seniority.': 0.9 }, text: 'Start with the company. Narrow its people by department and seniority. Now you can see the marketing lead and the operations lead side by side.' },
  { id: '3', at: 17, until: 27, pauses: { 'free.': 0.35, 'each': 1.0 }, text: 'Looking is free. Reveal the two work emails for two credits each and save both people to a list named Loomvale.' },
  { id: '4', at: 27, until: 33, lead: 1.35, text: 'When it’s time to prep, open that list. Both names are right there.' },
];

async function shoot({ open, createWorld }) {
  const world = createWorld({ lists: [{ id: 'l1', name: 'Spring launch', items: ['priya'] }] });
  const away = [700, 98]; // the mouse rests on empty page, so nothing is highlighted
  // One target made of two: from the start of `a` to the end of `b`, along a row or down a list. And one as wide as the words in it.
  const target = (measure) => ({ first: () => ({ evaluate: measure }) });
  const span = (a, b) => target(async (fn) => { const [p, q] = [await a.evaluate(fn), await b.evaluate(fn)]; return { ...p, w: q.x + q.w - p.x }; });
  const down = (a, b) => target(async (fn) => { const [p, q] = [await a.evaluate(fn), await b.evaluate(fn)]; return { ...p, h: q.y + q.h - p.y }; });
  const trim = (a, w) => target(async (fn) => ({ ...(await a.evaluate(fn)), w }));
  const people = async (height) => {
    const app = await open('/app/people', { world, width: 1500, height });
    const { page } = app;
    for (const n of ['Company', 'Department', 'Seniority']) await page.getByRole('button', { name: `Expand ${n} filter` }).click();
    return {
      ...app, option: (name) => page.locator('label', { hasText: new RegExp(`^${name}`) }).locator('input'),
      company: page.getByPlaceholder('e.g. Acme'), rest: () => page.mouse.move(...away),
      maya: page.getByRole('row', { name: /Maya Vale/ }), oscar: page.getByRole('row', { name: /Oscar Lind/ }),
    };
  };

  const a = await people(1000);
  const top = () => a.page.getByRole('button', { name: /Seniority filter/ }).first().evaluate((el) => { el.closest('.overflow-y-auto').scrollTop = 0; });
  await a.company.scrollIntoViewIfNeeded();
  await a.rest();
  await a.snap('start', { company: a.company });
  await a.type(a.company, 'loomvale', 'company', { company: a.company });
  await a.company.press('Enter');
  await a.rest();
  await a.settle();
  await top();
  const line = (name) => a.page.locator('label', { hasText: new RegExp(`^${name}`) }).first();
  await a.snap('loomvale', { departments: down(line('Marketing'), line('Product')), manager: a.option('Manager') });
  await a.option('Manager').click();
  await a.rest();
  const who = (row) => span(row.locator('td').nth(1), row.locator('td').nth(2));
  await a.snap('leads', { maya: who(a.maya), oscar: who(a.oscar) });
  await a.close();

  const b = await people(700);
  await b.company.fill('loomvale');
  await b.company.press('Enter');
  await b.settle();
  await b.option('Manager').click();
  await b.rest();
  await b.page.getByRole('button', { name: /Seniority filter/ }).first().evaluate((el) => { el.closest('.overflow-y-auto').scrollTop = 0; });
  const access = (row) => row.getByRole('button', { name: /Access email/ });
  const list = (row) => row.getByRole('button', { name: 'List', exact: true });
  await b.snap('rows', { maya: b.maya, oscar: b.oscar, accessMaya: access(b.maya), accessOscar: access(b.oscar) });
  for (const [who, row] of [['maya', b.maya], ['oscar', b.oscar]]) {
    world.delay = 1500;
    await access(row).click();
    await b.page.waitForTimeout(150);
    await b.snap(`${who}-revealing`, {}, { settle: false });
    await b.settle(1700);
    await b.rest();
    await b.snap(`${who}-revealed`, { mayaEmail: b.maya.locator('td').nth(4), oscarEmail: b.oscar.locator('td').nth(4), listMaya: list(b.maya), listOscar: list(b.oscar), ...(who === 'maya' ? { accessOscar: access(b.oscar) } : {}) });
  }
  // Oscar first: his menu opens downwards, so Maya's button stays in reach.
  await list(b.oscar).click();
  const field = b.page.getByPlaceholder('New list name');
  const add = b.page.getByRole('button', { name: 'Add', exact: true });
  await b.snap('new-list', { field, add });
  await b.type(field, 'Loomvale', 'name', { field, add });
  await add.click();
  await b.rest();
  await b.snap('oscar-saved', { listMaya: list(b.maya), done: b.page.getByText('Added', { exact: true }) });
  await list(b.maya).click();
  const mine = b.page.getByRole('button', { name: 'Loomvale', exact: true });
  await b.snap('maya-menu', { mine });
  await mine.click();
  await b.rest();
  await b.snap('maya-saved', { done: b.page.getByText('Added', { exact: true }) });

  await b.goto('/app/lists');
  const link = b.page.getByRole('link', { name: 'Loomvale' });
  await b.rest();
  await b.snap('lists', { link: trim(link, 118), row: b.page.getByRole('row', { name: /Loomvale/ }) });
  await link.click();
  await b.rest();
  await b.snap('list', { heading: b.page.getByRole('heading', { level: 1 }), maya: b.maya.locator('td').nth(0), oscar: b.oscar.locator('td').nth(0) });
}

async function direct(kit) {
  const { desk } = await import('./props.mjs');
  const { PHONE, FRAME, prog, track, said, saidEnd, el, everyFrame, layer, at, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // --- the meeting invite: two people in it, two seats still empty ---
  const invite = (from, to, { when, camera, name, seats }) => {
    const { set } = desk(kit, layer(from, to), { camera });
    const [x, y, w, h] = by([330, 62, 1140, 752], [44, 100, 920, 830]);
    const face = (text, bg, ink) => `<span style="width:76px;height:76px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;background:${bg};color:${ink};font:700 30px/1 var(--sans)">${text}</span>`;
    const guest = (icon, who, role) => `<div style="display:flex;align-items:center;gap:28px;height:100px">${icon}<span style="font:600 ${by(40, 38)}px/1.2 var(--sans);white-space:nowrap">${who}<span style="font-weight:400;color:var(--muted)"> · ${role}</span></span></div>`;
    const seat = `<div data-k="seat" style="display:flex;align-items:center;gap:28px;height:100px"><span style="width:76px;height:76px;border-radius:50%;flex:none;border:4px dashed var(--control)"></span><i style="width:${by(420, 420)}px;height:0;border-top:5px dashed var(--control)"></i></div>`;
    const card = el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden">
      <div style="height:84px;display:flex;align-items:center;padding:0 56px;background:var(--surface);border-bottom:2px solid var(--border);font:600 34px/1 var(--sans);color:var(--primary)">${when}</div>
      <div style="padding:${by('40px 56px', '48px 52px')}"><div style="font:700 ${by(70, 60)}px/1.15 var(--head);white-space:nowrap">Meeting with <span data-k="name" style="position:relative;display:inline-block">Loomvale<i style="position:absolute;left:0;bottom:-8px;height:8px;border-radius:4px;background:var(--primary);width:0"></i></span></div>
      <div style="margin:${by('34px 0 6px', '52px 0 14px')};font:600 30px/1 var(--sans);color:var(--muted)">Guests</div>
      ${guest(face('IM', '#fdeed3', '#7a4a00'), 'Iris Moreno', 'you')}${guest(face('SW', '#efe6fb', '#5a1e9a'), 'Sam Whitlock', by('Product manager, Loomvale', 'Product manager'))}${seat}${seat}</div></div>`, set);
    const line = card.querySelector('[data-k="name"] i');
    const empty = [...card.querySelectorAll('[data-k="seat"]')];
    everyFrame((t) => {
      if (t < from || t >= to) return;
      line.style.width = `${100 * prog(t, name, 0.45)}%`;
      empty.forEach((s, i) => { for (const n of s.children) n.style.borderColor = seats && t > seats + i * 0.18 ? 'var(--primary)' : 'var(--control)'; });
    });
  };
  const mid = [FRAME.full[2] / 2, FRAME.full[3] / 2, 1];

  // 0:00 Tomorrow's meeting, and who isn't in it yet.
  invite(0, 5, {
    when: 'Tomorrow, 10:00', name: said('1', 'Loomvale') - 0.05, seats: said('1', 'Who') + 0.1,
    camera: track([{ t: 0, v: mid }, { t: 0.1, v: by([800, 340, 1.28], [500, 440, 1.08]), dur: 1.9 }, { t: said('1', 'Who') - 0.3, v: by([800, 524, 1.28], [500, 600, 1.08]), dur: 1 }]),
  });

  // 0:05 The company first, then its people.
  const narrow = layer(5, said('3', 'Reveal') - 0.45);
  const inCompany = said('2', 'company') - 0.22;
  const typed = inCompany + 0.95;
  const manager = said('2', 'seniority') + 0.42;
  const see = said('2', 'Now') - 0.35;
  const free = said('3', 'Looking') - 0.5;
  const toWork = said('3', 'Reveal') - 0.45;
  const pair = { at: by([700, 328], [620, 326]), w: by(800, 480) };
  appWindow(narrow, {
    states: [
      { t: 0, shot: 'start' }, ...Array.from({ length: 9 }, (_, i) => ({ t: inCompany + 0.13 + i * 0.08, shot: `company-${i}` })),
      { t: typed, shot: 'loomvale' }, { t: manager + 0.12, shot: 'leads' },
    ],
    view: [
      { t: 0, at: at('start', 'company', by(130, 70), -20), w: by(720, 460) },
      { t: typed - 0.15, at: by([370, 553], [300, 515]), w: by(800, 460), dur: 0.8 }, // the company, both filters and the people left
      { t: see, at: by([720, 330], [620, 330]), w: by(860, 500), dur: 1.1 },
      { t: said('2', 'operations'), ...pair, dur: 3 }, // slowly closer while the two are side by side
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: free, v: FRAME.label, dur: 0.6 }],
    pointer: [
      { to: at('start', 'company', by(220, 150), 90) },
      { t: inCompany, to: at('start', 'company', -30, 8), click: ['start', 'company'], travel: 0.4 },
      { t: typed + 0.65, to: [272, 712], travel: 0.8 }, // along with the camera
      { t: said('2', 'Narrow') + 0.7, to: at('loomvale', 'departments', 50, 4), travel: 0.8 }, // over the departments and their counts
      { t: manager, to: at('loomvale', 'manager', 2, 3), click: ['loomvale', 'manager'], travel: 0.5 },
      { t: manager + 0.9, to: [262, 424], travel: 0.4 }, // off the word it just added
      { t: see + 1.1, to: [770, 166], travel: 1.1 },
    ],
    marks: [
      { from: said('2', 'department') - 0.15, to: manager - 0.3, on: ['loomvale', 'departments'], pad: [6, 5] },
      { from: said('2', 'marketing') - 0.1, to: 40, on: ['leads', 'maya'], pad: [-6, -5] },
      { from: said('2', 'operations') - 0.1, to: 40, on: ['leads', 'oscar'], pad: [-6, -5] },
    ],
  });

  label(narrow, 'Searching: 0 credits', { from: said('3', 'Looking') - 0.15, to: toWork, strong: true });

  // 0:18 Two addresses, one new list.
  const work = layer(toWork, said('4', 'When') - 0.15);
  const first = said('3', 'two') + 0.1;
  const second = said('3', 'two', 1) + 0.25;
  const list = said('3', 'save') + 0.05;
  const inName = list + 0.75;
  const add = inName + 1.15;
  const other = add + 1.05;
  const pick = other + 0.75;
  appWindow(work, {
    states: [
      ...[
        [0, 'rows'], [first + 0.12, 'maya-revealing'], [first + 0.45, 'maya-revealed'], [second + 0.12, 'oscar-revealing'], [second + 0.45, 'oscar-revealed'],
        [list + 0.12, 'new-list'], [inName + 0.05, 'name-0'], ...Array.from({ length: 8 }, (_, i) => [inName + 0.16 + i * 0.075, `name-${i + 1}`]),
        [add + 0.12, 'oscar-saved'], [other + 0.12, 'maya-menu'], [pick + 0.12, 'maya-saved'],
      ].map(([t, shot]) => ({ t, shot })),
    ],
    view: [
      { t: 0, ...pair },
      // On the phone both the whole addresses and their List buttons are in the picture.
      { t: toWork, at: by([1130, 320], [1207, 330]), w: by(740, 520), dur: 0.9 },
      ...by([{ t: list - 1.1, at: [1170, 330], w: 660, dur: 0.8 }], []),
    ],
    frame: [{ t: 0, v: FRAME.label }, { t: toWork, v: FRAME.full, dur: 0.5 }],
    pointer: [
      { to: [770, 166] },
      { t: first, to: at('rows', 'accessMaya', 6, 6), click: ['rows', 'accessMaya'], travel: first - 0.22 - toWork },
      { t: second, to: at('maya-revealed', 'accessOscar', 6, 6), click: ['maya-revealed', 'accessOscar'], travel: 0.5 },
      { t: list, to: at('oscar-revealed', 'listOscar', 4, 6), click: ['oscar-revealed', 'listOscar'], travel: 0.6 },
      { t: inName, to: at('new-list', 'field', 10, 8), click: ['new-list', 'field'], travel: 0.3 },
      { t: add, to: at('name-8', 'add', 4, 6), click: ['name-8', 'add'], travel: 0.35 },
      { t: other, to: at('oscar-saved', 'listMaya', 4, 6), click: ['oscar-saved', 'listMaya'], travel: 0.5 },
      { t: pick, to: at('maya-menu', 'mine', -30, 6), click: ['maya-menu', 'mine'], travel: 0.35 },
      { t: pick + 0.8, to: [1130, 385], travel: 0.6 },
    ],
    marks: [
      { from: first + 0.6, to: list - 0.9, on: ['maya-revealed', 'mayaEmail'], pad: [-6, -8] },
      { from: second + 0.6, to: list - 0.9, on: ['oscar-revealed', 'oscarEmail'], pad: [-6, -8] },
    ],
  });

  // 0:28 The same invite in the morning, then straight to the list with that name.
  const open = said('4', 'open') - 0.2;
  invite(said('4', 'When') - 0.15, open, {
    when: 'Today, 10:00', name: said('4', 'time') - 0.1,
    camera: track([{ t: 0, v: by([820, 390, 1.1], [504, 490, 1.02]) }, { t: said('4', 'When'), v: by([800, 395, 1.2], [500, 450, 1.08]), dur: 1.4 }]),
  });
  const prep = layer(open, 33.45);
  const link = said('4', 'list') + 0.12;
  appWindow(prep, {
    states: [{ t: 0, shot: 'lists' }, { t: link + 0.1, shot: 'list' }],
    view: [
      { t: 0, at: by([385, 306], [295, 372]), w: by(600, 420) }, // the table alone
      { t: link + 0.1, at: by([457, 245], [305, 232]), w: by(770, 450), dur: 0.001 },
      { t: link + 0.5, at: by([440, 245], [295, 232]), w: by(720, 430), dur: 2.6 },
    ],
    pointer: [
      { to: at('lists', 'link', by(130, 110), by(70, 90)) },
      { t: link, to: at('lists', 'link', 0, 8), click: ['lists', 'link'], field: true, travel: 0.35 }, // a plain link: the ring alone
      { t: link + 1.2, to: by([640, 420], [400, 420]), travel: 0.8 },
    ],
    marks: [
      { from: said('4', 'names') - 0.05, to: 40, on: ['list', 'maya'], pad: [-6, -5] },
      { from: said('4', 'Both') - 0.05, to: 40, on: ['list', 'oscar'], pad: [-6, -5] },
    ],
  });
  endCard({ from: 33, action: 'Build an account list' });
}

export default { id: 'account-executives', duration: 35, endCard: 33, rows, shoot, direct };
