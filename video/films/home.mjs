// 1. Home intro, 45 seconds. Words and timing: video/SCRIPTS.md.
// One missing address, from a blank To field to a message that can be sent.
const rows = [
  { id: '1', at: 0, until: 5, lead: 0.35, pauses: { 'person.': 0.4 }, text: 'You found the right person. The To field is still empty.' },
  { id: '2', at: 5, until: 10, pauses: { 'free.': 0.35 }, text: 'Search DataPit by title and company for free. There’s Maya.' },
  { id: '3', at: 10, until: 21, pauses: { 'email.': 0.5, 'address.': 0.45 }, text: 'Click Access email. Two credits reveal her work address. When a teammate opens Maya’s profile tomorrow, the same address is already there, free.' },
  { id: '4', at: 21, until: 35, pauses: { 'list.': 1.1, 'credits.': 0.9 }, text: 'Save Maya to a list. Download it as a CSV for twenty credits. Open credit history and you’ll see the reveal and the download on separate lines.' },
  { id: '5', at: 35, until: 43, pauses: { 'month.': 0.45 }, text: 'Start free with eight hundred credits a month. You can run your first search without a card.' },
];

async function shoot({ open, createWorld, USERS }) {
  const prepare = (page) => page.setDefaultNavigationTimeout(180000); // a busy computer can need more than half a minute
  // Two people share this workspace, so it is on a paid plan (Free has one seat).
  const world = createWorld({
    plan: 'BASIC', revealed: ['hana', 'ruth', 'priya', 'jonas', 'elif', 'tomas'],
    earlier: { iris: [
      ['EMAIL_REVEAL', -2, 'hana', '2027-01-08T09:41:00Z'], ['COMPANY_VIEW', -20, null, '2027-01-07T15:20:00Z'], ['EMAIL_REVEAL', -2, 'ruth', '2027-01-05T11:06:00Z'],
      ['EMAIL_REVEAL', -2, 'priya', '2027-01-05T10:52:00Z'], ['EMAIL_REVEAL', -2, 'jonas', '2027-01-04T14:12:00Z'], ['COMPANY_VIEW', -20, null, '2027-01-04T14:03:00Z'],
      ['EMAIL_REVEAL', -2, 'elif', '2027-01-04T13:58:00Z'], ['EMAIL_REVEAL', -2, 'tomas', '2027-01-02T16:30:00Z'],
    ] },
    lists: [{ id: 'l1', name: 'Spring launch', items: ['priya'] }, { id: 'l2', name: 'Partner outreach' }],
  });
  const search = async (user) => {
    const app = await open('/app/people', { world, user, prepare });
    const { page } = app;
    for (const name of ['Job title', 'Company']) await page.getByRole('button', { name: `Expand ${name} filter` }).click();
    const maya = page.getByRole('row', { name: /Maya Vale/ });
    return {
      ...app, maya, title: page.getByPlaceholder('e.g. Finance manager'), company: page.getByPlaceholder('e.g. Acme'),
      row: { row: maya, name: maya.locator('td').nth(1), email: maya.locator('td').nth(4), reveal: maya.getByRole('button', { name: /Access email/ }), list: maya.getByRole('button', { name: 'List', exact: true }) },
    };
  };

  const iris = await search(USERS.iris);
  const fields = { title: iris.title, company: iris.company };
  await iris.page.mouse.move(700, 790);
  await iris.snap('empty', fields);
  await iris.type(iris.title, 'marketing', 'title', fields);
  await iris.title.press('Enter');
  await iris.page.mouse.move(700, 790);
  await iris.snap('titled', { company: iris.company });
  await iris.type(iris.company, 'loomvale', 'company', { company: iris.company });
  await iris.company.press('Enter');
  await iris.page.mouse.move(700, 790);
  await iris.snap('found', iris.row);
  world.delay = 5000;
  await iris.row.reveal.click();
  await iris.page.waitForTimeout(150);
  await iris.snap('revealing', {}, { settle: false });
  await iris.settle(5300);
  const { reveal: _gone, ...open_ } = iris.row;
  await iris.snap('revealed', open_);

  const leo = await search(USERS.leo);
  await leo.title.fill('marketing');
  await leo.title.press('Enter');
  await leo.company.fill('loomvale');
  await leo.company.press('Enter');
  await leo.page.mouse.move(700, 790);
  await leo.snap('teammate', { row: leo.row.row, name: leo.row.name, email: leo.row.email });
  await leo.close();

  await iris.row.list.click();
  await iris.snap('list-menu', { spring: iris.page.getByRole('button', { name: 'Spring launch' }) });
  await iris.page.getByRole('button', { name: 'Spring launch' }).click();
  await iris.snap('list-added', { spring: iris.page.getByRole('button', { name: /Spring launch/ }) });

  await iris.goto('/app/lists/l1');
  const csv = iris.page.getByRole('button', { name: 'Export CSV' });
  await iris.snap('list', { csv, maya: iris.page.getByRole('row', { name: /Maya Vale/ }), title: iris.page.getByRole('heading', { level: 1 }) });
  world.delay = 5000;
  await csv.click();
  await iris.page.waitForTimeout(150);
  await iris.snap('exporting', {}, { settle: false });
  await iris.settle(5300);
  await iris.snap('exported', { balance: iris.page.getByText('credits', { exact: true }).first().locator('..') });
  // Billing in a narrow window: the whole table fits the picture, names and dates included.
  for (const [name, width] of [['history', 840], ['history-p', 600]]) {
    const bill = await open('/app/billing', { world, user: USERS.iris, width, height: 2900, prepare });
    await bill.snap(name, {
      heading: bill.page.getByRole('heading', { name: 'Transaction history' }),
      export: bill.page.getByRole('row', { name: /export/i }), reveal: bill.page.getByRole('row', { name: /Maya Vale/ }),
    });
    await bill.close();
  }
}

