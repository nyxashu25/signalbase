// 29. How to build a B2B prospect list, 30 seconds. Words and timing: video/SCRIPTS.md.
// What the last three customers share becomes a search, and the search becomes a small group with a review date.
const rows = [
  { id: '1', at: 0, until: 5.5, lead: 0.5, text: 'Your next prospect list might be hiding in your last three customer wins.' },
  { id: '2', at: 5.5, until: 17, pauses: { 'lead.': 0.35, 'filters.': 0.9, size: 0.4 }, text: 'These three all sell software and have a marketing lead. Turn those clues into filters. Add company size or seniority if it helps narrow the list.' },
  { id: '3', at: 17, until: 28, pauses: { 'research.': 0.45, 'group,': 0.2 }, text: 'Split the matches into groups you can research. Start with one group, check the addresses and give the list a date for its next review.' },
];
const GUIDE = '/blog/how-to-build-a-b2b-prospect-list';

async function shoot({ open, createWorld }) {
  const { contentOf } = await import('./marketers-world.mjs');
  const world = createWorld({ revealed: ['maya', 'elif'] }); // the two addresses the cards show were opened before
  // A busy computer can take longer than the usual 30 seconds to load a page.
  const patient = (more) => async (page) => { page.setDefaultNavigationTimeout(150000); await more?.(page); };
  const size = { world, width: 1500, height: 1000, prepare: patient() };
  const tools = (app) => ({
    ...app, rest: () => app.page.mouse.move(700, 98),
    option: (name) => app.page.locator('label', { hasText: new RegExp(`^${name}`) }).locator('input'),
    top: (group) => app.page.getByRole('button', { name: new RegExp(`${group} filter`) }).first().evaluate((el) => { el.closest('.overflow-y-auto').scrollTop = 0; }),
    expand: async (...names) => { for (const n of names) await app.page.getByRole('button', { name: `Expand ${n} filter` }).click(); },
  });
  const tick = async (app, name, first) => { await app.option(name).click(); await app.rest(); await app.settle(); await app.top(first); };

  // The two clues as people filters; the third filter is seniority.
  const p = tools(await open('/app/people', size));
  await p.expand('Department', 'Company industry');
  await p.top('Seniority');
  await p.rest();
  await p.snap('people', { software: p.option('Software') });
  await tick(p, 'Software', 'Seniority');
  await p.snap('people-software', { marketing: p.option('Marketing') });
  await tick(p, 'Marketing', 'Seniority');
  await p.snap('people-marketing', { expand: p.page.getByRole('button', { name: 'Expand Seniority filter' }) });
  await p.expand('Seniority');
  await p.top('Seniority');
  await p.rest();
  await p.snap('people-seniority', { manager: p.option('Manager') });
  await tick(p, 'Manager', 'Seniority');
  await p.snap('people-found');
  await p.close();

  // The guide's own steps, once per cut: a narrow page, so its words are large.
  for (const [name, width] of [['steps-w', 760], ['steps-p', 430]]) {
    const g = await open(GUIDE, { user: null, width, height: 1500, prepare: patient() });
    const heading = g.page.getByRole('heading', { name: 'How do you build a B2B prospect list?' });
    await heading.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: 'instant' }));
    const step = (title) => g.page.locator('li', { hasText: title }).last().getByText(title, { exact: true });
    await g.snap(name, { segment: contentOf(step('Segment it')), check: contentOf(step('Check every address')), clean: contentOf(step('Keep it clean and compliant')) });
    await g.close();
  }
}

