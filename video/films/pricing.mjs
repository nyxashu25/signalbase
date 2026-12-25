// 3. Pricing, 40 seconds. Words and timing: video/SCRIPTS.md.
// Six seats, one price; one seat, free; then the real page and its billing switch.
import { NEAR, people, reveal } from './sales-leaders-kit.mjs';
import { seatBlock, soloSeat } from './pricing-seats.mjs';

const rows = [
  { id: '1', at: 0, until: 4, pauses: { 'access.': 0.25 }, text: 'Six teammates want access. What’s the monthly bill?' },
  { id: '2', at: 4, until: 15, pauses: { 'together.': 0.8, 'included.': 0.6 }, text: 'On Basic, twenty-nine dollars covers all six together. That’s five paid seats and one included. Each person gets their own credits.' },
  { id: '3', at: 15, until: 26, pauses: { 'solo?': 0.45, 'month.': 0.75 }, text: 'Working solo? The free plan gives one person eight hundred credits a month. An email reveal in the web app costs two.' },
  { id: '4', at: 26, until: 38, pauses: { 'seats.': 0.25, 'twenty.': 0.3 }, text: 'Professional adds credits. Organization adds seats. Billing quarterly saves ten percent, and billing yearly saves twenty. Choose the view that matches how you’ll pay.' },
];

async function shoot(studio) {
  const { createWorld, USERS, open } = studio;
  // The real pricing page: wide, and two cards across for the phone cut.
  for (const [name, size] of [['wide', { width: 1456, height: 1000 }], ['phone', { width: 780, height: 1500 }]]) {
    const { page, ...app } = await open('/pricing', { user: null, ...size });
    await page.getByRole('heading', { name: 'The plans' }).evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 150));
    const targets = {};
    for (const plan of ['Free', 'Basic', 'Professional', 'Organization']) {
      const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: plan, exact: true }) });
      const facts = card.locator('div.border-t p');
      Object.assign(targets, { [plan]: card, [`${plan}Seats`]: facts.nth(0), [`${plan}Credits`]: facts.nth(1), [`${plan}Price`]: card.locator('p.items-baseline') });
    }
    for (const key of ['Monthly', 'Quarterly', 'Annually']) targets[key] = page.getByRole('button', { name: new RegExp(key) });
    for (const key of ['Monthly', 'Quarterly', 'Annually']) {
      await targets[key].click();
      await page.mouse.move(8, 500);
      await app.snap(`${name}-${key}`, targets);
    }
    await app.close();
  }
  // One person on the free plan, and what a reveal costs. These columns bring the
  // address, its button and the balance close enough for one picture.
  const world = createWorld({ plan: 'FREE' });
  const iris = await people(studio, { world, user: USERS.iris, columns: NEAR });
  await iris.search.fill('hana');
  const hana = iris.rowOf('Hana Sato');
  await iris.snap('cost', { ...hana, credits: iris.credits });
  await hana.reveal.hover();
  await iris.page.getByText(/Spends 2 credits/).first().waitFor();
  await iris.snap('cost-tip', { ...hana, credits: iris.credits, tip: iris.page.getByText(/Spends 2 credits/) });
  await reveal(iris, world, hana, 'cost', { credits: iris.credits });
}

