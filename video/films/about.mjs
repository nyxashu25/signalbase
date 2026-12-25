// 5. About, 35 seconds. Words and timing: video/SCRIPTS.md.
// A bill nobody can explain, and the line that would have explained it.
import { NEAR, people, reveal, rowViews } from './sales-leaders-kit.mjs';
import { desk } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 8, lead: 0.5, pauses: { 'thought,': 0.15, 'buy?': 0.9 }, text: 'Ever looked at a bill and thought, what exactly did we buy? That question is where DataPit started.' },
  { id: '2', at: 8, until: 19, pauses: { 'first.': 0.7, 'email,': 1.0, 'history.': 1.1 }, text: 'We built credit history first. Click to reveal one work email, then open the history. That row tells you what you spent it on.' },
  { id: '3', at: 19, until: 33, pauses: { 'free.': 0.5, 'there.': 1.2 }, text: 'Searching stays free. And when a teammate opens that same contact, the address is already there. Next time that bill comes up, you can point to the line that explains it.' },
];

async function shoot(studio) {
  const { createWorld, USERS, open } = studio;
  const workspace = () => createWorld({
    plan: 'BASIC', revealed: ['ruth', 'priya', 'jonas', 'elif', 'tomas'],
    earlier: { iris: [
      ['CSV_EXPORT', -20, null, '2027-01-11T10:20:00Z'], ['EMAIL_REVEAL', -2, 'ruth', '2027-01-08T11:06:00Z'], ['EMAIL_REVEAL', -2, 'priya', '2027-01-07T10:52:00Z'],
      ['COMPANY_VIEW', -20, null, '2027-01-06T14:03:00Z'], ['EMAIL_REVEAL', -2, 'jonas', '2027-01-06T13:58:00Z'], ['EMAIL_REVEAL', -2, 'elif', '2027-01-05T09:30:00Z'], ['EMAIL_REVEAL', -2, 'tomas', '2027-01-04T12:10:00Z'],
    ] },
  });
  let world;
  // The phone cut ("p-") has columns that keep the address next to its button, and a bill narrow enough to show its dates.
  for (const [k, columns, width, height] of [['p-', NEAR, 540, 2900], ['', undefined, 840, 2100]]) {
    world = workspace();
    const billing = async (name, targets = () => ({})) => {
      const app = await open('/app/billing', { world, user: USERS.iris, width, height });
      await app.page.mouse.move(2, height - 2);
      await app.snap(k + name, { heading: app.page.getByRole('heading', { name: 'Transaction history' }), ...targets(app.page) });
      await app.close();
    };
    await billing('before');

    const iris = await people(studio, { world, user: USERS.iris, columns });
    await iris.search.fill('hana');
    const hana = iris.rowOf('Hana Sato');
    const nav = iris.page.locator('nav[aria-label="Primary"] a[href="/app/billing"]');
    await iris.snap(`${k}found`, { ...hana, nav });
    await reveal(iris, world, hana, `${k}found`, { nav });
    await nav.hover();
    await iris.page.waitForTimeout(500);
    await iris.snap(`${k}found-nav`, { nav });
    await iris.close();
    await billing('after', (page) => ({ hana: page.getByRole('row', { name: /Hana Sato/ }) }));
  }

  const leo = await people(studio, { world, user: USERS.leo });
  await leo.type(leo.search, 'hana', 'leo', { search: leo.search });
  await leo.away();
  const { reveal: _none, ...same } = leo.rowOf('Hana Sato');
  await leo.snap('leo', { ...same, search: leo.search });
}

const PAPER = 'background:var(--bg);border:2px solid var(--border);border-radius:14px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden';

/** An invented invoice: one vague line and a total. Drawn 1000 wide. */
const invoice = ({ el }, parent, css) => el(`<div class="abs" style="${PAPER};width:1000px;height:720px;transform-origin:0 0;padding:64px 70px;font:400 40px/1 var(--sans);${css}">
  <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font:700 68px/1 var(--head)">Invoice</b><span style="color:var(--muted)">January</span></div>
  <div style="display:flex;justify-content:space-between;margin-top:96px;padding-bottom:40px;border-bottom:3px solid var(--border);font-size:44px"><span>Sales data</span><span>$1,480.00</span></div>
  <div style="margin-top:96px;font-size:44px;color:var(--muted)">Total due</div>
  <div style="margin-top:30px;font:700 118px/1 var(--head);letter-spacing:-.02em">$1,480.00</div></div>`, parent);

