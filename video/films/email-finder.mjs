// 10. Email finder, 35 seconds. Words and timing: video/SCRIPTS.md; row 3 is the corrected line.
// Two people at one company: one has an address on file, the other gets a suggestion.
import { desk, mail, sheet } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 6, pauses: { 'Loomvale.': 0.4 }, text: 'Maya Vale at Loomvale. You have everything for an email except the address.' },
  { id: '2', at: 6, until: 16, lead: 0.8, pauses: { 'email.': 0.5, 'file.': 0.45 }, text: 'Find Maya and click Access email. Two credits open the work address on file. Now the rest of your workspace can see it too.' },
  { id: '3', at: 16, until: 26, pauses: { 'result.': 0.4, 'company.': 0.5 }, text: 'Here’s a different result. With no address on file, DataPit suggests one from the name and company. Check any address before sending.' },
  { id: '4', at: 26, until: 33, lead: 0.5, text: 'Eight hundred free credits cover up to four hundred in-app reveals if you use them all here.' },
];

const MAYA = 'maya.vale@loomvale.example';
const NADIA = 'nadia.rahimi@loomvale.example';
// The verifier's answer has the wording of backend/src/services/emailCheckService.js.
const verdicts = {
  [NADIA]: {
    email: NADIA, verdict: 'valid', reason: 'ok', mxHosts: ['mx1.loomvale.example'],
    checks: { syntax: true, domainExists: true, mxRecords: true, disposable: false, roleAccount: false, freeProvider: false },
    note: 'The address is well formed and loomvale.example has mail servers set up; we don\'t contact the mail server, so this can\'t confirm the mailbox itself exists.',
  },
};

async function shoot({ open, createWorld, USERS }) {
  // Two people share this workspace, so it is on a paid plan (Free has one seat).
  const world = createWorld({ plan: 'BASIC', noEmail: ['nadia'] });
  const away = [700, 98]; // the mouse rests on empty page, so nothing is highlighted
  const people = async (user, w = world) => {
    const app = await open('/app/people', { world: w, user });
    const { page } = app;
    await page.getByRole('button', { name: 'Expand Company filter' }).click();
    const parts = (name) => {
      const row = page.getByRole('row', { name: new RegExp(name) });
      return { row, name: row.locator('td').nth(1), company: row.getByText('Loomvale', { exact: true }).locator('xpath=..'), email: row.locator('td').filter({ hasText: /@|Not found yet/ }), reveal: row.getByRole('button', { name: /Access email/ }), balance: page.getByText(/^[89]\d\d$/).first().locator('xpath=..') };
    };
    return { ...app, parts, search: page.getByPlaceholder('Search by name or title…'), company: page.getByPlaceholder('e.g. Acme') };
  };
  // The address and its copy icon, not the whole cell.
  const words = (td) => ({ first: () => ({ evaluate: async (fn) => {
    const cell = await td.first().evaluate(fn);
    const right = await td.first().locator('svg').last().evaluate((icon) => icon.getBoundingClientRect().right);
    return { ...cell, w: right + 14 - cell.x };
  } }) });
  const reveal = async (app, name, before, during, after) => {
    const all = app.parts(name);
    await app.page.mouse.move(...away);
    await app.snap(before, all);
    world.delay = 1500;
    await all.reveal.click();
    await app.page.waitForTimeout(150);
    await app.snap(during, {}, { settle: false });
    await app.settle(1700);
    await app.page.mouse.move(...away);
    const { reveal: _gone, ...rest } = all;
    await app.snap(after, { ...rest, email: words(rest.email) });
  };

  // The company first (13 people, then 7), then her name (1). The filter panel is scrolled so both fields fit one picture.
  const iris = await people(USERS.iris);
  await iris.company.evaluate((input) => { input.closest('.overflow-y-auto').scrollTop += input.getBoundingClientRect().top - 330; });
  await iris.page.mouse.move(...away);
  await iris.snap('start', { company: iris.company, search: iris.search });
  await iris.type(iris.company, 'loomvale', 'company', { company: iris.company });
  await iris.company.press('Enter');
  await iris.page.mouse.move(...away);
  await iris.snap('seven', { search: iris.search });
  await iris.type(iris.search, 'maya vale', 'name', { search: iris.search });
  await reveal(iris, 'Maya Vale', 'found', 'revealing', 'revealed');
  await iris.close();

  const leo = await people(USERS.leo);
  await leo.search.fill('maya vale');
  await leo.company.fill('loomvale');
  await leo.company.press('Enter');
  await leo.page.mouse.move(...away);
  const { reveal: _none, ...seen } = leo.parts('Maya Vale');
  await leo.snap('teammate', { ...seen, email: words(seen.email) });
  await leo.close();

  const again = await people(USERS.iris);
  await again.search.fill('nadia rahimi');
  await again.company.fill('loomvale');
  await again.company.press('Enter');
  await reveal(again, 'Nadia Rahimi', 'missing', 'suggesting', 'suggested');
  await again.close();

  // The free plan, untouched: one seat and eight hundred credits.
  const free = await people(USERS.iris, createWorld({ noEmail: ['nadia'] }));
  await free.page.mouse.move(...away);
  const top = free.parts('Tomas Berg');
  await free.snap('free', { search: free.search, balance: top.balance, reveal: top.reveal });
  await free.close();

  // The free verifier, with the suggested address in it, and its answer.
  for (const [k, width, height] of [['', 1456, 1200], ['p-', 480, 1600]]) {
    const tool = createWorld({ verdicts });
    const app = await open('/tools/email-verifier', { world: tool, user: null, width, height });
    const field = app.page.getByRole('textbox', { name: 'Email address' });
    const form = { field, button: app.page.getByRole('button', { name: 'Check email' }) };
    await app.page.mouse.move(5, 700);
    await app.snap(`${k}blank`, form);
    await app.type(field, NADIA, `${k}check`, form);
    tool.delay = 1500;
    await form.button.click();
    await app.page.waitForTimeout(150);
    await app.snap(`${k}checking`, {}, { settle: false });
    await app.settle(1700);
    await app.page.mouse.move(5, 700);
    const email = app.page.getByRole('heading', { level: 3, name: NADIA });
    await app.snap(`${k}checked`, { email, reason: email.locator('xpath=../following-sibling::p[1]'), note: email.locator('xpath=../following-sibling::p[2]') });
    await app.close();
  }
}

