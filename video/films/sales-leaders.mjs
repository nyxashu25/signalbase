// 17. Sales leaders, 30 seconds. Words and timing: video/SCRIPTS.md.
// One person, two reps, two days: the second rep pays nothing.
import { NEAR, SEATS, SETTINGS, SETTINGS_PHONE, SETTINGS_SEATS, people, reveal, rowViews, strips, teamTargets } from './sales-leaders-kit.mjs';
import { seatBlock } from './pricing-seats.mjs';

const rows = [
  { id: '1', at: 0, until: 8, lead: 0.3, pauses: { 'email.': 0.35, 'it.': 0.3 }, text: 'On Monday, Iris opens a prospect’s work email. On Tuesday, Leo needs it. What does Leo pay?' },
  { id: '2', at: 8, until: 16, speed: 1.03, pauses: { 'Zero.': 0.6 }, text: 'Zero. Iris’s two-credit reveal opened the contact for everyone in their workspace. Leo can see the same address.' },
  { id: '3', at: 16, until: 28, pauses: { 'credits.': 0.35, 'them.': 0.8 }, text: 'Each rep has their own monthly credits. On paid plans, the team audit shows who spent them. Basic covers six people for twenty-nine dollars a month.' },
];

async function shoot(studio) {
  const { createWorld, USERS, open } = studio;
  let world;
  // The phone cut has its own columns, so the address and the button fit one crop.
  for (const [cut, columns] of [['phone-', NEAR], ['', undefined]]) {
    world = createWorld({ plan: 'BASIC' });
    const iris = await people(studio, { world, user: USERS.iris, columns });
    await iris.search.fill('jonas');
    const jonas = iris.rowOf('Jonas Keller');
    await iris.snap(`${cut}iris`, { ...jonas, search: iris.search });
    await reveal(iris, world, jonas, `${cut}iris`);
    await iris.close();

    const leo = await people(studio, { world, user: USERS.leo, columns });
    await leo.type(leo.search, 'jonas', `${cut}leo`, { search: leo.search });
    await leo.away();
    const { reveal: _none, ...same } = leo.rowOf('Jonas Keller');
    await leo.snap(`${cut}leo`, { ...same, search: leo.search });
    await leo.close();
  }

  const names = { iris: 'Iris Moreno', leo: 'Leo Hart' };
  for (const [name, size] of [['team', SETTINGS], ['team-phone', SETTINGS_PHONE], ['team-seats', SETTINGS_SEATS]]) {
    const team = await open('/app/settings/members', { world, user: USERS.iris, ...size });
    await team.snap(name, teamTargets(team.page, names));
    await team.close();
  }
}

