// 2. Product, 45 seconds. Words and timing: video/SCRIPTS.md, with the corrected line at 0:20.
// Two people, two real results: one address on file, one suggested by DataPit.
const rows = [
  { id: '1', at: 0, until: 7, lead: 0.5, pauses: { 'search.': 0.7 }, text: 'Two people fit your search. Watch what happens when you open each email.' },
  { id: '2', at: 7, until: 20, pauses: { 'companies.': 0.6, 'count.': 1.3 }, text: 'We’re looking for marketing leaders at software companies. Every filter changes the count. You can narrow it as far as you like before spending a credit.' },
  { id: '3', at: 20, until: 34, pauses: { 'person.': 0.7, 'file.': 0.9, 'one.': 0.9 }, text: 'Open the first person. There’s the work address on file. For the second, there was none on file, so DataPit suggests one. Check both before you write.' },
  { id: '4', at: 34, until: 43, pauses: { 'history.': 0.7 }, text: 'Both reveals appear in credit history. When a teammate opens either person later, the address is already available.' },
];
const TITLE = 'marketing lead';

async function shoot({ open, createWorld, USERS }) {
  // Two people share this workspace, so it is on a paid plan. Elif's address isn't on file.
  const world = createWorld({ plan: 'BASIC', noEmail: ['elif'] });
  const search = async (user) => {
    const app = await open('/app/people', { world, user, height: 900 });
    const { page } = app;
    for (const name of ['Company industry', 'Job title']) await page.getByRole('button', { name: `Expand ${name} filter` }).click();
    await page.locator('label', { hasText: 'Software' }).first().click();
    const title = page.getByPlaceholder('e.g. Finance manager');
    await title.fill(TITLE);
    await title.press('Enter');
    await page.mouse.move(800, 860);
    const maya = page.getByRole('row', { name: /Maya Vale/ });
    const elif = page.getByRole('row', { name: /Elif Demir/ });
    const cells = {
      maya, elif, mayaName: maya.locator('td').nth(1), elifName: elif.locator('td').nth(1), mayaEmail: maya.locator('td').nth(4), elifEmail: elif.locator('td').nth(4),
      credits: page.getByText('credits', { exact: true }).first().locator('..'),
    };
    return { ...app, title, cells, first: maya.getByRole('button', { name: /Access email/ }), second: elif.getByRole('button', { name: /Access email/ }) };
  };
  const total = (page, n) => page.getByText(`${n} total`);

  const iris = await search(USERS.iris);
  const { page } = iris;
  const chip = page.getByRole('button', { name: `Remove ${TITLE}` });
  await iris.snap('two', { ...iris.cells, first: iris.first, second: iris.second, chip, total: total(page, 2), titleTag: chip.locator('..'), software: page.getByRole('button', { name: 'Remove Software' }).locator('..') });
  await chip.click();
  await page.mouse.move(800, 860);
  await iris.snap('ten', { total: total(page, 10), title: iris.title });
  await iris.type(iris.title, TITLE, 'title', { title: iris.title });
  await iris.title.press('Enter');
  await page.mouse.move(800, 860);
  await iris.snap('again', { ...iris.cells, first: iris.first, second: iris.second, total: total(page, 2) });
  for (const [button, busy, done] of [[iris.first, 'opening-1', 'one'], [iris.second, 'opening-2', 'both']]) {
    world.tick();
    world.delay = 1500;
    await button.click();
    await page.waitForTimeout(150);
    await iris.snap(busy, {}, { settle: false });
    await iris.settle(1700);
    await page.mouse.move(800, 860);
    await iris.snap(done, { ...iris.cells, ...(done === 'one' ? { second: iris.second } : {}) });
  }
  await iris.close();

  for (const [name, width] of [['history', 840], ['history-p', 600]]) {
    const bill = await open('/app/billing', { world, user: USERS.iris, width, height: 2900 });
    const line = (label) => bill.page.getByRole('row', { name: label });
    await bill.snap(name, { heading: bill.page.getByRole('heading', { name: 'Transaction history' }), maya: line(/Maya Vale/), elif: line(/Elif Demir/), grant: line(/Monthly grant/) });
    await bill.close();
  }

  const leo = await search(USERS.leo);
  await leo.snap('teammate', leo.cells);
  await leo.close();
}