function direct(kit) {
  const { PHONE, W, FRAME, prog, track, said, saidEnd, el, move, everyFrame, layer, at, box, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const [fx, fy, fw, fh] = FRAME.full;
  const typed = (name, n, start, end) => Array.from({ length: n + 1 }, (_, i) => ({ t: start + ((end - start) * i) / n, shot: `${name}-${i}` }));

  // 0:00 Who she is, what to write, and one blank.
  const toApp = saidEnd('1', 'address') + 0.02;
  const draft = layer(0, toApp);
  const { set } = desk(kit, draft, {
    camera: track([
      { t: 0, v: by([900, 438, 1], [504, 515, 0.98]) },
      { t: 0.15, v: by([900, 438, 1.03], [504, 515, 1]), dur: 3.0 },
      { t: said('1', 'except') - 0.25, v: by([636, 372, 1.3], [504, 480, 1.05]), dur: 1.1 },
    ]),
  });
  const letter = mail(kit, set, {
    x: by(690, 34), y: by(66, 424), w: by(1030, 940), h: by(744, 566), subject: 'Your spring launch', size: by(38, 36),
    body: by('Hi Maya,<br>Could we talk about the<br>spring launch at Loomvale?<br>Iris', 'Hi Maya,<br>Could we talk about the spring launch at Loomvale?'),
  });
  const line = (name, value) => `<div style="display:flex;justify-content:space-between;align-items:center;height:${by(76, 68)}px;border-top:2px solid var(--border);font:500 ${by(32, 34)}px/1 var(--sans)"><span style="color:var(--muted)">${name}</span>${value}</div>`;
  const who = sheet(kit, set, {
    x: by(80, 34), y: by(66, 36), w: by(530, 940), h: by(392, 364), pad: by(40, 40),
    html: `<div style="font:700 ${by(52, 54)}px/1.15 var(--head);margin-bottom:${by(34, 26)}px">Maya Vale</div>${line('Role', '<span>Marketing lead</span>')}${line('Company', '<span>Loomvale</span>')}${line('Email', `<span data-k="blank" style="width:${by(290, 520)}px;height:46px;border-radius:10px;border:3px dashed var(--control-border, #a99ab3)"></span>`)}`,
  });
  const caret = letter.querySelector('[data-k="caret"]');
  const blank = who.querySelector('[data-k="blank"]');
  everyFrame((t) => {
    if (t >= toApp) return;
    caret.style.opacity = t % 1 < 0.56 ? 1 : 0;
    blank.style.borderColor = t > said('1', 'except') - 0.1 ? 'var(--primary)' : '';
  });

  // 0:05 Her company, her name, and one click.
  const inCompany = toApp + 0.68;
  const inName = said('2', 'Maya') - 0.05;
  const click = saidEnd('2', 'email') + 0.1;
  const pan = click - 1.22; // the pointer crosses the window together with the camera, so it's never out of sight
  const share = said('2', 'Now') - 0.3;
  const other = said('3', 'Here’s') - 0.25;
  const app = layer(toApp, other);
  const rowWide = [813, 239]; // Maya's row, name to address, without the page numbers under it
  const F = (name, dx, dy) => at('found', name, dx, dy);
  const stripA = by([fx, 178, fw, 238], [fx, 134, fw, 366]);
  const stripB = by([fx, 580, fw, 238], [fx, 652, fw, 366]);
  const stripView = { at: by(rowWide, [1048, 267]), w: by(804, 500) };
  appWindow(app, {
    states: [
      { t: 0, shot: 'start' }, ...typed('company', 8, inCompany + 0.13, inCompany + 0.55), { t: inCompany + 0.66, shot: 'seven' },
      ...typed('name', 9, inName + 0.13, inName + 0.64), { t: inName + 0.75, shot: 'found' }, { t: click + 0.12, shot: 'revealing' }, { t: click + 0.5, shot: 'revealed' },
    ],
    view: [
      { t: 0, at: by([462, 262], [315, 329]), w: by(760, 492) },
      { t: pan, at: by([1085, 172], [1108, 245]), w: by(710, 480), dur: 0.95 },
      ...by([], [{ t: click + 0.75, at: [1048, 245], w: 500, dur: 0.7 }]),
      { t: share, ...stripView, dur: 0.6 },
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: share, v: stripA, dur: 0.6 }],
    pointer: [
      { to: at('start', 'company', by(260, 190), by(70, 110)) },
      { t: inCompany, to: at('start', 'company', by(30, 60), 8), click: ['start', 'company'], travel: 0.42 },
      { t: inName, to: at('seven', 'search', by(20, 70), 8), click: ['seven', 'search'], travel: 0.45 },
      { t: click, to: F('reveal', 6, 6), click: ['found', 'reveal'], travel: 1 },
      { t: click + 1.25, to: [1140, 312], travel: 0.6 },
      ...by([{ t: share + 0.6, to: [752, 260], travel: 0.6 }], []), // an empty spot in the row
    ],
    marks: [
      { from: said('2', 'Two') - 0.05, to: said('2', 'open') + 0.1, on: ['revealed', 'balance'], pad: [3, 3] },
      { from: said('2', 'open') + 0.1, to: share, on: ['revealed', 'email'], pad: [-6, -8] },
      { from: said('2', 'see') - 0.1, to: other + 1, on: ['revealed', 'email'], pad: [-6, -8] },
    ],
  });
  label(app, 'Iris', { from: share + 0.5, to: other, y: by(88, 44) });
  const leo = layer(share + 0.35, other, { fadeIn: 0.2 });
  appWindow(leo, {
    states: [{ t: 0, shot: 'teammate' }],
    view: [{ t: 0, ...stripView }],
    frame: [{ t: 0, v: [stripB[0], stripB[1] + 40, stripB[2], stripB[3]] }, { t: share + 0.35, v: stripB, dur: 0.5 }],
    marks: [{ from: said('2', 'see') - 0.1, to: other + 1, on: ['teammate', 'email'], pad: [-6, -8] }],
  });
  label(leo, 'Leo, same workspace', { from: share + 0.45, to: other, y: by(490, 560), strong: true });

  // 0:16 Someone with no address on file: what the row says before the click, and after it.
  const toCheck = saidEnd('3', 'company') + 0.2;
  const ask = said('3', 'DataPit') - 0.05;
  const gone = layer(other, toCheck);
  const states = [{ t: 0, shot: 'missing' }, { t: ask + 0.12, shot: 'suggesting' }, { t: ask + 0.5, shot: 'suggested' }];
  const marks = {
    empty: { from: said('3', 'no') - 0.1, to: ask + 0.1, on: ['missing', 'email'], pad: [-6, -8] },
    name: { from: said('3', 'name') - 0.1, to: 99, on: ['suggested', 'name'], pad: [-4, -8] },
    company: { from: said('3', 'company') - 0.1, to: 99, on: ['suggested', 'company'], pad: [8, 6] },
    email: { from: said('3', 'one') - 0.1, to: 99, on: ['suggested', 'email'], pad: [-6, -8] },
  };
  const rest = by([1140, 272], [1130, 312]);
  const pointer = [
    { to: rest },
    { t: ask, to: at('missing', 'reveal', 6, 6), click: ['missing', 'reveal'], travel: 0.9 },
    { t: ask + 1.2, to: by([1319, 266], [1140, 316]), travel: 0.6 }, // beside the address, or under it
  ];
  // Her row, cut into pieces that each fit: who and where, then what's on file. The phone cut has room for the search too.
  const cut = (x0, w, y0, y1, y) => ({ view: [{ t: 0, at: [x0 + w / 2, (y0 + y1) / 2], w }], frame: [{ t: 0, v: [fx, y, fw, ((y1 - y0) * fw) / w] }] });
  if (PHONE) {
    appWindow(gone, { states, ...cut(250, 556, 121, 187, 212) });
    appWindow(gone, { states, marks: [marks.name, marks.company], ...cut(412, 556, 186, 284, 356) });
    appWindow(gone, { states, marks: [marks.empty, marks.email], pointer, ...cut(946, 480, 186, 338, 558) });
  } else {
    appWindow(gone, { states, marks: [marks.name, marks.company], ...cut(412, 556, 186, 284, 134) });
    appWindow(gone, { states, marks: [marks.empty, marks.email], pointer, ...cut(946, 480, 186, 284, 475) });
  }

  // 0:23 Checking it: the suggested address goes into the free verifier, and the answer stays to be read.
  const s = (name) => (PHONE ? `p-${name}` : name);
  const toSum = said('4', 'Eight') - 0.15;
  const check = layer(toCheck, toSum);
  const C = (name, dx, dy) => at(s('check-0'), name, dx, dy);
  const inField = toCheck + 0.5;
  const press = said('3', 'before') + 0.3;
  const answer = press + 0.45;
  appWindow(check, {
    states: [{ t: 0, shot: s('blank') }, ...typed(s('check'), NADIA.length, inField + 0.1, inField + 0.62), { t: press + 0.12, shot: s('checking') }, { t: answer, shot: s('checked') }],
    view: [{ t: 0, at: by([1020, 268], [240, 644]), w: by(700, 456) }, { t: press + 0.14, at: by([1020, 367], [240, 840]), w: by(740, 470), dur: 0.5 }],
    pointer: [
      { to: C('field', by(150, 110), by(110, 130)) },
      { t: inField, to: C('field', by(40, 40), 8), click: [s('blank'), 'field'], travel: 0.26 },
      { t: press, to: C('button', by(30, 70), 8), click: [s('check-0'), 'button'], field: false, travel: 0.36 },
    ],
  });

  // 0:26 The sum, over the free plan's own search. Then the search itself.
  const end = 32.7;
  const sumTo = saidEnd('4', 'here') + 0.12;
  const free = layer(toSum, end + 0.5);
  appWindow(free, {
    states: [{ t: 0, shot: 'free' }],
    frame: [{ t: 0, v: FRAME.label }],
    view: [
      { t: 0, at: by([1085, 156], [1180, 231]), w: by(710, 500) },
      { t: sumTo - 0.1, at: by([462, 230], [322, 245]), w: by(760, 490), dur: 0.75 },
    ],
    pointer: [{ to: by([900, 92], [1010, 150]) }, { t: sumTo + 0.65, to: at('free', 'search', by(60, 60), 8), travel: 0.75 }],
    marks: [
      { from: said('4', 'Eight') - 0.05, to: said('4', 'cover'), on: ['free', 'balance'], pad: [3, 3] },
      { from: said('4', 'cover') - 0.05, to: sumTo, on: ['free', 'reveal'], pad: [4, 4] },
    ],
  });
  label(free, 'A new Free account', { from: toSum, to: end + 0.5 });
  const big = by(120, 128);
  const part = (k, n, note) => `<div data-k="${k}" style="text-align:center;white-space:nowrap"><div style="font:700 ${big}px/1 var(--head)${k === 'c' ? ';color:var(--primary)' : ''}">${n}</div>${note ? `<div style="margin-top:20px;font:500 ${by(36, 32)}px/1.25 var(--sans);color:var(--muted)">${note}</div>` : ''}</div>`;
  const sum = el(`<div class="abs" style="width:${by(1060, 940)}px;height:${by(350, 336)}px;display:flex;align-items:center;justify-content:center;gap:${by(40, 26)}px;background:var(--bg);border:2px solid var(--border);border-radius:26px;box-shadow:0 30px 80px rgba(60,0,90,.2)">
    ${part('a', '800', 'free credits')}${part('b', '÷ 2', by('credits a reveal', 'a reveal'))}${part('c', '= 400', by('in-app reveals at most', 'reveals at most'))}</div>`, free);
  const pieces = [['a', said('4', 'Eight') - 0.1], ['b', said('4', 'cover') - 0.05], ['c', said('4', 'four') - 0.08]].map(([k, t]) => [sum.querySelector(`[data-k="${k}"]`), t]);
  everyFrame((t) => {
    if (t < toSum) return;
    const p = prog(t, toSum + 0.05, 0.5) - prog(t, sumTo - 0.1, 0.4);
    move(sum, { x: by(84, (W - sum.offsetWidth) / 2), y: by(530, 718) + 46 * (1 - p), o: p });
    for (const [node, from] of pieces) node.style.opacity = prog(t, from, 0.3);
  });
  endCard({ from: end, action: 'Find a work email' });
}

export default { id: 'email-finder', duration: 35, endCard: 32.7, rows, shoot, direct };
