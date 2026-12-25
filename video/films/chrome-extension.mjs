import { BAR, browserWindow, slideIn } from './chrome-extension-browser.mjs';

// 11. Chrome extension, 35 seconds. Words and timing: video/SCRIPTS.md.
// One profile visit, start to finish, without leaving the tab.
const rows = [
  { id: '1', at: 0, until: 6, lead: 0.4, pauses: { 'open.': 0.45 }, text: 'Keep that LinkedIn profile open. You can look for the work email right here.' },
  { id: '2', at: 6, until: 19, pauses: { 'DataPit.': 0.3, 'here.': 1.2 }, text: 'The Chrome extension shows whether the person is in DataPit. A new reveal costs four credits here. If someone in your workspace already revealed the contact, open it for free.' },
  { id: '3', at: 19, until: 26, lead: 0.3, pauses: { 'works': 0.1, 'mail,': 0.3 }, text: 'The extension also works where you read mail, check your calendar or look up an account.' },
  { id: '4', at: 26, until: 33, pauses: { 'free,': 0.35, 'workspace,': 0.8 }, text: 'Add it to Chrome for free, connect your workspace, and open a profile you’d like to reach.' },
];
const SITE = { wide: [1420, 531, 2.5], phone: [520, 640, 2.5] }; // the window datapit.io is photographed in

