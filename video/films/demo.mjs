import { desk, sticky } from './props.mjs';
import { browserWindow } from './chrome-extension-browser.mjs';

// 1b. Home product demo, 72 seconds. Words and timing: video/SCRIPTS.md.
// The order of the earlier film: guesses, logo, search, reveal, list, company, extension, credits.
const rows = [
  { id: '1', at: 0, until: 11, lead: 0.4, pauses: { 'company.': 1.4 }, text: 'Let’s say you need a marketing lead at a software company. Here’s how to go from that brief to a list you can use.' },
  { id: '2', at: 11, until: 20, pauses: { 'title.': 0.7, 'company,': 0.3, 'location': 0.3 }, text: 'Start with the job title. Add a company, location or level of seniority. Keep narrowing the list for free.' },
  { id: '3', at: 20, until: 31, pauses: { 'want.': 0.4, 'credits.': 0.9 }, text: 'There’s the person we want. Click Access email to reveal their work address for two credits. Your whole workspace can use that reveal.' },
  { id: '4', at: 31, until: 42, pauses: { 'list.': 1.7 }, text: 'Tick the people you want to keep and save them to a list. Download that list as a CSV for twenty credits.' },
  { id: '5', at: 42, until: 50, pauses: { 'first?': 0.4 }, text: 'Need a little context first? Open the company to see its details and the people who work there.' },
  { id: '6', at: 50, until: 61, pauses: { 'Gmail?': 0.35, 'tab.': 0.6 }, text: 'Already on LinkedIn or in Gmail? The Chrome extension brings DataPit into that tab. It also works in Google Calendar, HubSpot and Salesforce.' },
  { id: '7', at: 61, until: 70, pauses: { 'charge.': 0.8 }, text: 'Open credit history and you can follow the trail, charge by charge. Start free with eight hundred credits a month.' },
];

const SCROLL = 9; // pictures in one turn of the wheel

