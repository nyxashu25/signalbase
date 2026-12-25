// 16. Revenue operations, 30 seconds. Words and timing: video/SCRIPTS.md.
// Finance asks about Thursday; the audit answers, and the sales list is another file.
import { PEOPLE, SEATS, SETTINGS, SETTINGS_PHONE, SETTINGS_SEATS, teamTargets } from './sales-leaders-kit.mjs';
import { EARLIER, auditFile, fileCard, financeMail } from './revops-papers.mjs';
import { desk } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 5, lead: 0.2, pauses: { 'credits?”': 0.25 }, text: '“Can you explain Thursday’s credits?” That’s the whole email from finance.' },
  { id: '2', at: 5, until: 15.3, pauses: { 'allowance.': 0.9, 'action,': 0.45, 'did': 0.35 }, text: 'Each seat has its own credit allowance. In the audit, you can see who took an action, what they did and what it cost.' },
  { id: '3', at: 15.3, until: 28, lead: 0.3, pauses: { 'finance.': 1.75, 'export.': 0.6 }, text: 'Download the audit for finance. When sales needs a prospect list, that’s a separate CSV export. DataPit doesn’t sync lists to your CRM today.' },
];

async function shoot({ createWorld, USERS, open }) {
  const world = createWorld({
    plan: 'BASIC', revealed: ['priya', 'hana', 'ruth', 'jonas', 'elif'], earlier: EARLIER,
    lists: [{ id: 'l1', name: 'Spring prospects', items: ['jonas', 'hana', 'ruth', 'priya'] }],
  });
  const names = { iris: 'Iris Moreno', leo: 'Leo Hart' };
  for (const [name, size] of [['team', SETTINGS], ['team-phone', SETTINGS_PHONE]]) {
    const app = await open('/app/settings/members', { world, user: USERS.iris, ...size });
    const targets = teamTargets(app.page, names);
    await app.page.mouse.move(2, size.height - 2);
    await app.snap(name, targets);
    world.delay = 1200;
    await targets.download.click();
    await app.page.waitForTimeout(150);
    await app.snap(`${name}-exporting`, {}, { settle: false });
    await app.settle(1400);
    await app.close();
  }
  const seats = await open('/app/settings/members', { world, user: USERS.iris, ...SETTINGS_SEATS });
  await seats.snap('team-seats', teamTargets(seats.page, names));
  await seats.close();
  // Wide enough for every column, so nothing is cut off at the table's edge.
  const list = await open('/app/lists/l1', { world, user: USERS.iris, ...PEOPLE, width: 1280 });
  const csv = list.page.getByRole('button', { name: 'Export CSV' });
  await list.snap('list', { csv, title: list.page.getByRole('heading', { level: 1 }), jonas: list.page.getByText('Jonas Keller', { exact: true }) });
  world.delay = 1200;
  await csv.click();
  await list.page.waitForTimeout(150);
  await list.snap('list-exporting', {}, { settle: false });
  await list.settle(1400);
  await list.page.mouse.move(2, 1180);
  await list.snap('list-exported');
}