function direct(kit) {
  const { PHONE, W, H, FRAME, prog, ease, track, said, saidEnd, el, move, everyFrame, layer, at, appWindow, stagePointer, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  // A camera whose picture starts at `top`, whatever the window's shape: nothing is cut in half there.
  const below = (top, x, w, frame = FRAME.full) => ({ at: [x, top + (w * frame[3]) / frame[2] / 2], w });
  // Maya's address and the buttons beside it: the same framing for the reveal, the teammate and the list.
  const emails = (frame) => below(by(177, 122), by(1120, 1180), by(660, 520), frame);

  // --- the message being written ---
  const draft = (from, to, { filled, zoom, fadeIn = 0, soften }) => {
    const node = layer(from, to, { fadeIn });
    const [fx, fy, fw, fh] = FRAME.full;
    const desk = el(`<div class="frame" style="left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px;background:#e9dbf5"></div>`, node);
    const set = el('<div class="layer" style="transform-origin:0 0"></div>', desk);
    const cardW = by(1160, 940);
    const card = el(`<div class="abs" style="left:${by(90, 34)}px;top:${by(70, 326)}px;width:${cardW}px;height:${by(736, 660)}px;background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden">
      <div style="height:${by(84, 84)}px;display:flex;align-items:center;padding:0 40px;background:var(--surface);border-bottom:2px solid var(--border);font:600 32px/1 var(--sans);color:var(--muted)">New message</div>
      <div data-k="to" style="height:132px;display:flex;align-items:center;gap:26px;padding:0 40px;border-bottom:2px solid var(--border);font:500 42px/1 var(--sans)"><span style="color:var(--muted)">To</span>
        <span data-k="chip" style="display:none;background:var(--sunken);border-radius:14px;padding:18px 24px;font:600 ${by(42, 40)}px/1 var(--sans)">maya.vale@loomvale.example</span>
        <i data-k="caret" style="width:5px;height:60px;border-radius:3px;background:var(--primary)"></i></div>
      <div style="height:108px;display:flex;align-items:center;gap:26px;padding:0 40px;border-bottom:2px solid var(--border);font:500 38px/1 var(--sans)"><span style="color:var(--muted)">Subject</span><span>Your spring launch</span></div>
      <div style="padding:40px;font:400 38px/1.55 var(--sans)">Hi Maya,<br>Could we talk about the spring launch at Loomvale?<br>Iris</div>
    </div>`, set);
    const note = el(`<div class="abs" style="left:${by(1310, 500)}px;top:${by(130, 36)}px;width:${by(420, 460)}px;height:${by(400, 262)}px;background:#ffeda0;border-radius:6px;box-shadow:0 18px 34px rgba(60,40,0,.18);padding:${by('44px 40px', '26px 34px')};font:400 ${by(44, 38)}px/${by(1.75, 1.6)} var(--hand);transform:rotate(${by(3, 2)}deg);color:#3a2a00"><b style="font-weight:700">Maya Vale</b><br>Marketing lead<br>Loomvale</div>`, set);
    const k = (name) => card.querySelector(`[data-k="${name}"]`);
    if (filled) k('chip').style.display = '';
    everyFrame((t) => {
      if (t < from || t >= to) return;
      k('caret').style.opacity = (t - from) % 1 < 0.56 ? 1 : 0;
      const [x, y, s] = zoom(t);
      set.style.transform = `translate(${fw / 2 - x * s}px,${fh / 2 - y * s}px) scale(${s})`;
      const soft = soften ? prog(t, soften, 0.7, ease.inOut) : 0;
      node.style.filter = soft ? `blur(${9 * soft}px) opacity(${1 - 0.45 * soft})` : '';
      note.style.zIndex = 2;
    });
  };
  const wholeDraft = [FRAME.full[2] / 2, FRAME.full[3] / 2, 1];
  const toField = by([690, 330, 1.4], [470, 500, 1.06]); // the phone keeps the whole note in the picture

  // 0:00 The right person, and nowhere to write to.
  draft(0, 5, {
    zoom: track([{ t: 0, v: wholeDraft }, { t: 0.2, v: by([960, 420, 1.06], [520, 500, 1.02]), dur: 2 }, { t: said('1', 'the', 1) - 0.25, v: toField, dur: 1.4 }]),
  });

  // 0:05 Search, then reveal: one shot of the app, never leaving it.
  const app = layer(5, 14.9 + 0.7);
  const click = saidEnd('3', 'email') + 0.12;
  const hand = saidEnd('3', 'address') + 0.35; // over to the teammate
  const typed = (name, n, start, end) => Array.from({ length: n + 1 }, (_, i) => ({ t: start + ((end - start) * i) / n, shot: `${name}-${i}` }));
  const inTitle = 5.6;
  const titled = 6.34; // the list narrows once before the second field is pressed
  const inCompany = 6.9;
  const found = 7.64;
  appWindow(app, {
    states: [
      { t: 0, shot: 'empty' }, ...typed('title', 9, inTitle, 6.12), { t: titled, shot: 'titled' }, ...typed('company', 8, inCompany, 7.4),
      { t: found, shot: 'found' }, { t: click + 0.1, shot: 'revealing' }, { t: click + 0.5, shot: 'revealed' },
    ],
    view: [
      { t: 0, ...below(270, by(500, 300), by(860, 458)) },
      { t: found - 0.1, ...by({ at: [606, 330], w: 1052 }, below(177, 641, 520)), dur: 1 },
      { t: said('3', 'Click') - 0.35, ...emails(), dur: 1.05 },
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: hand, v: [-W - 40, ...FRAME.full.slice(1)], dur: 0.7 }],
    pointer: [
      { to: [430, 560] },
      { t: inTitle, to: at('title-0', 'title', 14, 8), click: ['title-0', 'title'], travel: 0.3 },
      { t: inCompany, to: at('company-0', 'company', 14, 8), click: ['company-0', 'company'], travel: 0.4 },
      { t: said('2', 'Maya') + 0.1, to: at('found', 'name', 62, 14), travel: 0.7 },
      { t: click, to: at('found', 'reveal', 6, 6), click: ['found', 'reveal'], travel: 1.8 },
      { t: click + 1.7, to: at('found', 'reveal', -30, 8), travel: 0.7 },
    ],
    marks: [
      { from: said('2', 'Maya') - 0.1, to: said('3', 'Click') - 0.1, on: ['found', 'row'], pad: [-3, -3] },
      { from: said('3', 'work'), to: hand + 0.8, on: ['revealed', 'email'], pad: [-6, -8] },
    ],
  });

  // 0:14 The same row, the next day, from a teammate's seat.
  const leo = layer(hand, 21);
  const already = said('3', 'already');
  appWindow(leo, {
    states: [{ t: 0, shot: 'teammate' }],
    view: [
      { t: 0, ...below(177, by(918, 641), by(1076, 520), FRAME.label) },
      { t: said('3', 'same') - 0.35, ...emails(FRAME.label), dur: 1.1 },
    ],
    frame: [{ t: 0, v: [W + 40, ...FRAME.label.slice(1)] }, { t: hand, v: FRAME.label, dur: 0.7 }],
    pointer: [{ to: [760, 565] }, { t: said('3', 'profile') + 0.3, to: at('teammate', 'name', 62, 14), travel: 0.9 }, { t: said('3', 'address', 1) + 0.2, to: at('teammate', 'email', 178, 8), travel: 0.8 }],
    marks: [{ from: said('3', 'same'), to: 21, on: ['teammate', 'email'], pad: [-6, -8] }],
  });
  const who = label(leo, 'Leo, the next day', { from: hand + 0.45, to: 21 });
  label(leo, 'Already revealed', { from: already, to: 21, after: who, strong: true });

  // 0:21 Into a list, out as a file.
  const save = layer(21, saidEnd('4', 'list') + 1.25);
  // Saved by the end of "list", so "Added" can be read before the cut.
  const openMenu = said('4', 'Maya') + 0.2;
  const pick = saidEnd('4', 'list') + 0.05;
  appWindow(save, {
    states: [{ t: 0, shot: 'revealed' }, { t: openMenu + 0.08, shot: 'list-menu' }, { t: pick + 0.12, shot: 'list-added' }],
    view: [{ t: 0, ...emails() }],
    pointer: [
      { to: at('revealed', 'list', -90, 90) },
      { t: openMenu, to: at('revealed', 'list', 4, 6), click: ['revealed', 'list'], travel: 0.5 },
      { t: pick, to: at('list-menu', 'spring', -30, 6), click: ['list-menu', 'spring'], travel: 0.5 },
    ],
  });
  const fileFrom = saidEnd('4', 'list') + 1.25;
  const historyFrom = said('4', 'Open') - 0.25;
  const file = layer(fileFrom, historyFrom);
  const export_ = saidEnd('4', 'CSV') + 0.05;
  appWindow(file, {
    states: [{ t: 0, shot: 'list' }, { t: export_ + 0.1, shot: 'exporting' }, { t: export_ + 0.8, shot: 'exported' }],
    view: [{ t: 0, at: by([581, 252], [330, 260]), w: by(1030, 560) }, { t: fileFrom + by(0.5, 0.45), at: by([1072, 184], [1220, 238]), w: by(740, 460), dur: 0.75 },
      // The credit balance stays in the picture when the window makes room for the label.
      { t: export_ + 0.2, at: by([1072, 164], [1220, 214]), w: by(740, 460), dur: 0.5 }],
    frame: [{ t: 0, v: FRAME.full }, { t: export_ + 0.2, v: FRAME.label, dur: 0.5 }],
    pointer: [{ to: by([900, 420], [440, 420]) }, { t: export_, to: at('list', 'csv', 4, 6), click: ['list', 'csv'], travel: by(0.8, 0.95) }],
    marks: [{ from: fileFrom + 0.1, to: fileFrom + 1.1, on: ['list', 'maya'], pad: [-3, -3] }, { from: export_ + 0.95, to: historyFrom, on: ['exported', 'balance'], pad: [3, 3] }],
  });
  label(file, 'CSV export: 20 credits', { from: export_ + 0.5, to: historyFrom, strong: true });

  // 0:28 Both charges, each on its own line.
  const backToDraft = saidEnd('4', 'lines') + 0.7;
  const history = layer(historyFrom, backToDraft);
  const bill = by('history', 'history-p');
  const trail = (name, dx, dy) => at(bill, name, dx, dy);
  const [mid, title] = trail('heading', 0, by(-38, -36)); // the picture starts at "Transaction history"
  // The pointer stays in the empty Amount column, clear of the figures.
  appWindow(history, {
    states: [{ t: 0, shot: bill }],
    view: [{ t: 0, ...below(title, mid, by(840, 600)) }, { t: historyFrom + 0.3, ...below(title, mid, by(790, 588)), dur: 1.6 }],
    pointer: [{ to: trail('reveal', by(-62, -52), by(122, 230)) }, { t: said('4', 'reveal') + 0.1, to: trail('reveal', by(-62, -52), 14), travel: 0.7 }, { t: said('4', 'download', 1) + 0.1, to: trail('export', by(-62, -52), 14), travel: 0.5 }],
    marks: [
      { from: said('4', 'reveal') - 0.05, to: backToDraft, on: [bill, 'reveal'], pad: [-3, -3] },
      { from: said('4', 'download', 1) - 0.05, to: backToDraft, on: [bill, 'export'], pad: [-3, -3] },
    ],
  });

  // 0:32 The same message, ready to send. Then the way in.
  const soften = said('5', 'eight') - 0.5;
  const card = 42;
  draft(backToDraft, card, {
    filled: true, soften,
    zoom: track([{ t: 0, v: toField }, { t: backToDraft + 0.7, v: wholeDraft, dur: 2.4 }]),
  });
  const offer = layer(soften, card);
  const panel = el(`<div class="abs" style="width:${by(880, 900)}px;background:var(--bg);border:2px solid var(--border);border-radius:26px;box-shadow:0 30px 80px rgba(60,0,90,.2);padding:64px 72px;font:600 46px/1.2 var(--sans)">
    <div data-k="a" style="display:flex;align-items:center;gap:24px"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>800 credits a month, free</div>
    <div data-k="b" style="display:flex;align-items:center;gap:24px;margin-top:34px"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>No card needed</div>
    <div data-k="btn" class="btn" style="margin-top:56px;width:100%;height:116px;font-size:46px">Start free</div></div>`, offer);
  const [a, b] = ['a', 'b'].map((n) => panel.querySelector(`[data-k="${n}"]`));
  everyFrame((t) => {
    if (t < soften || t >= card) return;
    const p = prog(t, soften + 0.1, 0.7);
    move(panel, { x: (W - panel.offsetWidth) / 2, y: by(470, 560) - panel.offsetHeight / 2 + 40 * (1 - p), o: p });
    a.style.opacity = prog(t, said('5', 'eight') - 0.1, 0.35);
    b.style.opacity = prog(t, said('5', 'without') - 0.1, 0.35);
  });
  const button = panel.querySelector('[data-k="btn"]');
  stagePointer(offer, [{ to: [W * 0.78, H * 0.82] }, { t: card - 0.35, to: [W / 2 + 40, by(470, 560) + 118], click: button, travel: 0.8 }], said('5', 'card') - 0.3, card);
  // A clean cut: both cards have a "Start free" button, so they must never show at once.
  const closing = endCard({ from: card, action: 'Start free' });
  everyFrame((t) => { if (t >= card) closing.style.opacity = 1; });
}

export default { id: 'home', duration: 45, endCard: 42, rows, shoot, direct };