function direct(kit) {
  const { PHONE, FRAME, said, saidEnd, layer, at, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const s = (name) => (PHONE ? `${name}-p` : name);
  // A camera whose picture starts at `top`, so nothing above it is cut in half.
  const below = (top, x, w, frame = FRAME.full) => ({ at: [x, top + (w * frame[3]) / frame[2] / 2], w });
  const typed = (name, n, start, end) => Array.from({ length: n + 1 }, (_, i) => ({ t: start + ((end - start) * i) / n, shot: `${name}-${i}` }));

  // 0:00 Two people, and the two filters that found them.
  const remove = said('2', 'changes') - 0.1;
  const field = saidEnd('2', 'count') + 0.75;
  const typing = field + 0.04;
  const narrowed = said('2', 'narrow') + 0.05;
  // 0:20 One click each.
  const first = saidEnd('3', 'person') + 0.05;
  const second = said('3', 'so') + 0.02;
  const both = said('3', 'Check') - 0.3;
  const historyFrom = said('4', 'Both') - 0.3;
  const emails = by({ at: [1022, 100], w: 868 }, { at: [1100, 100], w: 484 }); // from the page's top edge down
  // The names are out of the picture during the reveals, so a label above the window says whose email it is.
  const named = said('3', 'Open') - 0.35;
  const pullBack = saidEnd('1', 'email') + 0.25;

  const search = layer(0, historyFrom);
  appWindow(search, {
    states: [
      { t: 0, shot: 'two' }, { t: remove + 0.1, shot: 'ten' }, ...typed('title', TITLE.length, typing, narrowed - 0.2), { t: narrowed, shot: 'again' },
      { t: first + 0.1, shot: 'opening-1' }, { t: first + 0.6, shot: 'one' }, { t: second + 0.1, shot: 'opening-2' }, { t: second + 0.65, shot: 'both' },
    ],
    view: [
      ...by([{ t: 0, ...below(64, 860, 1200) }, { t: 0.15, ...below(64, 902, 1080), dur: 2.2 }], [{ t: 0, at: [640, 330], w: 540 }, { t: said('1', 'Watch') - 0.1, at: [1160, 330], w: 556, dur: 1 }]),
      // The two filters, with the two people they found still in the picture.
      { t: pullBack, at: by([640, 484], [330, 504]), w: by(1215, 560), dur: 1.3 },
      { t: saidEnd('2', 'companies') + 0.15, at: by([500, 330], [318, 440]), w: by(860, 490), dur: 0.9 },
      { t: said('2', 'before') - 0.15, ...emails, dur: 1.1 },
      { t: both - 0.1, ...by(below(122, 848, 920), { at: [1190, 100], w: 500 }), dur: 0.9 },
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: named, v: FRAME.label, dur: 0.6 }, { t: both - 0.1, v: FRAME.full, dur: 0.6 }],
    pointer: [
      { to: by([1000, 430], [820, 430]) },
      // Along with the camera, so it never leaves the window.
      ...by([], [{ t: said('1', 'Watch') + 0.9, to: [1230, 440], travel: 1 }]),
      { t: pullBack + 1.3, to: [300, 379], travel: 1.3 },
      { t: remove, to: at('two', 'chip', 2, 4), click: ['two', 'chip'], travel: 0.6 },
      { t: field, to: at('ten', 'title', 14, 8), click: ['ten', 'title'], field: true, travel: 0.4 },
      { t: narrowed + 0.75, to: [600, 380], travel: 0.5 },
      { t: said('2', 'credit') + 0.4, to: by([1120, 170], [1100, 170]), travel: 1 },
      { t: first, to: at('again', 'first', 6, 6), click: ['again', 'first'], travel: 0.8 },
      { t: said('3', 'address') + 0.3, to: by([1240, 262], [1240, 262]), travel: 0.6 },
      { t: said('3', 'second') + 0.2, to: at('one', 'second', 6, 6), travel: 0.6 },
      { t: second, to: at('one', 'second', 6, 6), click: ['one', 'second'], travel: 0.1 },
      { t: said('3', 'one') + 0.5, to: [1040, 160], travel: 0.9 },
    ],
    marks: [
      { from: said('1', 'people') - 0.1, to: said('1', 'Watch') - 0.1, on: ['two', by('maya', 'mayaName')], pad: by([-3, -3], [-4, -6]) },
      { from: said('1', 'people') + 0.15, to: said('1', 'Watch') - 0.1, on: ['two', by('elif', 'elifName')], pad: by([-3, -3], [-4, -6]) },
      { from: said('1', 'open'), to: saidEnd('1', 'email') + 0.35, on: ['two', 'mayaEmail'], pad: [-6, -8] },
      { from: said('1', 'each') + 0.1, to: saidEnd('1', 'email') + 0.35, on: ['two', 'elifEmail'], pad: [-6, -8] },
      { from: said('2', 'marketing'), to: remove - 0.5, on: ['two', 'titleTag'], pad: [5, 5] },
      { from: said('2', 'software'), to: remove - 0.5, on: ['two', 'software'], pad: [5, 5] },
      { from: said('2', 'the'), to: field, on: ['ten', 'total'], pad: [8, 6] },
      { from: narrowed + 0.2, to: said('2', 'before'), on: ['again', 'total'], pad: [8, 6] },
      { from: said('2', 'spending'), to: first - 0.7, on: ['again', 'credits'], pad: [3, 3] },
      { from: said('3', 'work'), to: said('3', 'For'), on: ['one', 'mayaEmail'], pad: [-6, -8] },
      { from: said('3', 'there'), to: second, on: ['one', 'elifEmail'], pad: [-6, -8] },
      { from: second + 0.8, to: historyFrom, on: ['both', 'elifEmail'], pad: [-6, -8] },
      { from: said('3', 'both') - 0.05, to: historyFrom, on: ['both', 'mayaEmail'], pad: [-6, -8] },
    ],
  });

  label(search, 'Maya Vale', { from: named + 0.4, to: said('3', 'the', 2) });
  label(search, 'Elif Demir', { from: said('3', 'the', 2) + 0.05, to: both });

  // 0:34 Two reveals, two lines.
  const later = said('4', 'When') - 0.25;
  const history = layer(historyFrom, later);
  const [mid, title] = at(s('history'), 'heading', 0, by(-38, -36)); // the picture starts at "Transaction history"
  appWindow(history, {
    states: [{ t: 0, shot: s('history') }],
    view: [{ t: 0, ...below(title, mid, by(840, 600)) }, { t: historyFrom + 0.4, ...below(title, mid, by(790, 588)), dur: 2 }],
    pointer: [
      { to: at(s('history'), 'grant', -40, 62) },
      { t: said('4', 'appear'), to: at(s('history'), 'elif', by(-140, -174), 14), travel: 0.8 },
    ],
    marks: [
      { from: said('4', 'reveals'), to: later, on: [s('history'), 'maya'], pad: [-3, -3] },
      { from: said('4', 'reveals') + 0.25, to: later, on: [s('history'), 'elif'], pad: [-3, -3] },
    ],
  });

  // 0:37 The same two people, from a teammate's seat.
  const end = 43;
  const leo = layer(later, end + 0.45);
  const address = said('4', 'address');
  appWindow(leo, {
    states: [{ t: 0, shot: 'teammate' }],
    view: [{ t: 0, at: by([902, 290], [640, 310]), w: by(1080, 540) }, { t: said('4', 'later') + 0.1, ...below(122, by(846, 1190), by(916, 480), FRAME.label), dur: 1 }],
    frame: [{ t: 0, v: FRAME.label }],
    pointer: [
      { to: by([760, 440], [700, 440]) },
      { t: said('4', 'either') + 0.1, to: at('teammate', 'mayaName', 70, 16), travel: 0.8 },
      { t: saidEnd('4', 'person') + 0.05, to: at('teammate', 'elifName', 70, 16), travel: 0.4 },
      { t: address + by(0.6, 0.25), to: at('teammate', 'elifEmail', -80, 58), travel: 0.9 },
    ],
    marks: [
      { from: address - 0.1, to: end + 0.45, on: ['teammate', 'mayaEmail'], pad: [-6, -8] },
      { from: address + 0.1, to: end + 0.45, on: ['teammate', 'elifEmail'], pad: [-6, -8] },
    ],
  });
  const who = label(leo, 'Leo, the next day', { from: later + 0.2, to: end + 0.45 });
  label(leo, 'Already revealed', { from: said('4', 'already'), to: end + 0.45, after: who, strong: true });
  endCard({ from: end, action: 'Try a people search' });
}

export default { id: 'product', duration: 45, endCard: 43, rows, shoot, direct };
