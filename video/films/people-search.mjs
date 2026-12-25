// 9. People search, 35 seconds. Words and timing: video/SCRIPTS.md.
// Last week's search is half forgotten; this week's is saved, and opens itself next Monday.
const rows = [
  { id: '1', at: 0, until: 6, text: 'It’s Monday again. Last week’s search had four filters. You only remember three.' },
  { id: '2', at: 6, until: 16, pauses: { 'department.': 0.6, 'seniority,': 0.35, 'view.': 0.5 }, text: 'Start with a title and department. Add seniority, industry or location until the right people come into view. Looking is free.' },
  { id: '3', at: 16, until: 26, pauses: { 'credits.': 0.75, 'later.': 1.2 }, text: 'Reveal one work email for two credits. Save two other people to a list for later. Their emails can stay hidden.' },
  { id: '4', at: 26, until: 33, pauses: { 'itself.': 1.45 }, text: 'Now save the search itself. Next Monday, open it and run those filters again.' },
];

const NAME = 'Software marketing managers';

async function shoot({ open, createWorld }) {
  const world = createWorld({ lists: [{ id: 'l1', name: 'Spring launch', items: ['priya'] }, { id: 'l2', name: 'Write to later' }] });
  const away = [700, 98]; // the mouse rests on empty page, so nothing is highlighted
  const people = async (height) => {
    const app = await open('/app/people', { world, height });
    const { page } = app;
    const option = (name) => page.locator('label', { hasText: new RegExp(`^${name}`) }).locator('input');
    return {
      ...app, option,
      expand: async (...names) => { for (const n of names) await page.getByRole('button', { name: `Expand ${n} filter` }).click(); },
      title: page.getByPlaceholder('e.g. Finance manager'),
      row: (name) => page.getByRole('row', { name: new RegExp(name) }),
      saved: page.getByRole('button', { name: 'Saved searches' }),
    };
  };
  const chip = (page, text) => page.locator('span.rounded-full', { hasText: new RegExp(`^${text}$`) }).first();

  // A tall window, so all four filters can be seen without scrolling.
  const a = await people(1000);
  await a.expand('Job title', 'Seniority', 'Department', 'Company industry');
  await a.title.evaluate((el) => { el.closest('.overflow-y-auto').scrollTop = 0; });
  await a.page.mouse.move(...away);
  await a.snap('start', { title: a.title });
  await a.type(a.title, 'marketing', 'title', { title: a.title });
  await a.title.press('Enter');
  await a.page.mouse.move(...away);
  await a.snap('titled', { department: a.option('Marketing') });
  await a.option('Marketing').click();
  await a.page.mouse.move(...away);
  await a.snap('department', { manager: a.option('Manager') });
  await a.option('Manager').click();
  await a.page.mouse.move(...away);
  await a.snap('seniority', { software: a.option('Software') });
  await a.option('Software').click();
  await a.page.mouse.move(...away);
  await a.snap('found', {
    title: chip(a.page, 'marketing'), manager: chip(a.page, 'Manager'), department: chip(a.page, 'Marketing'), software: chip(a.page, 'Software'),
    location: a.page.getByRole('button', { name: /Company location filter/ }), maya: a.row('Maya Vale'), ines: a.row('Ines Duarte'),
  });
  await a.close();

  // The same search in a shorter window, so the rows and the bar under them fit one picture.
  const b = await people(700);
  await b.expand('Job title', 'Seniority', 'Department');
  await b.title.fill('marketing');
  await b.title.press('Enter');
  await b.option('Marketing').click();
  await b.option('Manager').click();
  await b.expand('Company industry');
  await b.option('Software').click();
  await b.page.getByRole('button', { name: /Job title filter/ }).first().evaluate((el) => { el.closest('.overflow-y-auto').scrollTop = 0; });
  await b.page.mouse.move(...away);
  const maya = b.row('Maya Vale');
  const pick = (name) => b.page.getByRole('checkbox', { name: `Select ${name}` });
  const reveal = maya.getByRole('button', { name: /Access email/ });
  const picks = { theo: pick('Theo Brandt'), elif: pick('Elif Demir') };
  await b.snap('rows', { reveal, maya, email: maya.locator('td').nth(4), ...picks });
  world.delay = 1500;
  await reveal.click();
  await b.page.waitForTimeout(150);
  await b.snap('revealing', {}, { settle: false });
  await b.settle(1700);
  await b.page.mouse.move(...away);
  await b.snap('revealed', { email: maya.locator('td').nth(4), ...picks });
  await picks.theo.click();
  await b.page.mouse.move(...away);
  await b.snap('one', picks);
  await picks.elif.click();
  await b.page.mouse.move(...away);
  const add = b.page.getByRole('button', { name: 'Add to list' });
  await b.snap('two', { ...picks, add, bar: b.page.getByRole('toolbar', { name: 'Bulk actions' }) });
  await add.click();
  const later = b.page.getByRole('button', { name: 'Write to later' });
  await b.snap('bulk-menu', { later });
  await later.click();
  await b.page.mouse.move(...away);
  await b.snap('added', { toast: b.page.getByText(/Added 2 to/) });

  const c = await open('/app/lists/l2', { world, height: 700 });
  const email = (name) => c.page.getByRole('row', { name: new RegExp(name) }).locator('td').nth(5);
  await c.snap('later', { heading: c.page.getByRole('heading', { level: 1 }), theo: c.page.getByRole('row', { name: /Theo/ }), elif: c.page.getByRole('row', { name: /Elif/ }), theoEmail: email('Theo'), elifEmail: email('Elif') });
  await c.close();

  await b.settle(5200);
  await b.snap('unsaved', { saved: b.saved });
  await b.saved.click();
  const saveIt = b.page.getByRole('button', { name: 'Save current search' });
  await b.snap('menu', { save: saveIt });
  await saveIt.click();
  const field = b.page.getByLabel('Saved search name');
  const go = b.page.getByRole('button', { name: 'Save', exact: true });
  await b.type(field, NAME, 'name', { field, go });
  await go.click();
  await b.page.mouse.move(...away);
  await b.snap('saved', { mine: b.page.getByRole('button', { name: NAME, exact: true }) });
  await b.close();

  const d = await people(1000);
  await d.page.mouse.move(...away);
  await d.snap('monday', { saved: d.saved });
  await d.saved.click();
  const mine = d.page.getByRole('button', { name: NAME, exact: true });
  await d.snap('monday-menu', { mine });
  await mine.click();
  await d.page.mouse.move(...away);
  await d.snap('again', { title: chip(d.page, 'marketing'), software: chip(d.page, 'Software'), maya: d.row('Maya Vale') });
}