async function shoot({ open, createWorld, USERS }) {
  const { WHERE, extensionTab, profile } = await import('./chrome-extension-pages.mjs');
  for (const narrow of [false, true]) {
    const s = (n) => (narrow ? `${n}-p` : n);
    const world = createWorld({ plan: 'BASIC' });
    const tab = await extensionTab(open, { url: WHERE.profile, html: profile(narrow), world, user: USERS.iris, narrow });
    await tab.snap(s('bare'));
    tab.slow(1200);
    await tab.inject();
    await tab.page.waitForTimeout(100);
    await tab.snap(s('checking'), { card: tab.card, launcher: tab.launcher }, { settle: false });
    await tab.settle(1500);
    const on = { card: tab.card, pill: tab.pill, reveal: tab.reveal };
    await tab.snap(s('found'), on);
    tab.slow(1200);
    await tab.reveal.click();
    await tab.page.mouse.move(5, 5);
    await tab.page.waitForTimeout(100);
    await tab.snap(s('revealing'), {}, { settle: false });
    await tab.settle(1500);
    await tab.snap(s('revealed'), { card: tab.card, pill: tab.pill, value: tab.value });
    await tab.close();
    const leo = await extensionTab(open, { url: WHERE.profile, html: profile(narrow), world, user: USERS.leo, narrow });
    await leo.inject();
    await leo.settle(600);
    await leo.snap(s('team'), { card: leo.card, pill: leo.pill, value: leo.value, note: leo.note });
    await leo.close();

    // Adding and connecting it, on the site's own page. Iris has paid for one reveal by now.
    const site = await extensionTab(open, { url: '/chrome-extension', world, user: USERS.iris, narrow, size: SITE[narrow ? 'phone' : 'wide'] });
    await site.snap(s('install'), { add: site.page.getByRole('link', { name: 'Add to Chrome, free' }), title: site.page.getByRole('heading', { level: 1 }) });
    world.connected = false;
    const pop = await site.popup();
    await site.snap(s('connect'), { box: pop.box, key: pop.inFrame(pop.key), save: pop.inFrame(pop.save) });
    await pop.key.fill('dpk_film_000000000000000000');
    await site.snap(s('key'), { box: pop.box, key: pop.inFrame(pop.key), save: pop.inFrame(pop.save) });
    await pop.save.click();
    await pop.fit();
    await site.snap(s('connected'), { box: pop.box, status: pop.inFrame(pop.status) });
    await site.close();
  }
}
function direct(kit) {
  const { PHONE, W, FRAME, clamp, prog, track, said, saidEnd, el, move, everyFrame, layer, at, box, stagePointer, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const s = (name) => (PHONE ? `${name}-p` : name);
  const PROFILE = { tab: 'Maya Vale', url: 'linkedin.com' };
  const FULL = by({ at: [520, 230], w: 1040 }, { at: [280, 260], w: 560 });
  const CARD = by({ at: [839, 262], w: 690 }, { at: [365, 345], w: 384 });

  // 0:00 The profile stays open; the card comes to it.
  const slide = said('1', 'look');
  const teammate = said('2', 'If') - 0.15;
  const click = saidEnd('2', 'credits') + 0.05;
  const lower = said('2', 'A') - 0.75; // room for the labels
  const iris = layer(0, teammate);
  const tab = browserWindow(kit, iris, {
    tabs: [{ t: 0, ...PROFILE }],
    states: [
      { t: 0, shot: s('bare') }, { t: slide + 0.5, shot: s('checking') }, { t: said('1', 'right') + 0.1, shot: s('found') },
      { t: click + 0.1, shot: s('revealing') }, { t: click + 0.6, shot: s('revealed') },
    ],
    view: [
      { t: 0, at: by([345, 180], [230, 220]), w: by(760, 470) },
      { t: slide - 0.75, ...FULL, dur: 0.95 },
      { t: said('2', 'Chrome'), ...CARD, dur: 1.3 },
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: lower, v: FRAME.label, dur: 0.6 }],
    pointer: [
      { to: by([470, 250], [400, 180]) },
      { t: said('2', 'shows'), to: by([570, 330], [230, 450]), travel: 1.2 },
      { t: click, to: at(s('found'), 'reveal', 40, 8), click: [s('found'), 'reveal'], travel: 0.9 },
      { t: click + 1.7, to: at(s('found'), 'reveal', 130, 46), travel: 0.7 },
    ],
    marks: [
      { from: said('2', 'person'), to: said('2', 'A') - 0.05, on: [s('found'), 'pill'], pad: [5, 5] },
      { from: click + 0.75, to: teammate, on: [s('revealed'), 'value'], pad: [5, 5] },
    ],
  });
  slideIn(kit, tab, s('checking'), { from: slide });
  const first = label(iris, 'Iris', { from: lower + 0.35, to: teammate });
  label(iris, '4 credits', { from: said('2', 'four') - 0.05, to: teammate, after: first, strong: true });

  // 0:13 The same card, from a teammate's seat.
  const groupsFrom = said('3', 'The') - 0.2;
  const leo = layer(teammate, groupsFrom);
  browserWindow(kit, leo, {
    tabs: [{ t: 0, ...PROFILE }],
    states: [{ t: 0, shot: s('team') }],
    view: [{ t: 0, ...CARD }],
    frame: [{ t: 0, v: FRAME.label }],
    pointer: [{ to: by([570, 330], [230, 450]) }, { t: said('2', 'contact') + 0.1, to: at(s('team'), 'value', 160, -14), travel: 0.9 }],
    marks: [
      { from: said('2', 'already'), to: said('2', 'open') + 0.1, on: [s('team'), 'value'], pad: [5, 5] },
      { from: said('2', 'open') + 0.15, to: groupsFrom, on: [s('team'), 'note'], pad: [5, 4] },
    ],
  });
  const second = label(leo, 'Leo, same workspace', { from: teammate + 0.1, to: groupsFrom });
  label(leo, 'Free', { from: said('2', 'free'), to: groupsFrom, after: second, strong: true });

  // 0:19 Everywhere else it works, in two groups. Names only.
  const storeFrom = said('4', 'Add') - 0.7;
  const names = layer(groupsFrom, storeFrom);
  const rowH = by(178, 134);
  // place(t) is where the card sits: [x, y].
  const group = (list, place, w, from, hits) => {
    const card = el(`<div class="abs" style="width:${w}px;background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden">
      ${list.map((n, i) => `<div style="height:${rowH}px;display:flex;align-items:center;padding:0 ${by(64, 52)}px;${i ? 'border-top:2px solid var(--border);' : ''}font:600 ${by(60, 54)}px/1 var(--sans)"><span>${n}</span></div>`).join('')}</div>`, names);
    everyFrame((t) => {
      if (t < groupsFrom || t >= storeFrom) return;
      const p = prog(t, from, 0.5);
      const [x, y] = place(t);
      move(card, { x, y: y + 34 * (1 - p), o: p });
      list.forEach((_, i) => {
        const line = card.children[i];
        const hit = hits?.[i] ? prog(t, hits[i], 0.25) : 0;
        line.firstElementChild.style.opacity = prog(t, from + 0.12 + i * 0.13, 0.4);
        line.firstElementChild.style.color = `color-mix(in srgb, var(--primary) ${100 * hit}%, var(--text))`;
        line.style.background = `color-mix(in srgb, var(--tint) ${100 * hit}%, var(--bg))`;
      });
    });
  };
  const colW = by((FRAME.full[2] - 56) / 2, FRAME.full[2]);
  const top = by(130, 40);
  const left = FRAME.full[0];
  const more = said('3', 'where') - 0.1;
  // The first group has the stage to itself, then makes room.
  group(['LinkedIn', 'Sales Navigator', 'Company websites'], track([
    { t: 0, v: by([(W - colW) / 2, 220], [left, 340]) }, { t: more - 0.2, v: [left, top], dur: 0.6 },
  ]), colW, groupsFrom);
  group(['Gmail', 'Google Calendar', 'HubSpot', 'Salesforce'], () => by([W - left - colW, top], [left, top + 3 * rowH + 44]), colW, more + 0.1,
    [said('3', 'mail'), said('3', 'calendar'), said('3', 'look'), said('3', 'account')]);

  // 0:26 Add it, open it from the toolbar, connect it: four presses, each with its own result.
  const add = said('4', 'it') + 0.04;
  const added = add + 0.42;
  const openIt = saidEnd('4', 'free') + 0.02;
  const paste = said('4', 'connect') + 0.3;
  const connect = saidEnd('4', 'workspace') - 0.1;
  const back = said('4', 'profile') - 0.1;
  const store = layer(storeFrom, back);
  const page = { tab: by('DataPit Chrome extension', 'DataPit'), url: 'datapit.io/chrome-extension' };
  const offer = by({ at: [590, 322], w: 850 }, { at: [260, 363], w: 520 });
  // The corner under the toolbar button, right of the headline, so nothing big is cut in half.
  const corner = by({ at: [1097, 100], w: 645 }, { at: [357, 150], w: 326 }); // phone: the popup from edge to edge
  const site = browserWindow(kit, store, {
    tabs: [{ t: 0, ...page, icon: false }, { t: added, ...page }],
    states: [{ t: 0, shot: s('install') }, { t: openIt + 0.1, shot: s('connect') }, { t: paste + 0.1, shot: s('key') }, { t: connect + 0.12, shot: s('connected') }],
    view: [
      { t: 0, at: by([610, 330], [260, 250]), w: by(920, 520) }, { t: storeFrom + 0.05, ...offer, dur: 0.65 },
      ...by([{ t: openIt - 0.84, ...corner, dur: 0.6 }], [{ t: openIt - 0.84, at: [260, 200], w: 520, dur: 0.6 }, { t: openIt + 0.12, ...corner, dur: 0.45 }]), // phone: in, as the popup opens
    ],
    marks: [{ from: connect + 0.35, to: back, on: [s('connected'), 'status'], pad: [4, 4] }],
  });
  // The toolbar is above the photographed page, so this pointer moves over the whole browser.
  const [fx, fy, fw, fh] = FRAME.full;
  const on = ({ at: [cx, cy], w }, [x, y]) => {
    const [pw, ph] = SITE[by('wide', 'phone')];
    const k = fw / w;
    const h = (fh - BAR) / k;
    return [fx + (x - clamp(cx - w / 2, 0, pw - w)) * k, fy + BAR + (y - clamp(cy - h / 2, 0, ph - h)) * k];
  };
  // What gives way under the pointer: the button, cut out of its photograph for that moment, as in appWindow.
  const press = (shot, target, t0) => {
    const b = box(s(shot), target);
    const world = site.node.querySelector('.world');
    const cut = el(`<div class="press" style="z-index:3;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;background:${b.behind}"><i style="border-radius:${b.radius}px;background:url(/video/shots/chrome-extension/${s(shot)}.png) -${b.x}px -${b.y}px / ${world.style.width} ${world.style.height}"></i></div>`, world);
    everyFrame((t) => {
      cut.style.display = t >= t0 - 0.07 && t < t0 + 0.12 ? '' : 'none';
      const down = Math.min(prog(t, t0 - 0.07, 0.07), 1 - prog(t, t0 + 0.04, 0.08));
      cut.firstElementChild.style.transform = `scale(${1 - Math.min(0.06, 8 / b.w) * down})`;
      cut.firstElementChild.style.filter = `brightness(${1 - 0.1 * down})`;
    });
  };
  press('install', 'add', add);
  press('key', 'save', connect);
  const spot = el('<i></i>', store); // these two and the field are pressed in the photograph
  const button = store.querySelector('[data-k="icon"]');
  const toolbar = [fx + fw - 46, fy + BAR / 2];
  const found = el('<div class="abs" style="width:66px;height:66px;border-radius:16px;box-shadow:inset 0 0 0 5px var(--primary)"></div>', store);
  stagePointer(store, [
    { to: on(by({ at: [610, 330], w: 920 }, { at: [260, 250], w: 520 }), by([670, 440], [420, 404])) },
    { t: add, to: on(offer, at(s('install'), 'add', 40, 10)), click: spot, travel: 0.5 },
    { t: openIt, to: [toolbar[0] + 4, toolbar[1] + 6], click: button, travel: 0.6 },
    { t: paste, to: on(corner, at(s('connect'), 'key', 40, 6)), click: spot, travel: 0.34 },
    { t: connect, to: on(corner, at(s('key'), 'save', 40, 6)), click: spot, travel: 0.3 },
    { t: connect + 0.95, to: on(corner, by([1010, 232], [484, 268])), travel: 0.55 },
  ], storeFrom - 0.3, back);
  // What adding it did: its button is in the toolbar now.
  everyFrame((t) => {
    if (t < storeFrom || t >= back) return;
    if (t < openIt - 0.2) button.style.transform = `scale(${0.4 + 0.6 * prog(t, added, 0.3)})`;
    move(found, { x: toolbar[0] - 33, y: toolbar[1] - 33, o: Math.min(prog(t, added + 0.05, 0.25), 1 - prog(t, openIt - 0.1, 0.25)) });
  });

  // 0:31 And back to the profile: the workspace has this address already.
  const card = 33;
  const again = back + 0.3;
  const end = layer(back, card + 0.45);
  const last = browserWindow(kit, end, {
    tabs: [{ t: 0, ...PROFILE }],
    states: [{ t: 0, shot: s('bare') }, { t: again + 0.5, shot: s('checking') }, { t: again + 0.8, shot: s('team') }],
    view: [{ t: 0, ...FULL }, { t: again + 0.75, ...CARD, dur: 0.8 }],
    pointer: [{ to: by([570, 330], [230, 450]) }],
    marks: [{ from: said('4', 'reach'), to: card + 0.45, on: [s('team'), 'value'], pad: [5, 5] }],
  });
  slideIn(kit, last, s('checking'), { from: again });
  endCard({ from: card, action: 'Add to Chrome' });
}

export default { id: 'chrome-extension', duration: 35, endCard: 33, rows, shoot, direct };
