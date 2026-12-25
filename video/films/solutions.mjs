// 4. Solutions, 30 seconds. Words and timing: video/SCRIPTS.md.
// Five jobs in one workspace, then the page's own role list.
import { NEAR, PEOPLE, SETTINGS, SETTINGS_PHONE, people, reveal, rowViews, strips, teamTargets } from './sales-leaders-kit.mjs';
import { financeMail } from './revops-papers.mjs';
import { desk, sheet, sticky } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 8, lead: 0.4, pauses: { 'customer.': 1.0 }, text: 'The founder wants a first customer. The rep already has an account and needs a name.' },
  { id: '2', at: 8, until: 16, pauses: { 'list.': 0.9 }, text: 'The marketer wants a campaign list. The sales lead wants two reps to share the contacts they’ve found.' },
  { id: '3', at: 16, until: 23, pauses: { 'finance.': 0.8 }, text: 'And revenue operations just got a question from finance. What did that list cost?' },
  { id: '4', at: 23, until: 28, text: 'Pick your role to see how that job works in DataPit.' },
];

async function shoot(studio) {
  const { createWorld, USERS, open } = studio;
  const workspace = () => createWorld({
    plan: 'BASIC', revealed: ['priya', 'ruth', 'elif'],
    earlier: {
      iris: [['CSV_EXPORT', -20, null, '2027-01-11T09:20:00Z'], ['EMAIL_REVEAL', -2, 'priya', '2027-01-08T11:06:00Z'], ['EMAIL_REVEAL', -2, 'ruth', '2027-01-08T10:52:00Z']],
      leo: [['EMAIL_REVEAL', -2, 'elif', '2027-01-07T14:10:00Z']],
    },
    lists: [{ id: 'l1', name: 'Partner outreach', items: ['jonas'] }, { id: 'l2', name: 'Spring campaign', items: ['priya', 'ruth', 'elif', 'theo', 'ines'] }],
  });
  const world = workspace();
  // The rep: an account typed into the company filter, and the names behind it.
  const rep = await open('/app/people', {
    world, user: USERS.leo, ...PEOPLE, prepare: (page) => page.addInitScript(() => localStorage.setItem('dp-people-columns', '["name","title"]')),
  });
  await rep.page.getByRole('button', { name: 'Expand Company filter' }).click();
  const company = rep.page.getByPlaceholder('e.g. Acme');
  await rep.type(company, 'loomvale', 'rep', { company });
  await company.press('Enter');
  await rep.settle(500);
  await rep.page.mouse.move(700, 1150);
  const name = (n) => rep.page.getByText(n, { exact: true });
  await rep.snap('rep', { first: name('Maya Vale'), tag: name('loomvale').locator('..') });
  await rep.close();

  // The marketer: the campaign list.
  const lists = await open('/app/lists', { world, user: USERS.iris, ...PEOPLE });
  const spring = lists.page.getByText('Spring campaign', { exact: true });
  await lists.snap('lists', { spring, icon: spring.locator('svg').first().locator('..') });
  await spring.click();
  await lists.settle(500);
  await lists.page.mouse.move(700, 1150);
  await lists.snap('list', { title: lists.page.getByRole('heading', { level: 1 }), first: lists.page.getByText('Priya Nair', { exact: true }) });
  await lists.close();

  // The sales lead: two seats, one contact. The phone cut ("p-") has columns that keep the address next to its button.
  for (const [k, shared, columns] of [['p-', workspace(), NEAR], ['', world, undefined]]) {
    const iris = await people(studio, { world: shared, user: USERS.iris, columns });
    await iris.search.fill('maya');
    const maya = iris.rowOf('Maya Vale');
    await iris.snap(`${k}iris`, maya);
    await reveal(iris, shared, maya, `${k}iris`);
    await iris.close();
    const leo = await people(studio, { world: shared, user: USERS.leo, columns });
    await leo.search.fill('maya');
    const { reveal: _none, ...same } = leo.rowOf('Maya Vale');
    await leo.page.getByRole('heading', { level: 1 }).click();
    await leo.away();
    await leo.snap(`${k}leo`, same);
    await leo.close();
  }

  // Revenue operations: the audit.
  for (const [shot, size] of [['team', SETTINGS], ['team-phone', SETTINGS_PHONE]]) {
    const team = await open('/app/settings/members', { world, user: USERS.iris, ...size });
    await team.snap(shot, { ...teamTargets(team.page, { iris: 'Iris Moreno', leo: 'Leo Hart' }), export: team.page.getByText('CSV exports: 20') });
    await team.close();
  }
  // The page's own list of roles.
  for (const [shot, size] of [['roles', { width: 1100, height: 760 }], ['roles-phone', { width: 540, height: 1000 }]]) {
    const page = await open('/solutions', { user: null, ...size });
    const nav = page.page.locator('nav[aria-labelledby="role-index-title"]');
    await page.snap(shot, { nav, revops: nav.getByText('Revenue operations'), who: nav.getByText(/Who it/) });
    await page.close();
  }
}