async function direct(kit) {
  const { desk, sticky } = await import('./props.mjs');
  const { PHONE, FRAME, ease, prog, track, said, saidEnd, el, everyFrame, layer, at, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const PAPER = 'background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12)';

  // 0:00 The last three wins. Everything differs, until two lines turn out to be the same.
  const search = said('2', 'Turn') - 0.35;
  const WINS = [['Ostrivane', '35 people', 'Lisbon'], ['Quillbarrow', '140 people', 'Oslo'], ['Pemberlux', '410 people', 'Toronto']];
  const all = by([900, 438, 1], [504, 515, 1]);
  const { set } = desk(kit, layer(0, search), {
    camera: track([{ t: 0, v: all }, { t: 0.2, v: by([900, 446, 1.05], [504, 520, 1.025]), dur: 5.5 }]),
  });
  el(`<div class="abs" style="left:${by(80, 44)}px;top:${by(66, 40)}px;font:700 ${by(56, 50)}px/1 var(--head)">Last three customer wins</div>`, set);
  const fact = (k, name, value) => `<div data-f="${k}"><div style="font:500 ${by(30, 28)}px/1.2 var(--sans);color:var(--muted)">${name}</div><div style="display:inline-block;position:relative;font:600 ${by(44, 38)}px/1.25 var(--sans);white-space:nowrap">${value}${k ? `<i data-k="${k}" style="position:absolute;left:0;right:0;bottom:-6px;height:7px;border-radius:4px;background:var(--primary);transform-origin:0 50%;transform:scaleX(0)"></i>` : ''}</div></div>`;
  const wins = WINS.map(([name, team, city], i) => el(`<div class="abs" style="left:${by(80 + i * 560, 44)}px;top:${by(170, 112 + i * 300)}px;width:${by(520, 920)}px;height:${by(630, 286)}px;${PAPER};padding:${by('38px 40px', '20px 36px')}">
    <div style="font:700 ${by(50, 42)}px/1.1 var(--head);padding-bottom:${by(24, 12)}px;border-bottom:2px solid var(--border)">${name}</div>
    <div style="display:grid;grid-template-columns:${by('1fr', '1fr 1.15fr')};gap:${by('20px', '6px 24px')};margin-top:${by(20, 10)}px">
      ${fact('', 'Team', team)}${fact('soft', 'Sells', 'Software')}${fact('', 'Based in', city)}${fact('lead', 'Our contact', 'Marketing lead')}</div></div>`, set));
  // Laid down one after another; the last lands on "three customer wins".
  const laid = [0.1, said('1', 'list') - 0.05, said('1', 'last') - 0.05];
  const soft = said('2', 'software') - 0.1;
  const lead = said('2', 'marketing') - 0.1;
  everyFrame((t) => {
    if (t >= search) return;
    wins.forEach((card, i) => {
      const down = prog(t, laid[i], 0.55);
      card.style.opacity = prog(t, laid[i], 0.25);
      card.style.transform = `translate(0,${70 * (1 - down)}px) rotate(${2.5 * (1 - down)}deg)`;
      card.querySelector('[data-k="soft"]').style.transform = `scaleX(${prog(t, soft + i * 0.14, 0.32)})`;
      card.querySelector('[data-k="lead"]').style.transform = `scaleX(${prog(t, lead + i * 0.14, 0.32)})`;
      card.querySelectorAll('[data-f=""]').forEach((n) => { n.style.opacity = 1 - 0.62 * prog(t, soft, 0.5); });
    });
  });

  // 0:09 The same two words as filters, then seniority to narrow the list, all in one window.
  // The new picture comes when the ring has nearly gone, as an answer from the server would, and rests before anything moves on.
  const ANSWER = 0.3;
  const industry = said('2', 'clues') - 0.05;
  const scroll = industry + 0.95;
  const department = scroll + 0.95;
  const expand = said('2', 'size') + 0.4;
  const manager = said('2', 'seniority') + 0.55;
  const split = 17;
  const filters = layer(search, split);
  appWindow(filters, {
    states: [
      { t: 0, shot: 'people' }, { t: industry + ANSWER, shot: 'people-software' }, { t: department + ANSWER, shot: 'people-marketing' },
      { t: expand + 0.1, shot: 'people-seniority' }, { t: manager + ANSWER, shot: 'people-found' },
    ],
    // The phone cut holds both filters at once; the wide one scrolls up from the first to the second.
    view: [
      { t: 0, at: by([400, 810], [342, 648]), w: by(800, 540) }, { t: scroll, at: by([400, 508], [342, 648]), w: by(800, 540), dur: 0.65 },
      { t: department + 0.95, at: by([400, 420], [342, 440]), w: by(800, 520), dur: 0.7 },
      { t: manager + ANSWER + 0.4, at: by([785, 330], [620, 350]), w: by(870, 510), dur: 0.9 },
    ],
    frame: [{ t: 0, v: FRAME.label }],
    pointer: [
      { to: at('people', 'software', by(150, 180), by(45, -8)) },
      { t: industry, to: at('people', 'software', 2, 3), click: ['people', 'software'], travel: 0.45 },
      { t: department, to: at('people-software', 'marketing', 2, 3), click: ['people-software', 'marketing'], travel: 0.68 },
      { t: expand, to: at('people-marketing', 'expand', 4, 4), click: ['people-marketing', 'expand'], travel: 0.7 },
      { t: manager, to: at('people-seniority', 'manager', 2, 3), click: ['people-seniority', 'manager'], travel: 0.5 },
      { t: manager + ANSWER + 1.2, to: [770, 150], travel: 0.9 },
    ],
  });
  label(filters, 'People search', { from: search, to: split + 0.3 });

  // 0:17 The four matches on paper: two groups, then one of them with its addresses and a review date.
  const guide = saidEnd('3', 'review') + 0.35;
  const start = said('3', 'Start') - 0.15;
  const group = layer(split, guide);
  const near = by([800, 436, 1.5], [504, 506, 1.06]);
  const table = desk(kit, group, { camera: track([{ t: 0, v: by([900, 438, 1], [504, 515, 1]) }, { t: start, v: near, dur: 1.1 }]) });
  const CARD = by({ w: 580, h: 188 }, { w: 860, h: 164 });
  const SHEET = by([{ x: 240, y: 152, w: 640, h: 572 }, { x: 920, y: 152, w: 640, h: 572 }], [{ x: 44, y: 36, w: 920, h: 466 }, { x: 44, y: 528, w: 920, h: 466 }]);
  const sheets = ['Marketing leads', 'Marketing managers'].map((name, i) => el(`<div class="abs" style="left:${SHEET[i].x}px;top:${SHEET[i].y}px;width:${SHEET[i].w}px;height:${SHEET[i].h}px;${PAPER};padding:${by(40, 30)}px 32px;font:700 ${by(42, 44)}px/1.1 var(--head)"><span data-k="name">${name}</span></div>`, table.set));
  // group, place in it, then who, with the address as the search showed it; in the order the search listed them
  const CARDS = [[0, 0, 'Maya Vale', 'Marketing lead', 'maya.vale@loomvale.example', '#efe3fb'], [1, 0, 'Theo Brandt', 'Marketing manager', 't**********@l*******.example', '#ffe6d6'], [0, 1, 'Elif Demir', 'Marketing lead', 'elif.demir@orbitwell.example', '#d9eefb'], [1, 1, 'Ines Duarte', 'Content marketing manager', 'i**********@l*******.example', '#ece6fd']];
  const checkAt = said('3', 'check') - 0.05;
  const cards = CARDS.map(([g, n, name, title, email, tint], i) => {
    const home = { x: by(610, 74), y: by(38, 60) + i * by(204, 230) };
    const there = { x: SHEET[g].x + 30, y: SHEET[g].y + by(118, 100) + n * by(214, 180) };
    const node = el(`<div class="abs" style="width:${CARD.w}px;height:${CARD.h}px;background:var(--bg);border:2px solid var(--border);border-radius:18px;box-shadow:0 10px 24px rgba(60,0,90,.1);padding:20px 22px;display:flex;gap:20px;align-items:flex-start">
      <span style="flex:none;width:72px;height:72px;border-radius:50%;background:${tint};display:flex;align-items:center;justify-content:center;font:600 26px/1 var(--sans)">${name.split(' ').map((w) => w[0]).join('')}</span>
      <span style="flex:1;min-width:0;white-space:nowrap"><b style="display:block;font:600 ${by(42, 38)}px/1.15 var(--sans)">${name}</b><span style="display:block;font:400 ${by(31, 29)}px/1.35 var(--sans);color:var(--muted)">${title}</span>
        <span style="display:block;font:500 ${by(29, 34)}px/1.45 var(--sans);${email.includes('*') ? 'color:var(--muted)' : ''}">${email}</span></span>
      <svg data-k="tick" viewBox="0 0 48 40" width="60" height="50" style="position:absolute;right:20px;top:18px;overflow:visible" fill="none" stroke="var(--primary)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22 17 35 45 4" pathLength="1" stroke-dasharray="1"/></svg></div>`, table.set);
    return { node, home, there, i, n, mine: g === 0, path: node.querySelector('path') };
  });
  everyFrame((t) => {
    if (t < split || t >= guide) return;
    const go = said('3', 'Split') + 0.1;
    sheets.forEach((s, i) => { s.style.opacity = prog(t, go, 0.45) * (i ? 1 - prog(t, start, 0.6) : 1); });
    // Each heading comes once the cards have left its place.
    sheets.forEach((s, i) => { s.firstElementChild.style.opacity = prog(t, go + by(0.75, i ? 1.05 : 0.65), 0.3); });
    for (const c of cards) {
      const k = prog(t, go + 0.15 + c.i * 0.24, 0.75, ease.inOut);
      c.node.style.transform = `translate(${c.home.x + (c.there.x - c.home.x) * k}px,${c.home.y + (c.there.y - c.home.y) * k}px)`;
      c.node.style.opacity = c.mine ? 1 : 1 - prog(t, start, 0.6);
      c.path.style.strokeDashoffset = 1 - prog(t, checkAt + 0.25 + c.n * 0.5, 0.35, ease.lin);
      c.path.style.opacity = c.mine && t > checkAt + 0.25 + c.n * 0.5 ? 1 : 0;
    }
  });
  const note = sticky(kit, table.set, { x: by(932, 250), y: by(250, 566), w: by(400, 520), h: by(330, 380), r: 3, size: by(52, 66), lines: ['Next review', '<span data-k="date" style="display:inline-block;white-space:nowrap;padding-right:12px">18 March</span>'] });
  const noted = said('3', 'give') - 0.2;
  everyFrame((t) => {
    if (t < split || t >= guide) return;
    const k = prog(t, noted, 0.45);
    note.style.opacity = prog(t, noted, 0.2);
    note.style.transform = `translate(0,${40 * (1 - k)}px) rotate(${3 + 4 * (1 - k)}deg)`;
    note.querySelector('[data-k="date"]').style.clipPath = `inset(-10px ${100 - 100 * prog(t, said('3', 'date') - 0.1, 0.5, ease.lin)}% -10px 0)`;
  });

  // 0:25 The same three things are steps 6 to 8 of the guide.
  const steps = by('steps-w', 'steps-p');
  const middle = (at(steps, 'segment')[1] + at(steps, 'clean')[1]) / 2;
  appWindow(layer(guide, 28.45), {
    states: [{ t: 0, shot: steps }],
    view: [{ t: 0, at: [by(365, 215), middle + by(30, 40)], w: by(730, 430) }],
    marks: ['segment', 'check', 'clean'].map((k, i) => ({ from: guide + 0.35 + i * 0.5, to: 30, on: [steps, k], pad: [8, 5] })),
  });
  endCard({ from: 28, action: 'Build your prospect list' });
}

export default { id: 'guide-prospect-list', duration: 30, endCard: 28, rows, shoot, direct };