function direct(kit) {
  const { PHONE, said, saidEnd, layer, at, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // 0:00 Six people, one bill. The price waits for the question to end.
  const solo = said('3', 'Working') - 0.2;
  const block = layer(0, solo);
  seatBlock(kit, block, {
    fill: [said('1', 'teammates') - 0.1, said('1', 'What’s') - 0.3], bracket: said('1', 'What’s'), asks: true, price: said('2', 'twenty-nine'),
    together: said('2', 'together'), paid: said('2', 'five'), included: said('2', 'one'), credits: said('2', 'own') - 0.1,
  });

  // 0:15 One seat, then the real free plan.
  const free = said('3', 'The') - 0.25;
  const cost = said('3', 'An') - 0.35;
  soloSeat(kit, layer(solo, free), { from: solo + 0.1, size: by(440, 480) });
  const page = by('wide', 'phone');
  const month = `${page}-Monthly`;
  appWindow(layer(free, cost), {
    states: [{ t: 0, shot: month }],
    view: [{ t: 0, at: at(month, 'FreePrice', by(70, 0), by(10, 98)), w: by(740, 470) }, { t: free + 0.2, at: at(month, 'FreePrice', by(50, 0), by(10, 74)), w: by(640, 420), dur: 1.4 }],
    pointer: [{ to: at(month, 'FreePrice', by(110, 100), -4) }, { t: said('3', 'eight'), to: at(month, 'FreeCredits', by(64, 40), -5), travel: 0.9 }],
    marks: [
      { from: said('3', 'one') - 0.1, to: said('3', 'eight') + 0.05, on: [month, 'FreeSeats'], pad: [8, 3] },
      { from: said('3', 'eight') - 0.05, to: cost, on: [month, 'FreeCredits'], pad: [8, 3] },
    ],
  });

  // 0:21 What a reveal costs, on the button and in the balance.
  const plans = said('4', 'Professional') - 0.3;
  const over = said('3', 'reveal');
  const click = saidEnd('3', 'two') + 0.25;
  appWindow(layer(cost, plans), {
    states: [
      { t: 0, shot: 'cost' }, { t: over + 0.2, shot: 'cost-tip' },
      { t: click + 0.1, shot: 'cost-revealing' }, { t: click + 0.55, shot: 'cost-revealed' },
    ],
    view: [
      by({ t: 0, at: [614, 240], w: 1070 }, { t: 0, at: [895, 200], w: 490 }),
      ...(PHONE ? [] : [{ t: cost + 0.2, at: [780, 180], w: 740, dur: 1 }]),
    ],
    pointer: [
      { to: by([560, 390], [770, 390]) },
      { t: over + 0.1, to: at('cost', 'reveal', 10, 9), travel: 0.9 },
      { t: click, to: at('cost', 'reveal', 10, 9), click: ['cost-tip', 'reveal'], travel: 0.1 },
    ],
    marks: [
      { from: click + 0.75, to: plans, on: ['cost-revealed', 'email'], pad: [8, 7] },
      { from: click + 1.05, to: plans, on: ['cost-revealed', 'credits'], pad: [5, 4] },
    ],
  });

  // 0:26 What each plan adds, then the billing switch: the choice and its saving in one picture.
  // The phone cut goes straight to the switch, far above the last card on its narrow page.
  const card = 38;
  const quarter = said('4', 'quarterly') + 0.35;
  const year = said('4', 'yearly') + 0.15;
  const monthly = said('4', 'matches');
  const toSwitch = by(said('4', 'Billing') - 0.45, saidEnd('4', 'seats') + 0.08);
  const pro = at(month, 'ProfessionalPrice');
  const org = at(month, 'OrganizationPrice');
  const press = (key) => at(month, key, -6, 15);
  const states = [
    { t: 0, shot: month }, { t: quarter + 0.06, shot: `${page}-Quarterly` }, { t: year + 0.06, shot: `${page}-Annually` }, { t: monthly + 0.06, shot: month },
  ];
  const presses = [
    { t: quarter, to: press('Quarterly'), click: [month, 'Quarterly'], travel: by(0.9, 0.7) },
    { t: year, to: press('Annually'), click: [`${page}-Quarterly`, 'Annually'], travel: 0.8 },
    { t: monthly, to: press('Monthly'), click: [`${page}-Annually`, 'Monthly'], travel: 0.9 },
  ];
  appWindow(layer(plans, PHONE ? toSwitch : card + 0.45), {
    states: PHONE ? [{ t: 0, shot: month }] : states,
    view: [
      { t: 0, at: by([(at(month, 'BasicPrice')[0] + pro[0]) / 2, 380], [pro[0], pro[1] + 62]), w: by(690, 420) },
      { t: said('4', 'Organization') - 0.45, at: by([(pro[0] + org[0]) / 2, 380], [org[0], org[1] + 62]), w: by(690, 420), dur: 0.9 },
      ...(PHONE ? [] : [
        { t: toSwitch, at: [(pro[0] + org[0]) / 2 + 6, 314], w: 720, dur: 0.9 },
        { t: said('4', 'Choose') - 0.1, at: [880, 372], w: 960, dur: 1 },
      ]),
    ],
    pointer: [
      { to: at(month, 'ProfessionalPrice', by(90, 110), -4) },
      { t: said('4', 'credits') + 0.1, to: at(month, 'ProfessionalCredits', by(100, 90), -5), travel: 0.8 },
      { t: said('4', 'seats') + 0.1, to: at(month, 'OrganizationSeats', by(94, 80), -5), travel: 0.9 },
      ...(PHONE ? [] : presses),
    ],
    marks: [
      ...(PHONE ? [] : [{ from: said('4', 'adds') - 0.05, to: said('4', 'Organization'), on: [month, 'BasicCredits'], pad: [8, 3] }]),
      { from: said('4', 'adds') + 0.15, to: said('4', 'Organization'), on: [month, 'ProfessionalCredits'], pad: [8, 3] },
      { from: said('4', 'adds', 1), to: toSwitch + 0.3, on: [month, 'OrganizationSeats'], pad: [8, 3] },
    ],
  });
  if (PHONE) {
    appWindow(layer(toSwitch, card + 0.45), {
      states,
      view: [{ t: 0, at: [506, 400], w: 530 }],
      pointer: [{ to: at(month, 'Quarterly', 150, 100) }, ...presses],
    });
  }
  endCard({ from: card, action: 'Compare plans' });
}

export default { id: 'pricing', duration: 40, endCard: 38, rows, shoot, direct };