async function shoot({ open: openPage, createWorld, USERS }) {
  // A busy computer can need more than half a minute for a page.
  const open = (at, o = {}) => openPage(at, { ...o, prepare: async (p) => { p.setDefaultNavigationTimeout(180000); await o.prepare?.(p); } });
  const { WHERE, event, extensionTab, profile, record, thread } = await import('./chrome-extension-pages.mjs');
  const world = createWorld({ lists: [{ id: 'l1', name: 'Spring launch' }, { id: 'l2', name: 'Partner outreach' }] });
  const user = USERS.iris;

  // Search: title, then industry, location and seniority in the real filter rail.
  const app = await open('/app/people', { world, user });
  const { page } = app;
  const expand = (name) => page.getByRole('button', { name: `Expand ${name} filter` }).click();
  const group = (name) => page.getByRole('button', { name: `Collapse ${name} filter` });
  const option = (name) => page.locator('label', { hasText: name }).first();
  for (const name of ['Company industry', 'Company location', 'Seniority', 'Job title']) await expand(name);
  const title = page.getByPlaceholder('e.g. Finance manager');
  await page.mouse.move(700, 790);
  await app.snap('start', { title }); // the field before it is pressed
  await app.type(title, 'marketing', 'title', { title });
  await title.press('Enter');
  await page.mouse.move(700, 790);
  await app.snap('titled', { group: group('Job title') });
  const rail = page.locator('.overflow-y-auto').filter({ has: group('Job title') }).last();
  const wheel = async (name, to) => {
    const from = await rail.evaluate((el) => el.scrollTop);
    const end = await rail.evaluate((el, y) => { el.scrollTop = y; return el.scrollTop; }, to);
    for (let i = 1; i <= SCROLL; i++) {
      const k = i / SCROLL;
      await rail.evaluate((el, y) => { el.scrollTop = y; }, from + (end - from) * k * k * (3 - 2 * k));
      await app.snap(`${name}-${i}`);
    }
  };
  await wheel('down', 9999);
  await app.snap('filters', { software: option('Software').locator('input'), london: option('London, UK').locator('input') });
  await option('Software').click();
  await page.mouse.move(700, 790);
  await app.snap('software', { london: option('London, UK').locator('input') });
  await option('London, UK').click();
  await page.mouse.move(700, 790);
  await app.snap('london', {});
  await wheel('up', 0);
  await app.snap('top', { manager: option('Manager').locator('input') });
  await option('Manager').click();
  await page.mouse.move(700, 790);
  const row = (name) => page.getByRole('row', { name });
  const maya = row(/Maya Vale/);
  const on = { row: maya, email: maya.locator('td').nth(4), name: maya.locator('td').nth(1), last: row(/Ines Duarte/) };
  const access = maya.getByRole('button', { name: /Access email/ });
  await app.snap('narrowed', { ...on, reveal: access, count: page.getByText('3 people', { exact: true }), total: page.getByText('3 total') });
  world.delay = 5000;
  await access.click();
  await page.waitForTimeout(150);
  await app.snap('revealing', {}, { settle: false });
  await app.settle(5300);
  await app.snap('revealed', on);
  await app.close();

  // Save: a lower window, so the rows and the bar that acts on them sit together.
  const low = await open('/app/people', { world, user, height: 600 });
  const tick = (name) => low.page.getByLabel(`Select ${name}`);
  for (const [name, value] of [['Job title', 'marketing'], ['Company', 'loomvale']]) {
    await low.page.getByRole('button', { name: `Expand ${name} filter` }).click();
    const field = low.page.getByPlaceholder(name === 'Company' ? 'e.g. Acme' : 'e.g. Finance manager');
    await field.fill(value);
    await field.press('Enter');
  }
  await low.page.getByRole('button', { name: 'Expand Seniority filter' }).click();
  await low.page.locator('label', { hasText: 'Manager' }).first().click();
  await low.page.mouse.move(900, 470);
  const boxes = { maya: tick('Maya Vale'), theo: tick('Theo Brandt') };
  await low.snap('tick-0', boxes);
  await boxes.maya.check();
  await low.page.mouse.move(900, 470);
  await low.snap('tick-1', boxes);
  await boxes.theo.check();
  await low.page.mouse.move(900, 470);
  const add = low.page.getByRole('button', { name: 'Add to list' });
  await low.snap('tick-2', { add, bar: low.page.getByRole('toolbar', { name: 'Bulk actions' }) });
  await add.click();
  const spring = low.page.getByRole('button', { name: 'Spring launch' });
  await low.snap('lists', { spring });
  await spring.click();
  await low.page.mouse.move(900, 470);
  await low.snap('added', { toast: low.page.getByText('Added 2 to') });

  await low.goto('/app/lists/l1');
  const csv = low.page.getByRole('button', { name: 'Export CSV' });
  await low.snap('list', { csv, title: low.page.getByRole('heading', { level: 1 }), maya: low.page.getByRole('row', { name: /Maya Vale/ }) });
  world.delay = 5000;
  await csv.click();
  await low.page.waitForTimeout(150);
  await low.snap('exporting', {}, { settle: false });
  await low.settle(5300);
  await low.snap('exported', { balance: low.page.getByText('credits', { exact: true }).first().locator('..') });

  await low.goto('/app/companies');
  await low.page.mouse.move(300, 560); // clear of the table, so no row is shaded
  const loomvale = low.page.getByRole('link', { name: 'Loomvale' });
  await low.snap('companies', { loomvale: loomvale.getByText('Loomvale', { exact: true }), name: low.page.getByRole('row', { name: /Loomvale/ }).locator('td').nth(1) });
  await low.close();
  const co = await open('/app/companies/loomvale', { world, user, height: 860 });
  await co.snap('company', { title: co.page.getByRole('heading', { level: 1 }), details: co.page.getByText('51–200 employees'), domain: co.page.getByRole('link', { name: 'loomvale.example' }), people: co.page.getByRole('heading', { name: /Contacts/ }), first: co.page.getByRole('row', { name: /Maya Vale/ }), last: co.page.getByRole('row', { name: /Sam Whitlock/ }), table: co.page.locator('table') });
  await co.close();
  // Billing in a narrow window: the whole table fits the picture, dates included.
  for (const [name, width] of [['history', 840], ['history-p', 600]]) {
    const bill = await open('/app/billing', { world, user, width, height: 2900 });
    const charge = (label) => bill.page.getByRole('row', { name: label });
    await bill.snap(name, {
      heading: bill.page.getByRole('heading', { name: 'Transaction history' }), company: charge(/Company view/),
      export: charge(/CSV export/), reveal: charge(/Maya Vale/), grant: charge(/Monthly grant/),
    });
    await bill.close();
  }

  // The extension, in the same workspace: Maya's address is already open there.
  for (const narrow of [false, true]) {
    const s = (n) => (narrow ? `${n}-p` : n);
    const visit = async (name, url, html, opens = true) => {
      const tab = await extensionTab(open, { url, html, world, user, narrow });
      await tab.inject();
      await tab.settle(500);
      if (opens) {
        await tab.snap(s(`${name}-closed`), { launcher: tab.launcher });
        await tab.launcher.click();
        await tab.page.mouse.move(5, 5);
        await tab.settle(400);
      }
      await tab.snap(s(name), { card: tab.card, launcher: tab.launcher, value: tab.value, pill: tab.pill });
      await tab.close();
    };
    await visit('linkedin', WHERE.profile, profile(narrow), false);
    await visit('gmail', WHERE.thread, thread(narrow));
    await visit('calendar', WHERE.event, event(narrow));
    await visit('hubspot', WHERE.record, record(narrow, false));
    await visit('salesforce', WHERE.recordB, record(narrow, true));
  }
}
function direct(kit) {
  const { PHONE, W, H, FRAME, clamp, prog, track, said, saidEnd, el, move, everyFrame, layer, at, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  // A camera whose picture starts at `top`, whatever the window's shape: nothing is cut in half there.
  const below = (top, x, w, frame = FRAME.full) => ({ at: [x, top + (w * frame[3]) / frame[2] / 2], w });
  const typed = (name, n, start, end) => Array.from({ length: n + 1 }, (_, i) => ({ t: start + ((end - start) * i) / n, shot: `${name}-${i}` }));
  const wheel = (name, start, dur = 0.36) => Array.from({ length: SCROLL }, (_, i) => ({ t: start + (dur * i) / SCROLL, shot: `${name}-${i + 1}` }));

  // 0:00 The brief, and an address nobody knows.
  const logoFrom = saidEnd('1', 'company') + 0.62;
  const guessing = layer(0, logoFrom);
  const top = desk(kit, guessing, { camera: track([{ t: 0, v: [FRAME.full[2] / 2, FRAME.full[3] / 2, 1.06] }, { t: 0.1, v: [FRAME.full[2] / 2, FRAME.full[3] / 2, 1], dur: 2.6 }]) });
  const line = by(92, 86);
  const wrong = ['marketing@loomvale.example', 'mvale@loomvale.example', 'maya.v@loomvale.example', 'maya@loom-vale.example'];
  const triedAt = [0.95, 1.75, 2.5, 3.2];
  const card = el(`<div class="abs" style="left:${by(96, 34)}px;top:${by(84, 330)}px;width:${by(1130, 940)}px;height:${by(708, 656)}px;background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden">
    <div style="height:84px;display:flex;align-items:center;padding:0 40px;background:var(--surface);border-bottom:2px solid var(--border);font:600 32px/1 var(--sans);color:var(--muted)">New message</div>
    <div style="height:132px;display:flex;align-items:center;gap:26px;padding:0 40px;border-bottom:2px solid var(--border);font:500 42px/1 var(--sans)"><span style="color:var(--muted)">To</span><span data-k="to" style="font-weight:600"></span><i data-k="caret" style="width:5px;height:60px;margin-left:-18px;border-radius:3px;background:var(--primary)"></i></div>
    <div data-k="log" style="position:relative;padding:0 40px"></div></div>`, top.set);
  sticky(kit, top.set, { x: by(1254, 500), y: by(120, 34), w: by(486, 470), h: by(310, 262), r: by(3, 2), size: 40, lines: ['Find this week:', 'Marketing lead', 'Software company'] });
  const k = (name) => card.querySelector(`[data-k="${name}"]`);
  const lines = wrong.map((w) => el(`<div class="abs" style="left:40px;right:40px;height:${line}px;display:flex;align-items:center;justify-content:space-between;font:500 ${by(38, 37)}px/1 var(--sans)"><s style="color:var(--muted);text-decoration-color:var(--danger);text-decoration-thickness:4px">${w}</s><b style="color:var(--danger);font-weight:600;font-size:32px">Bounced</b></div>`, k('log')));
  everyFrame((t) => {
    if (t >= logoFrom) return;
    const n = triedAt.filter((x) => t >= x).length;
    const since = n ? t - triedAt[n - 1] : t + 1;
    const next = wrong[n] ?? '';
    k('to').textContent = next.slice(0, Math.ceil(next.length * Math.min(1, n ? (since - 0.1) / 0.3 : 1)));
    k('caret').style.opacity = t % 1 < 0.56 ? 1 : 0;
    lines.forEach((node, i) => {
      const age = n - 1 - i;
      const p = i < n ? prog(t, triedAt[i], 0.28) : 0;
      const push = age > 0 ? age - 1 + prog(t, triedAt[n - 1], 0.28) : 0;
      move(node, { y: 22 + line * push - 30 * (1 - p), o: p });
    });
  });

  // 0:04 The logo, for a breath.
  const appFrom = said('1', 'how') - 0.1;
  const brand = layer(logoFrom, appFrom + 0.45, { fadeOut: 0.45 });
  brand.style.zIndex = 2;
  brand.style.background = 'var(--bg)';
  const logoW = by(980, 780);
  const logo = el(`<img class="abs" alt="" src="/frontend/public/logos/datapit-logo-light.svg" style="width:${logoW}px">`, brand);
  everyFrame((t) => {
    if (t < logoFrom || t > appFrom + 0.5) return;
    const p = prog(t, logoFrom, 0.5);
    move(logo, { x: (W - logoW) / 2, y: (H - logo.offsetHeight) / 2 - by(60, 90) + 20 * (1 - p), s: 0.96 + 0.04 * p, o: p });
  });

  // 0:06 Search: a title, then three filters, one click each.
  const typing = said('2', 'job') - 0.05;
  const found = saidEnd('2', 'title') + 0.12;
  const down = found + 0.5;
  const software = said('2', 'company') + 0.2;
  const london = said('2', 'location') + 0.2;
  const up = london + 0.4;
  const manager = said('2', 'seniority') + 0.2;
  const access = saidEnd('3', 'email') + 0.1;
  const save = said('4', 'Tick') - 0.3;
  const search = layer(appFrom, save);
  const onRail = by({ at: [510, 400], w: 860 }, { at: [318, 440], w: 490 });
  const labels = said('3', 'work') - 0.2;
  appWindow(search, {
    states: [
      { t: 0, shot: 'start' }, ...typed('title', 9, typing - 0.08, found - 0.22), { t: found, shot: 'titled' }, ...wheel('down', down), { t: down + 0.4, shot: 'filters' },
      { t: software + 0.14, shot: 'software' }, { t: london + 0.14, shot: 'london' }, ...wheel('up', up), { t: up + 0.4, shot: 'top' },
      { t: manager + 0.14, shot: 'narrowed' }, { t: access + 0.1, shot: 'revealing' }, { t: access + 0.6, shot: 'revealed' },
    ],
    view: [
      { t: 0, at: by([728, 400], [414, 400]), w: by(1456, 800) },
      { t: said('1', 'list') + 0.1, ...onRail, dur: 1.5 },
      { t: manager + 0.35, at: by([530, 285], [325, 330]), w: by(900, 490), dur: 0.9 },
      { t: said('3', 'the') - 0.5, at: by([905, 320], [631, 330]), w: by(1080, 500), dur: 1 },
      { t: said('3', 'Click') - 0.3, ...below(by(177, 122), by(1120, 1180), by(660, 520)), dur: 1 },
      { t: labels - 0.3, ...below(by(177, 122), by(1120, 1180), by(660, 520), FRAME.label), dur: 0.6 },
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: labels - 0.3, v: FRAME.label, dur: 0.6 }],
    pointer: [
      { to: by([596, 568], [640, 768]) }, ...by([], [{ t: said('1', 'list') + 1.5, to: [470, 655], travel: 1.3 }]), // on the phone it goes along with the camera
      { t: typing - 0.12, to: at('title-0', 'title', 14, 8), click: ['title-0', 'title'], travel: 0.9 },
      { t: software, to: at('filters', 'software', 3, 4), click: ['filters', 'software'], travel: 0.6 },
      { t: london, to: at('software', 'london', 3, 4), click: ['software', 'london'], travel: 0.5 },
      { t: manager, to: at('top', 'manager', 3, 4), click: ['top', 'manager'], travel: 0.6 },
      { t: said('3', 'person') + 0.1, to: at('narrowed', 'name', 66, 16), travel: 0.8 },
      { t: access, to: at('narrowed', 'reveal', 6, 6), click: ['narrowed', 'reveal'], travel: 1.3 },
      { t: access + 1.6, to: at('narrowed', 'reveal', -10, 14), travel: 0.7 },
    ],
    marks: [
      { from: manager + 0.7, to: said('3', 'There’s') - 0.1, on: ['narrowed', 'count'], pad: [8, 5] },
      { from: said('3', 'person') - 0.1, to: said('3', 'Click') - 0.1, on: ['narrowed', by('row', 'name')], pad: by([-3, -3], [-4, -6]) },
      { from: said('3', 'work'), to: save, on: ['revealed', 'email'], pad: [-6, -8] },
    ],
  });
  const cost = label(search, '2 credits', { from: said('3', 'two') - 0.05, to: save, strong: true });
  label(search, by('Once for the whole workspace', 'Once per workspace'), { from: said('3', 'whole'), to: save, after: cost });

  // 0:31 Two people into a list.
  const ticks = [said('4', 'people') + 0.12, said('4', 'keep') + 0.03];
  const addTo = said('4', 'save') + 0.2;
  const pick = said('4', 'list') + 0.3;
  const listFrom = said('4', 'Download') - 0.2;
  const keep = layer(save, listFrom);
  appWindow(keep, {
    states: [
      { t: 0, shot: 'tick-0' }, { t: ticks[0] + 0.08, shot: 'tick-1' }, { t: ticks[1] + 0.08, shot: 'tick-2' },
      { t: addTo + 0.1, shot: 'lists' }, { t: pick + 0.32, shot: 'added' },
    ],
    // The message appears at the top right: the camera is on its way there as soon as the press is seen.
    view: [{ t: 0, at: by([706, 390], [650, 300]), w: by(866, 587) }, { t: pick + 0.3, ...by({ at: [1180, 130], w: 720 }, below(0, 1157, 556)), dur: 0.65 }],
    pointer: [
      { to: [600, 470] },
      { t: ticks[0], to: at('tick-0', 'maya', 3, 4), click: ['tick-0', 'maya'], field: false, travel: 0.4 },
      { t: ticks[1], to: at('tick-1', 'theo', 3, 4), click: ['tick-1', 'theo'], travel: 0.4 },
      { t: addTo, to: at('tick-2', 'add', 6, 6), click: ['tick-2', 'add'], travel: 0.36 },
      { t: pick, to: at('lists', 'spring', -30, 6), click: ['lists', 'spring'], travel: 0.36 },
      { t: pick + 1.02, to: by([1000, 150], [1040, 165]), travel: 0.65 },
    ],
  });

  // 0:35 The list, as a file.
  const companiesFrom = said('5', 'Need') - 0.7;
  const file = layer(listFrom, companiesFrom);
  const export_ = said('4', 'CSV') + 0.2;
  appWindow(file, {
    states: [{ t: 0, shot: 'list' }, { t: export_ + 0.1, shot: 'exporting' }, { t: export_ + 1.1, shot: 'exported' }],
    view: [
      { t: 0, at: by([581, 252], [330, 300]), w: by(1030, 560) },
      // The credit balance stays in the picture, from the press to the new number.
      { t: listFrom + 0.55, at: by([1080, 150], [1200, 220]), w: by(740, 480), dur: 0.8 },
      { t: saidEnd('4', 'credits') + 0.9, at: by([890, 200], [1160, 220]), w: by(1090, 560), dur: 1.2 },
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: said('4', 'twenty') - 0.55, v: FRAME.label, dur: 0.6 }],
    pointer: [
      { to: by([900, 400], [480, 400]) }, ...by([], [{ t: listFrom + 1.35, to: [1090, 340], travel: 0.8 }]), // on the phone it goes along with the camera
      { t: export_, to: at('list', 'csv', 4, 6), click: ['list', 'csv'], travel: by(0.7, 0.45) },
      { t: export_ + 2.2, to: [1120, 330], travel: 0.8 },
    ],
    marks: [{ from: export_ + 1.25, to: companiesFrom, on: ['exported', 'balance'], pad: [3, 3] }],
  });
  label(file, 'CSV export: 20 credits', { from: said('4', 'twenty') - 0.1, to: companiesFrom, strong: true });

  // 0:42 The company behind the name.
  const openIt = said('5', 'company');
  const opened = openIt + 0.44;
  const extensionFrom = said('6', 'Already') - 0.3;
  const firm = layer(companiesFrom, opened);
  const table_ = below(177, by(790, 611), by(860, 480)); // from the table's header line down
  appWindow(firm, {
    states: [{ t: 0, shot: 'companies' }],
    view: [{ t: 0, at: by([690, 300], [365, 300]), w: by(1230, 580) }, { t: said('5', 'context') - 0.2, ...table_, dur: 1.4 }],
    pointer: [{ to: by([630, 409], [606, 424]) }, { t: openIt, to: at('companies', 'loomvale', 6, 8), click: ['companies', 'loomvale'], field: true, travel: 0.9 }],
    marks: [{ from: said('5', 'context') + 0.3, to: openIt - 0.3, on: ['companies', 'name'], pad: [-4, -6] }],
  });
  const profileOf = layer(opened, extensionFrom);
  // The header line is out of the picture in the wide cut and whole in the phone's.
  const page = (frame) => below(by(62, 0), by(530, 362), by(900, 592), frame);
  // The same place on the screen, before and after the cut: that is where the pointer still is.
  const corner = ({ at: [x, y], w }, pw, ph) => [clamp(x - w / 2, 0, pw - w), clamp(y - (w * FRAME.full[3]) / FRAME.full[2] / 2, 0, ph - (w * FRAME.full[3]) / FRAME.full[2])];
  const pressed = at('companies', 'loomvale', 6, 8);
  const [x0, y0] = corner(table_, 1456, 600);
  const [x1, y1] = corner(page(FRAME.full), 1456, 860);
  const zoom = page(FRAME.full).w / table_.w;
  const people = said('5', 'people');
  appWindow(profileOf, {
    states: [{ t: 0, shot: 'company' }],
    view: [
      { t: 0, ...page(FRAME.full) }, { t: opened, ...page(FRAME.label), dur: 0.5 },
      { t: people - 0.5, at: by([540, 527], [330, 560]), w: by(960, 540), dur: 1.1 },
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: opened, v: FRAME.label, dur: 0.5 }],
    pointer: [
      { to: [x1 + (pressed[0] - x0) * zoom, y1 + (pressed[1] - y0) * zoom] },
      { t: said('5', 'details') + 0.35, to: at('company', 'details', by(110, -330), by(8, 44)), travel: 0.7 },
      { t: people + 0.6, to: at('company', 'first', by(-180, -420), 16), travel: 0.7 },
      { t: extensionFrom - 0.5, to: at('company', 'last', by(-180, -420), -41), travel: 1.4 },
    ],
  });
  label(profileOf, 'Company view: 20 credits', { from: opened + 0.35, to: extensionFrom, strong: true });

  // 0:50 The same card, wherever the tab is.
  const s = (name) => (PHONE ? `${name}-p` : name);
  const historyFrom = said('7', 'Open') - 0.3;
  const gmail = said('6', 'Gmail') - 0.15;
  const bring = said('6', 'brings') + 0.1;
  const google = said('6', 'Google') - 0.1;
  const hubspot = said('6', 'HubSpot') - 0.1;
  const salesforce = said('6', 'Salesforce') - 0.1;
  const tabs = layer(extensionFrom, historyFrom);
  const whole = by({ at: [520, 230], w: 1040 }, { at: [280, 260], w: 560 });
  browserWindow(kit, tabs, {
    tabs: [
      { t: 0, tab: 'LinkedIn', url: 'linkedin.com' }, { t: gmail, tab: 'Gmail', url: 'mail.google.com' }, { t: google, tab: 'Google Calendar', url: 'calendar.google.com' },
      { t: hubspot, tab: 'HubSpot', url: 'app.hubspot.com' }, { t: salesforce, tab: 'Salesforce', url: 'lightning.force.com' },
    ],
    states: [
      { t: 0, shot: s('linkedin') }, { t: gmail, shot: s('gmail-closed') }, { t: bring + 0.1, shot: s('gmail') },
      { t: google, shot: s('calendar') }, { t: hubspot, shot: s('hubspot') }, { t: salesforce, shot: s('salesforce') },
    ],
    view: [
      { t: 0, ...whole }, { t: extensionFrom + 0.2, at: by([660, 240], whole.at), w: by(760, 560), dur: 1 },
      { t: gmail - 0.05, ...whole, dur: 0.5 }, { t: bring + 0.45, at: by([600, 205], [368.5, 262]), w: by(880, 383), dur: 1 },
      { t: google - 0.4, ...whole, dur: 0.8 },
    ],
    pointer: [
      { to: by([480, 250], [120, 470]) },
      { t: bring, to: at(s('gmail-closed'), 'launcher', 2, 6), click: [s('gmail-closed'), 'launcher'], travel: 1 },
      { t: bring + 1.4, to: by([520, 330], [500, 325]), travel: 0.9 },
    ],
  });

  // 1:01 Every charge from this film, on its own line.
  const end = 69.6;
  const history = layer(historyFrom, end + 0.45);
  const row = (name, dx, dy) => at(s('history'), name, dx, dy);
  const trail = [['reveal', said('7', 'trail')], ['export', said('7', 'charge')], ['company', said('7', 'charge', 1)]];
  const grant = said('7', 'eight') - 0.1;
  const [mid, title] = at(s('history'), 'heading', 0, by(-38, -36)); // the picture starts at "Transaction history"
  appWindow(history, {
    states: [{ t: 0, shot: s('history') }],
    view: [{ t: 0, ...below(title, mid, by(840, 600)) }, { t: historyFrom + 0.4, ...below(title, mid, by(790, 588)), dur: 2 }],
    pointer: [
      { to: row('grant', -40, 62) },
      ...trail.map(([name, t]) => ({ t: t + 0.12, to: row(name, by(-140, -174), 14), travel: name === 'reveal' ? 0.7 : 0.4 })),
      { t: grant + 0.2, to: row('grant', by(-140, -174), 14), travel: 0.7 },
    ],
    marks: [
      ...trail.map(([name, t]) => ({ from: t, to: said('7', 'Start'), on: [s('history'), name], pad: [-3, -3] })),
      { from: grant, to: end + 0.45, on: [s('history'), 'grant'], pad: [-3, -3] },
    ],
  });
  endCard({ from: end, action: 'Start free' });
}

export default { id: 'demo', duration: 72, endCard: 69.6, rows, shoot, direct };