function direct(kit) {
  const { PHONE, H, FRAME, said, layer, at, box, everyFrame, prog, track, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const s = (name) => (PHONE ? `p-${name}` : name);
  const S = strips(PHONE);
  const frame = [{ t: 0, v: FRAME.label }];
  const role = (parent, text, from, to) => label(parent, text, { from: from - (from ? 0 : 1), to, strong: true });

  // 0:00 The founder's note. Its line sits where the rep's company box will be.
  const rep = said('1', 'The', 1) - 0.25;
  const founder = layer(0, rep);
  const table = desk(kit, founder, { frame: FRAME.label, camera: (t) => camera(t) });
  const [cx, cy] = table.whole;
  const camera = track([{ t: 0, v: [cx, cy, 1] }, { t: 0.2, v: [cx, cy, 1.08], dur: rep - 0.2 }]);
  const done = `<div style="font:700 ${by(60, 54)}px/1.2 var(--hand)">This month</div>${['Logo', 'Website', 'Price list'].map((x) => `<div style="margin-top:${by(34, 22)}px;font:400 ${by(54, 48)}px/1.3 var(--hand)"><span style="color:var(--success)">✓</span> ${x}</div>`).join('')}`;
  sheet(kit, table.set, { html: done, ...by({ x: 990, y: 96, w: 560, h: 600, pad: 78 }, { x: 330, y: 60, w: 600, h: 470, pad: 48 }) });
  const note = sticky(kit, table.set, by({ x: 240, y: 214, w: 780, h: 360, r: -2, size: 84, lines: ['First customer<i>?</i>'] }, { x: 70, y: 470, w: 760, h: 330, r: -2, size: 82, lines: ['First customer<i>?</i>'] }));
  note.style.whiteSpace = 'nowrap';
  note.style.display = 'flex';
  note.style.alignItems = 'center';
  note.style.justifyContent = 'center';
  const ask = note.querySelector('i');
  ask.style.cssText = 'font-style:normal;color:var(--primary);display:inline-block';
  everyFrame((t) => { const p = prog(t, said('1', 'customer') + 0.1, 0.3); ask.style.opacity = p; ask.style.transform = `scale(${1.5 - 0.5 * p})`; });
  role(founder, 'Founder', 0, rep);

  // 0:03 The rep types the account and gets names. The account stays in the picture beside them.
  const marketer = said('2', 'The') - 0.2;
  const work = layer(rep, marketer);
  const typing = said('1', 'already') + 0.06;
  const found = said('1', 'account') + 0.33;
  const names = said('1', 'needs') + 0.2;
  appWindow(work, {
    states: [...Array.from({ length: 9 }, (_, i) => ({ t: i ? typing + i * 0.08 : 0, shot: `rep-${i}` })), { t: found, shot: 'rep' }],
    frame,
    view: [{ t: 0, at: by([320, 556], [248, 482]), w: by(640, 470) }, { t: names, at: by([482, 411], [326, 440]), w: by(820, 500), dur: 0.9 }],
    pointer: [
      { to: at('rep-0', 'company', 150, 70) },
      { t: typing, to: at('rep-0', 'company', 60, 8), click: ['rep-0', 'company'], field: true, travel: 0.4 },
      { t: names + 0.95, to: at('rep', 'first', by(62, 46), 14), travel: 0.9 },
    ],
    marks: [{ from: found + 0.1, to: names + 0.8, on: ['rep', 'tag'], pad: [4, 4] }],
  });
  role(work, 'Rep', rep, marketer);

  // 0:08 The marketer's list.
  const lead = said('2', 'The', 1) - 0.25;
  const campaign = layer(marketer, lead);
  const pick = said('2', 'campaign');
  const opens = pick + 0.46; // the ring has spread before the page changes
  appWindow(campaign, {
    states: [{ t: 0, shot: 'lists' }, { t: opens, shot: 'list' }],
    frame,
    view: [{ t: 0, at: by([440, 322], [334, 405]), w: by(740, 530) }, { t: opens, at: by([496, 282], [334, 300]), w: by(860, 530), dur: 0.7 }],
    pointer: [
      { to: at('lists', 'spring', 60, 66) },
      { t: pick, to: at('lists', 'icon', 4, 6), click: ['lists', 'icon'], travel: 0.6 },
      { t: opens + 1.1, to: [500, 116], travel: 0.8 },
    ],
  });
  role(campaign, 'Marketer', marketer, lead);

  // 0:11 The sales lead's two reps, and one contact between them.
  const finance = said('3', 'And') - 0.25;
  const click = said('2', 'sales') + 0.35;
  const share = said('2', 'share') - 0.25;
  const both = said('2', 'contacts') + 0.3;
  const wide = rowViews(false, { name: box(s('iris-revealed'), 'name'), email: box(s('iris-revealed'), 'email') });
  // Phone: from the starred address to its button, so one turns into the other in the same picture.
  const [left, line] = [box(s('iris'), 'email').x - 22, at(s('iris'), 'reveal')[1]];
  const view = by({ act: { at: [750, line + 20], w: 768 }, pair: wide.pair }, { act: { at: [left + 245, line + 40], w: 490 }, pair: { at: [left + 245, line + 8], w: 490 } });
  const rest = wide.beside; // clear of both addresses
  const top = layer(lead, finance);
  appWindow(top, {
    states: [{ t: 0, shot: s('iris') }, { t: click + 0.1, shot: s('iris-revealing') }, { t: click + 0.42, shot: s('iris-revealed') }],
    frame: [{ t: 0, v: FRAME.label }, { t: share, v: S.top.frame, dur: 0.6 }],
    view: [{ t: 0, ...view.act }, { t: share, ...view.pair, dur: 0.6 }],
    pointer: [
      { to: at(s('iris'), 'reveal', by(-150, -120), 110) },
      { t: click, to: at(s('iris'), 'reveal', 6, 8), click: [s('iris'), 'reveal'], travel: 0.5 },
      { t: share + 0.7, to: rest, travel: 0.7 },
    ],
    marks: [{ from: both, to: finance, on: [s('iris-revealed'), 'email'], pad: [8, 7] }],
  });
  label(top, 'Iris, a rep', { from: lead, to: finance, after: role(top, 'Sales lead', lead, finance) });
  const bottom = layer(share, finance);
  appWindow(bottom, {
    states: [{ t: 0, shot: s('leo') }],
    frame: [{ t: 0, v: [S.bottom.frame[0], H + 60, ...S.bottom.frame.slice(2)] }, { t: share, v: S.bottom.frame, dur: 0.6 }],
    view: [{ t: 0, ...view.pair }],
    pointer: [{ to: by([box('leo', 'email').x - 70, rest[1] + 14], [rest[0] - 130, rest[1] + 34]) }, { t: both + 0.5, to: rest, travel: 0.8 }],
    marks: [{ from: both + 0.15, to: finance, on: [s('leo'), 'email'], pad: [8, 7] }],
  });
  const leo = label(bottom, 'Leo, a rep', { from: share + 0.6, to: finance, y: S.bottom.y });
  label(bottom, 'Same contact', { from: both + 0.15, to: finance, after: leo, y: S.bottom.y });

  // 0:16 A question from finance, then what the audit can answer with.
  const audit = said('3', 'What') - 0.2;
  const pageCut = said('4', 'Pick') - 0.25;
  const message = layer(finance, audit);
  financeMail(kit, message, { to: 'Revenue operations', text: 'Hi,<br>What did that list cost?', zoom: said('3', 'question') - 0.3, frame: FRAME.label });
  role(message, 'Revenue operations', finance, audit + 1);
  const totals = layer(audit, pageCut);
  const shot = by('team', 'team-phone');
  appWindow(totals, {
    states: [{ t: 0, shot }],
    frame: [{ t: 0, v: by(FRAME.label, [...FRAME.label.slice(0, 3), 760]) }],
    view: [{ t: 0, at: by([450, 806], [270, 826]), w: by(784, 536) }, ...by([{ t: audit + 0.1, at: [450, 796], w: 738, dur: 1.6 }], [{ t: said('3', 'list') - 0.05, at: [357, 749], w: 340, dur: 0.9 }])],
    pointer: [{ to: at(shot, 'leoWhat', by(-40, -110), by(100, 96)) }, { t: said('3', 'cost') + 0.1, to: at(shot, 'export', 40, 22), travel: 0.8 }],
    marks: [{ from: said('3', 'cost') - 0.05, to: pageCut, on: [shot, 'export'], pad: [6, 6] }],
  });
  role(totals, 'Revenue operations', audit - 1, pageCut);

  // 0:23 The page's own list of roles. The pointer waits for the viewer.
  const card = 28;
  const page = layer(pageCut, card + 0.45);
  const roles = by('roles', 'roles-phone');
  const nav = box(roles, 'nav');
  const middle = [nav.x + by(nav.w / 2, 208), nav.y + nav.h / 2];
  appWindow(page, {
    states: [{ t: 0, shot: roles }],
    view: [{ t: 0, at: middle, w: by(560, 440) }, { t: pageCut + 0.35, at: by([550, 268], [270, 538]), w: by(1100, 540), dur: 1.9 }],
    pointer: [{ to: [nav.x + nav.w * by(0.56, 0.5), box(roles, 'who').y - 2] }],
  });
  endCard({ from: card, action: 'Choose your role' });
}

export default { id: 'solutions', duration: 30, endCard: 28, rows, shoot, direct };