/** The other side of the paper: a ledger with nothing in it yet. */
const ledger = ({ el }, parent, css) => el(`<div class="abs" style="${PAPER};width:1000px;height:720px;transform-origin:0 0;${css}">
  <div style="padding:50px 56px 34px;font:700 54px/1 var(--head)">Ledger</div>
  <div style="display:flex;border-top:3px solid var(--border);border-bottom:3px solid var(--border);background:var(--surface);font:600 34px/76px var(--sans);color:var(--muted)">${['What', 'Credits', 'Who', 'When'].map((c, i) => `<span style="width:${[320, 200, 260, 220][i]}px;padding-left:${i ? 24 : 56}px;${i ? 'border-left:3px solid var(--border)' : ''}">${c}</span>`).join('')}</div>
  ${Array.from({ length: 6 }, () => `<div style="display:flex;height:84px;border-bottom:3px solid var(--border)">${[320, 200, 260, 220].map((w, i) => `<span style="width:${w}px;${i ? 'border-left:3px solid var(--border)' : ''}"></span>`).join('')}</div>`).join('')}</div>`, parent);

function direct(kit) {
  const { PHONE, FRAME, said, layer, at, box, el, everyFrame, prog, ease, track, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const s = (name) => (PHONE ? `p-${name}` : name);

  // 0:00 A total, the one line behind it, and the other side of the paper.
  const history = said('2', 'We') - 0.3;
  const turn = said('1', 'question') + 0.35;
  const open = layer(0, history);
  const size = by(1.08, 0.92);
  const [px, py] = by([360, 50], [44, 180]); // where the paper lies on the desk
  const total = [px + 360 * size, py + 540 * size];
  const table = desk(kit, open, { camera: (t) => camera(t) });
  const camera = track([
    { t: 0, v: [total[0] + by(0, 20), total[1], by(1.62, 1.6)] }, { t: 0.3, v: [total[0] + by(0, 20), total[1] - 8, by(1.74, 1.7)], dur: 2 },
    { t: said('1', 'what') - 0.25, v: table.whole, dur: 1.3 },
  ]);
  const sides = [invoice, ledger].map((side) => side(kit, table.set, `left:${px}px;top:${py}px`));
  const ask = el('<div class="abs" style="left:330px;top:206px;font:700 84px/1 var(--hand);color:var(--primary)">?</div>', sides[0]); // on the paper, so it turns with it
  everyFrame((t) => {
    if (t >= history) return;
    const p = prog(t, turn, 0.85, ease.inOut);
    const k = Math.cos(Math.PI * p);
    sides.forEach((side, i) => {
      const seen = i ? -k : k;
      side.style.visibility = seen > 0 ? '' : 'hidden';
      side.style.transform = `translate(${500 * size * (1 - Math.abs(seen))}px,0) scale(${size * Math.max(0.001, Math.abs(seen))},${size})`;
    });
    ask.style.opacity = prog(t, said('1', 'buy'), 0.25);
  });

  // 0:08 The real one, then one charge from the click to its row.
  const lines = (shot, w) => ({ at: [by(450, 270), box(s(shot), 'heading').y - 14 + (w * (PHONE ? 1030 / 1008 : 876 / 1800)) / 2], w }); // the whole table, dates included
  const act = said('2', 'Click') - 0.4;
  appWindow(layer(history, act), {
    states: [{ t: 0, shot: s('before') }],
    view: [{ t: 0, ...lines('before', by(780, 540)) }, { t: history + 0.5, ...lines('before', by(752, 520)), dur: 1.8 }],
  });

  const click = said('2', 'reveal') + 0.2;
  const nav = said('2', 'open') + 0.02;
  const see = nav + 0.4; // the ring has spread before the page changes
  const y = at(s('found'), 'reveal')[1];
  // Phone: from the starred address to its button, so one turns into the other in the same picture.
  const crop = by({ at: [752, y + 21], w: 780 }, { at: [box(s('found'), 'email').x - 22 + 245, y + 50], w: 490 });
  const menu = by({ at: [390, 232], w: 780 }, { at: [280, 286], w: 560 });
  appWindow(layer(act, see), {
    states: [
      { t: 0, shot: s('found') }, { t: click + 0.1, shot: s('found-revealing') }, { t: click + 0.55, shot: s('found-revealed') }, { t: nav - 0.25, shot: s('found-nav') },
    ],
    view: [{ t: 0, ...crop }, { t: click + 1.4, ...menu, dur: 0.85 }],
    pointer: [
      { to: at(s('found'), 'reveal', by(-190, -130), 130) },
      { t: click, to: at(s('found'), 'reveal', 6, 8), click: [s('found'), 'reveal'], travel: 0.7 },
      { t: nav, to: at(s('found'), 'nav', 4, 8), click: [s('found-nav'), 'nav'], travel: 1.05 },
    ],
  });

  // The page it opens, then down to its history: one page, the pointer where it was.
  const search = said('3', 'Searching') - 0.2;
  const said_ = said('2', 'That');
  const line = (from, to) => ({ from, to, on: [s('after'), 'hana'], pad: [-4, -3] });
  const onRow = at(s('after'), 'hana', by(110, 96), by(16, 18));
  const rest = [by(290, 205), box(s('after'), 'hana').y + by(176, 230)];
  const billing = by(menu, { at: [270, 276], w: 540 });
  const [navX, navY] = at(s('found'), 'nav', 4, 8);
  const zoom = billing.w / menu.w;
  const down = see + 0.4;
  const ride = by(1.1, 1.45); // the phone's page is longer: slow enough to see it's one page going by
  appWindow(layer(see, search), {
    states: [{ t: 0, shot: s('after') }],
    view: [{ t: 0, ...billing }, { t: down, ...lines('after', by(752, 520)), dur: ride }],
    pointer: [{ to: [navX * zoom, navY * zoom] }, { t: down + ride, to: rest, travel: ride }, { t: said_ + 0.35, to: onRow, travel: 0.6 }],
    marks: [line(said_ - 0.05, search)],
  });

  // 0:19 A teammate's search costs nothing, and the address is already open.
  const bill = said('3', 'Next') - 0.35;
  const leo = layer(search, bill);
  const press = said('3', 'stays');
  const typing = press + 0.05;
  const { beside } = rowViews(PHONE, { name: box('leo', 'name'), email: box('leo', 'email') });
  const already = said('3', 'already') - 0.05;
  appWindow(leo, {
    states: [{ t: 0, shot: 'leo-0' }, ...[1, 2, 3, 4].map((i) => ({ t: typing + i * 0.13, shot: `leo-${i}` })), { t: typing + 1, shot: 'leo' }],
    frame: [{ t: 0, v: FRAME.label }],
    view: [{ t: 0, at: by([456, 292], [372, 392]), w: by(780, 604) }, { t: said('3', 'opens') - 0.2, at: by([412, 274], [370, 382]), w: by(690, 584), dur: 1 }],
    pointer: [
      { to: at('leo', 'search', by(170, 130), 60) },
      { t: press, to: at('leo', 'search', by(60, 40), 10), click: ['leo-0', 'search'], field: true, travel: 0.45 },
      { t: said('3', 'contact') + 0.1, to: at('leo', 'name', 50, 14), travel: 1 },
      { t: said('3', 'there') + 0.2, to: by(beside, [520, at('leo', 'name')[1] + 44]), travel: 0.8 },
    ],
    marks: [{ from: said('3', 'address') - 0.05, to: bill, on: ['leo', 'email'], pad: [8, 7] }],
  });
  const who = label(leo, 'Leo, a teammate', { from: search + 0.15, to: bill });
  label(leo, 'Search: 0 credits', { from: said('3', 'free') - 0.1, to: already, after: who, strong: true });
  label(leo, 'Already revealed', { from: already, to: bill, after: who, strong: true });

  // 0:27 The same bill again, and the line to point to.
  const card = 33;
  const point = said('3', 'you') - 0.2;
  const again = desk(kit, layer(bill, point), { camera: (t) => push(t) });
  const push = track([{ t: 0, v: again.whole }, { t: bill, v: [again.whole[0], again.whole[1], 1.06], dur: 2.2 }]);
  invoice(kit, again.set, `left:${px}px;top:${py}px;transform:scale(${size})`);
  appWindow(layer(point, card + 0.45), {
    states: [{ t: 0, shot: s('after') }],
    view: [{ t: 0, ...lines('after', by(780, 540)) }, { t: said('3', 'line') - 0.4, ...lines('after', by(752, 520)), dur: 1.4 }],
    pointer: [{ to: rest }, { t: said('3', 'point') + 0.35, to: onRow, travel: 0.8 }],
    marks: [line(said('3', 'line') - 0.1, card + 1)],
  });
  endCard({ from: card, action: 'Explore the product' });
}

export default { id: 'about', duration: 35, endCard: 33, rows, shoot, direct };