function direct(kit) {
  const { PHONE, FRAME, ease, said, layer, at, box, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const S = strips(PHONE);

  // 0:00 Monday. Iris opens the address, for two credits.
  const click = said('1', 'prospect’s') + 0.1;
  const tuesday = said('1', 'On', 1) - 0.3;
  const zero = said('2', 'Zero');
  const team = said('3', 'Each') - 0.2;
  const [irisRow, leoRow] = by(['iris', 'leo'], ['phone-iris', 'phone-leo']);
  const view = rowViews(PHONE, { name: box(`${irisRow}-revealed`, 'name'), email: box(`${irisRow}-revealed`, 'email') });
  const line = at(irisRow, 'reveal')[1];
  // Wide: the button, then back to the name. Phone: who it is, then the address and its button, where the camera stays.
  const who = by({ at: [602, 300], w: 1080 }, { at: [320, line + 20], w: 490 });
  const act = by({ at: [750, line + 20], w: 770 }, { at: [895, line + 20], w: 490 });
  const pair = by(view.pair, act);
  const top = layer(0, team);
  appWindow(top, {
    states: [{ t: 0, shot: irisRow }, { t: click + 0.1, shot: `${irisRow}-revealing` }, { t: click + 0.6, shot: `${irisRow}-revealed` }],
    view: [{ t: 0, ...who }, { t: by(0.45, 0.4), ...act, dur: 1 }, { t: click + 0.85, ...pair, dur: 0.8 }],
    frame: [{ t: 0, v: FRAME.label }, { t: tuesday, v: S.top.frame, dur: 0.6 }],
    pointer: [
      { to: by(at(irisRow, 'reveal', -250, 130), [430, line + 110]) },
      { t: click, to: at(irisRow, 'reveal', 6, 8), click: [irisRow, 'reveal'], travel: by(1, 1.25) },
      { t: click + 1.75, to: view.beside, travel: 0.9 },
    ],
    marks: [{ from: said('2', 'opened'), to: team, on: [`${irisRow}-revealed`, 'email'], pad: [8, 7] }],
  });
  const monday = label(top, 'Monday: Iris', { from: -1, to: team, y: S.top.y });
  label(top, '2 credits', { from: click + 0.6, to: team, after: monday, y: S.top.y, strong: true });

  // 0:04 Tuesday. Leo looks for the same person; what it costs him waits for the answer.
  // His window appears in place as hers makes room, so it never crosses the captions.
  const enter = tuesday + 0.3;
  const bottom = layer(enter, team, { fadeIn: 0.35 });
  const typing = said('1', 'Leo') + 0.1;
  appWindow(bottom, {
    states: [{ t: 0, shot: `${leoRow}-0` }, ...[1, 2, 3, 4, 5].map((i) => ({ t: typing + i * 0.14, shot: `${leoRow}-${i}` }))], // the last letter's picture stays: the later one has a spell-check line under the name
    view: [{ t: 0, at: [by(pair, who).at[0], box(leoRow, 'search').y + by(8, 68)], w: pair.w }, { t: zero - by(0, 0.1), ...pair, dur: by(0.5, 0.7) }],
    frame: [{ t: 0, v: [S.bottom.frame[0], S.bottom.frame[1] + 30, ...S.bottom.frame.slice(2)] }, { t: enter, v: S.bottom.frame, dur: 0.5, ease: ease.out }],
    pointer: [
      { to: at(leoRow, 'search', by(210, 150), by(14, 60)) },
      { t: typing - 0.3, to: at(leoRow, 'search', by(120, 60), 12), click: [`${leoRow}-0`, 'search'], travel: 0.5 },
      { t: zero + 0.6, to: by([box('leo', 'email').x - 70, view.beside[1] + 14], view.beside), travel: by(0.6, 0.7) },
      { t: said('2', 'can') + 0.2, to: view.beside, travel: 0.9 },
    ],
    marks: [{ from: said('2', 'same') - 0.05, to: team, on: [leoRow, 'email'], pad: [8, 7] }],
  });
  const leo = label(bottom, 'Tuesday: Leo', { from: tuesday + 0.35, to: team, y: S.bottom.y });
  label(bottom, '0 additional credits', { from: zero, to: team, after: leo, y: S.bottom.y, strong: true });

  // 0:16 Their own credits, then the one charge in the team audit.
  const seats = said('3', 'Basic') - 0.35;
  const audit = said('3', 'On') - 0.1;
  const own = layer(team, PHONE ? audit : seats);
  const table = by('team', 'team-seats');
  const balances = [['iris', 0], ['leo', 0.2]].map(([rep, later]) => ({ from: said('3', 'own') - 0.1 + later, to: audit + 0.5, on: [table, `${rep}Balance`], pad: [-4, -8] }));
  const charge = (shot) => ({ from: said('3', 'who') - 0.1, to: seats, on: [shot, 'irisSpent'], pad: [-5, -4] });
  const toCharge = (shot) => ({ t: said('3', 'who') + 0.1, to: at(shot, 'irisWhat', 34, 22), travel: 1 });
  appWindow(own, {
    states: [{ t: 0, shot: table }],
    frame: [{ t: 0, v: by(FRAME.full, SEATS.frame) }],
    view: [by({ t: 0, at: [450, 393.5], w: 738 }, SEATS.view), ...(PHONE ? [] : [{ t: audit, at: [450, 733], w: 738, dur: 1.1 }])],
    pointer: [
      { to: at(table, 'leoBalance', by(-200, -290), by(74, 64)) },
      { t: said('3', 'monthly'), to: at(table, 'leoBalance', by(-92, -196), by(60, 58)), travel: 0.9 },
      // It moves down the page with the camera, so it never leaves the window.
      ...(PHONE ? [] : [{ t: audit + 1.1, to: at('team', 'download', -190, 4), travel: 1.1 }, toCharge('team')]),
    ],
    marks: PHONE ? balances : [...balances, charge('team')],
  });
  if (PHONE) {
    const mine = label(own, 'Iris: 898 credits', { from: said('3', 'own') - 0.1, to: audit, y: SEATS.labels });
    label(own, 'Leo: 900 credits', { from: said('3', 'own') + 0.1, to: audit, after: mine, y: SEATS.labels });
    const spent = layer(audit, seats);
    appWindow(spent, {
      states: [{ t: 0, shot: 'team-phone' }],
      frame: [{ t: 0, v: [36, 236, 1008, 610] }],
      view: [{ t: 0, at: at('team-phone', 'leoSpent', 0, -56), w: 520 }],
      pointer: [{ to: at('team-phone', 'leoSpent', -110, 62) }, toCharge('team-phone')],
      marks: [charge('team-phone')],
    });
  }

  // 0:23 Six seats, one price.
  const card = 28;
  const block = layer(seats, card + 0.45);
  seatBlock(kit, block, { fill: [seats + 0.05, said('3', 'people')], bracket: said('3', 'six') - 0.1, price: said('3', 'twenty-nine') - 0.05, cost: 'Basic: $29/month', together: said('3', 'month') });
  endCard({ from: card, action: 'Compare team plans' });
}

export default { id: 'sales-leaders', duration: 30, endCard: 28, rows, shoot, direct };