async function direct(kit) {
  const { desk, sticky } = await import('./props.mjs');
  const { PHONE, FRAME, ease, track, said, saidEnd, el, layer, at, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // --- the desk: a Monday reminder, and what's left of last week's search ---
  const reminder = (from, to, { day, note, camera }) => {
    const on = layer(from, to);
    const { set, whole } = desk(kit, on, { camera });
    const [x, y, w, h] = by([note ? 150 : 580, 118, 640, 640], [note ? 48 : 184, note ? 44 : 200, note ? 560 : 640, note ? 470 : 620]);
    const big = by(250, note ? 180 : 240);
    el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden;text-align:center">
      <div style="height:${by(120, note ? 92 : 120)}px;display:flex;align-items:center;justify-content:center;background:var(--primary);color:#fff;font:700 ${by(60, note ? 48 : 60)}px/1 var(--head)">Monday</div>
      <div style="font:800 ${big}px/1 var(--head);margin-top:${by(38, note ? 24 : 34)}px;letter-spacing:-.03em">${day}</div>
      <div style="font:500 ${by(42, note ? 36 : 42)}px/1 var(--sans);color:var(--muted);margin-top:4px">January</div>
      <div style="position:absolute;left:0;right:0;bottom:0;padding:${by('30px', note ? '22px' : '30px')} 20px;background:var(--tint);font:600 ${by(38, note ? 33 : 38)}px/1.2 var(--sans)">9:00 Find people to write to</div></div>`, set);
    if (note) {
      const card = sticky(kit, set, { x: by(930, 384), y: by(108, 540), w: by(690, 570), h: by(640, 460), r: 2, size: by(66, 50), lines: ['Last Monday', '1. Marketing titles', '2. Marketing team', '3. Managers', '4. <span data-k="gap" style="display:inline-block;width:2.2em;border-bottom:4px solid #3a2a00;line-height:1;text-align:center">?</span>'] });
      card.style.lineHeight = by('1.66', '1.6');
      card.style.whiteSpace = 'nowrap';
    }
    return whole;
  };
  const mid = by([900, 438, 1], [504, 515, 1]);

  // 0:00 Monday, and three filters out of four.
  const last = said('1', 'Last') - 0.12;
  const only = said('1', 'You') - 0.1;
  const noteAt = by([1275, 438, 1.24], [660, 762, 1.45]);
  reminder(0, last, { day: 11, note: true, camera: track([{ t: 0, v: mid }, { t: 0, v: by([900, 438, 1.05], [504, 515, 1.03]), dur: 2.6, ease: ease.out }]) });

  // Last week: all four, the fourth lower down the panel.
  const before = layer(last, only);
  appWindow(before, {
    states: [{ t: 0, shot: 'found' }],
    view: by(
      [{ t: 0, at: [330, 450], w: 700 }, { t: said('1', 'search') - 0.05, at: [330, 735], w: 700, dur: 0.85 }],
      [{ t: 0, at: [290, 615], w: 528 }],
    ),
    frame: [{ t: 0, v: FRAME.label }],
    marks: [
      ...['title', 'manager', 'department'].map((k, i) => ({ from: last + 0.1 + i * 0.12, to: only + 0.4, on: ['found', k], pad: [7, 5] })),
      { from: said('1', 'four') - 0.1, to: only + 0.4, on: ['found', 'software'], pad: [7, 5] },
    ],
  });
  label(before, 'Last Monday: four filters', { from: last, to: only + 0.3, strong: true });
  reminder(only, 6, { day: 11, note: true, camera: track([{ t: 0, v: mid }, { t: only + 0.1, v: noteAt, dur: 1.1 }]) });

  // 0:06 Build it again, one filter at a time.
  const build = layer(6, 16);
  const typing = said('2', 'title') - 0.13;
  const typed = typing + 0.95;
  const dept = saidEnd('2', 'department') + 0.28;
  const senior = said('2', 'seniority') + 0.42;
  const industry = said('2', 'industry') + 0.42;
  const settle = said('2', 'until') - 0.05;
  const free = said('2', 'Looking') - 0.55;
  const found = { at: by([776, 370], [593, 399]), w: by(800, 438) }; // only the people: cropped before the buttons (phone: before the company)
  const held = { ...found, at: by([776, 361], [593, 389]) }; // the same under the label, where the window is lower
  const parked = by([1000, 480], [660, 545]);
  appWindow(build, {
    states: [
      { t: 0, shot: 'start' }, { t: typing + 0.13, shot: 'title-0' },
      ...Array.from({ length: 9 }, (_, i) => ({ t: typing + 0.2 + i * 0.07, shot: `title-${i + 1}` })),
      { t: typed, shot: 'titled' }, { t: dept + 0.1, shot: 'department' },
      { t: senior + 0.1, shot: 'seniority' }, { t: industry + 0.1, shot: 'found' },
    ],
    view: [
      { t: 0, at: by([345, 400], [300, 400]), w: by(720, 460) },
      { t: typed - 0.1, at: by([345, 480], [300, 480]), w: by(720, 460), dur: 0.8 },
      { t: senior + 0.25, at: by([345, 760], [300, 720]), w: by(720, 460), dur: 0.75 },
      { t: settle, ...found, dur: 1.1 },
      { t: free, ...held, dur: 0.6 },
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: free, v: FRAME.label, dur: 0.6 }],
    pointer: [
      { to: by([470, 520], [420, 520]) },
      { t: typing, to: at('start', 'title', -40, 8), click: ['start', 'title'], travel: 0.35 },
      { t: dept, to: at('titled', 'department', 2, 3), click: ['titled', 'department'], travel: 0.7 },
      { t: senior, to: at('department', 'manager', 2, 3), click: ['department', 'manager'], travel: 0.6 },
      { t: industry, to: at('seniority', 'software', 2, 3), click: ['seniority', 'software'], travel: 0.6 },
      { t: said('2', 'location') + 0.4, to: at('found', 'location', 30, 6), travel: 0.4 },
      { t: settle + 1.3, to: parked, travel: 1.1 },
    ],
  });
  label(build, 'Searching: 0 credits', { from: said('2', 'Looking') - 0.15, to: 16, strong: true });

  // 0:16 One address opened, two people kept for later.
  const reveal = said('3', 'email') + 0.1;
  const tickA = said('3', 'Save') + 0.08;
  const tickB = said('3', 'people') + 0.1;
  const add = said('3', 'list') + 0.36;
  const pick = saidEnd('3', 'later') + 0.12;
  const added = pick + 0.3; // the app stays where it is and says so; then the list with the two people in it
  const toList = said('3', 'Their') + 0.05;
  const goBack = saidEnd('3', 'hidden') + 0.3;
  const open = goBack + 0.55;
  const save = said('4', 'save') + 0.18;
  const name = save + 0.3;
  const letters = 27;
  const named = name + 0.8;
  const confirm = named + 0.4;
  const monday = said('4', 'Next') - 0.12;
  const work = layer(16, monday);
  appWindow(work, {
    states: [
      { t: 0, shot: 'rows' }, { t: reveal + 0.1, shot: 'revealing' }, { t: reveal + 0.5, shot: 'revealed' }, { t: tickA + 0.06, shot: 'one' }, { t: tickB + 0.06, shot: 'two' },
      { t: add + 0.08, shot: 'bulk-menu' }, { t: added, shot: 'added' }, { t: goBack, shot: 'unsaved' }, { t: open + 0.08, shot: 'menu' }, { t: save + 0.08, shot: 'name-0' },
      ...Array.from({ length: letters }, (_, i) => ({ t: name + (i * 0.75) / letters, shot: `name-${i + 1}` })),
      { t: confirm + 0.12, shot: 'saved' },
    ],
    view: [
      { t: 0, ...held },
      { t: 16, at: by([1090, 320], [1190, 330]), w: by(730, 524), dur: 0.75 },
      { t: tickA - 1.02, at: by([700, 455], [648, 450]), w: by(930, 550), dur: 0.8 },
      { t: added, at: by([1110, 168], [1190, 230]), w: by(690, 500), dur: 0.5 }, // the message, and later the saved searches
    ],
    frame: [{ t: 0, v: FRAME.label }, { t: 16, v: FRAME.full, dur: 0.5 }],
    pointer: [
      { to: parked },
      { t: reveal, to: at('rows', 'reveal', 6, 6), click: ['rows', 'reveal'], travel: reveal - 0.22 - 16 }, // along with the camera
      { t: tickA, to: at('revealed', 'theo', 2, 3), click: ['revealed', 'theo'], travel: 0.8 },
      { t: tickB, to: at('one', 'elif', 2, 3), click: ['one', 'elif'], travel: 0.26 },
      { t: add, to: at('two', 'add', 4, 6), click: ['two', 'add'], travel: 0.4 },
      { t: pick, to: at('bulk-menu', 'later', -40, 6), click: ['bulk-menu', 'later'], travel: 0.3 },
      { t: added + 0.75, to: [1050, 300], travel: 0.7 }, // along with the camera
      { t: open, to: at('unsaved', 'saved', 10, 8), click: ['unsaved', 'saved'], travel: 0.35 },
      { t: save, to: at('menu', 'save', -50, 8), click: ['menu', 'save'], travel: 0.45 },
      { t: confirm, to: at('name-27', 'go', 6, 8), click: ['name-27', 'go'], travel: 0.5 },
    ],
    marks: [
      { from: reveal + 0.6, to: tickA - 0.92, on: ['revealed', 'email'], pad: [-6, -8] },
      { from: confirm + 0.3, to: monday, on: ['saved', 'mine'], pad: [2, 0] },
    ],
  });
  const kept = layer(toList, goBack);
  appWindow(kept, {
    states: [{ t: 0, shot: 'later' }],
    view: by(
      [{ t: 0, at: [547, 230], w: 944 }],
      [{ t: 0, at: [330, 240], w: 500 }, { t: said('3', 'can') - 0.1, at: [860, 240], w: 500, dur: 0.6 }],
    ),
    pointer: [{ to: by([600, 390], [450, 400]) }, { t: said('3', 'can') + 0.5, to: by([600, 390], [980, 400]), travel: 0.6 }],
    marks: ['theoEmail', 'elifEmail'].map((k) => ({ from: said('3', 'stay') - 0.3, to: goBack, on: ['later', k], pad: [-8, -10] })),
  });

  // 0:29 The next Monday: one click, and the whole search is back.
  const back = said('4', 'open') - 0.28;
  reminder(monday, back, { day: 18, note: false, camera: track([{ t: 0, v: mid }, { t: monday, v: by([900, 438, 1.08], [504, 515, 1.06]), dur: 1.4, ease: ease.out }]) });
  const again = layer(back, 33.45);
  const menu = said('4', 'open') + 0.14;
  const run = said('4', 'run') + 0.22;
  appWindow(again, {
    states: [{ t: 0, shot: 'monday' }, { t: menu + 0.08, shot: 'monday-menu' }, { t: run + 0.1, shot: 'again' }],
    view: [{ t: 0, at: by([1080, 180], [1190, 230]), w: by(740, 480) }, { t: run + 0.15, at: by([540, 614], [300, 614]), w: by(1000, 510), dur: 0.85 }],
    pointer: [
      { to: at('monday', 'saved', -20, 70) },
      { t: menu, to: at('monday', 'saved', 10, 8), click: ['monday', 'saved'], travel: 0.19 },
      { t: run, to: at('monday-menu', 'mine', -20, 8), click: ['monday-menu', 'mine'], travel: 0.28 },
      { t: run + 1, to: by([800, 560], [470, 480]), travel: 0.85 }, // along with the camera
    ],
    marks: ['title', 'manager', 'department', 'software'].map((k, i) => ({ from: said('4', 'filters') - 0.1 + i * 0.1, to: 34, on: ['found', k], pad: [7, 5] })),
  });
  endCard({ from: 33, action: 'Try a people search' });
}

export default { id: 'people-search', duration: 35, endCard: 33, rows, shoot, direct };