function direct(kit) {
  const { PHONE, FRAME, said, saidEnd, layer, at, box, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // 0:00 The question.
  const app = 5;
  financeMail(kit, layer(0, app), { text: 'Can you explain Thursday’s credits?', zoom: said('1', 'That’s') - 0.1 });

  // 0:05 Each seat's credits, then one person's row: who, what, how much.
  const audit = said('2', 'In') - 0.35;
  const sheet = said('3', 'Download') + 0.95;
  const download = said('3', 'Download') + 0.2;
  const team = by('team', 'team-phone');
  const seats = layer(app, PHONE ? audit : sheet);
  const table = by('team', 'team-seats');
  const balances = [['iris', 0], ['leo', 0.2]].map(([rep, later]) => ({ from: said('2', 'own') - 0.1 + later, to: audit + 0.4, on: [table, `${rep}Balance`], pad: [-4, -8] }));
  const [who, did, cost, back] = [said('2', 'who') - 0.05, said('2', 'what') - 0.05, said('2', 'what', 1) - 0.05, saidEnd('2', 'cost') + 0.5];
  const row = [
    { from: who, to: did + 0.05, on: [team, 'irisWho'], pad: [-6, -7] },
    { from: did, to: cost + 0.05, on: [team, 'irisWhat'], pad: [6, 6] },
    { from: cost, to: back + 0.3, on: [team, 'irisCost'], pad: [-6, -8] },
    { from: back + 0.2, to: sheet, on: [team, 'irisSpent'], pad: [-5, -4] },
    { from: back + 0.4, to: sheet, on: [team, 'leoSpent'], pad: [-5, -4] },
  ];
  const track = [
    { t: who + 0.35, to: at(team, 'irisWho', 40, 26), travel: 0.8 },
    { t: did + 0.4, to: at(team, 'irisWhat', 20, by(24, 40)), travel: 0.7 },
    { t: cost + 0.4, to: at(team, 'irisCost', by(-2, 4), 22), travel: 0.7 },
    { t: download, to: at(team, 'download', 20, 12), click: [team, 'download'], travel: 0.9 },
  ];
  const states = [{ t: 0, shot: team }, { t: download + 0.1, shot: `${team}-exporting` }];
  appWindow(seats, {
    states: PHONE ? [{ t: 0, shot: table }] : states,
    frame: [{ t: 0, v: by(FRAME.full, SEATS.frame) }],
    view: [by({ t: 0, at: [450, 393.5], w: 738 }, SEATS.view), ...(PHONE ? [] : [{ t: audit, at: [450, 733], w: 738, dur: 1.1 }])],
    pointer: [
      { to: at(table, 'leoBalance', by(-200, -290), by(74, 64)) },
      { t: said('2', 'credit'), to: at(table, 'leoBalance', by(-92, -196), by(60, 58)), travel: 0.9 },
      // It moves down the page with the camera, so it never leaves the window.
      ...(PHONE ? [] : [{ t: audit + 1.1, to: at(team, 'download', -240, 4), travel: 1.1 }, ...track]),
    ],
    marks: PHONE ? balances : [...balances, ...row],
  });
  if (PHONE) {
    const mine = label(seats, 'Iris: 856 credits', { from: said('2', 'own') - 0.1, to: audit, y: SEATS.labels });
    label(seats, 'Leo: 894 credits', { from: said('2', 'own') + 0.1, to: audit, after: mine, y: SEATS.labels });
    appWindow(layer(audit, sheet), {
      states, frame: [{ t: 0, v: [36, 220, 1008, 640] }],
      view: [{ t: 0, at: [at(team, 'irisSpent')[0], box(team, 'irisSpent').y + 45], w: 520 }],
      pointer: [{ to: at(team, 'leoSpent', -110, 62) }, ...track],
      marks: row,
    });
  }

  // 0:17 The file has a line for every charge, so it can answer for one day.
  const list = said('3', 'When') - 0.25;
  const file = layer(sheet, list);
  auditFile(kit, file, { from: sheet, day: '2027-01-07', mark: said('3', 'finance') + 0.35, frame: by(FRAME.label, [36, 134, 1008, 800]) });
  const forFinance = label(file, 'For finance', { from: sheet + 0.2, to: list });
  label(file, 'Thursday’s credits', { from: said('3', 'finance') + 0.35, to: list, after: forFinance, strong: true });

  // 0:20 The prospect list is a file of its own.
  const both = said('3', 'DataPit') - 0.3;
  const sales = layer(list, both);
  const csv = said('3', 'CSV') + 0.1;
  appWindow(sales, {
    states: [{ t: 0, shot: 'list' }, { t: csv + 0.1, shot: 'list-exporting' }, { t: csv + 0.95, shot: 'list-exported' }],
    view: [{ t: 0, at: by([660, 280], [360, 270]), w: by(1200, 560) }, { t: list + 0.9, at: by([868, 175], [1008, 205]), w: by(820, 512), dur: 1 }],
    frame: [{ t: 0, v: FRAME.label }],
    pointer: [{ to: [600, 122] }, { t: list + 1.9, to: by([720, 122], [850, 130]), travel: 1 }, { t: csv, to: at('list', 'csv', 10, 10), click: ['list', 'csv'], travel: 1 }],
  });
  label(sales, 'For sales', { from: list + 0.3, to: both });

  // 0:24 Two files, and no CRM sync.
  const card = 28;
  const end = layer(both, card + 0.45);
  const top = desk(kit, end, {});
  const w = by(800, 880);
  fileCard(kit, top.set, { x: by(70, 64), y: by(330, 280), w, name: 'team-credit-audit.csv', whose: 'For finance', at: both - 1 });
  fileCard(kit, top.set, { x: by(930, 64), y: by(330, 590), w, name: 'spring-prospects.csv', whose: 'For sales', at: both + 0.15 });
  label(end, 'No CRM sync today', { from: said('3', 'doesn’t') + 0.1, to: card + 1, strong: true, x: by(130, 100), y: by(250, 190) });
  endCard({ from: card, action: 'Explore the team audit' });
}

export default { id: 'revops', duration: 30, endCard: 28, rows, shoot, direct };
