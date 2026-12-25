// 8. Guides index, 25 seconds. Words and timing: video/SCRIPTS.md.
// One question, the guide that answers it, and the other questions beside it.
const rows = [
  { id: '1', at: 0, until: 6, lead: 0.4, pauses: { 'address.': 0.35 }, text: 'You’ve found an email address. How do you check it before you hit send?' },
  { id: '2', at: 6, until: 13, pauses: { 'guide.': 0.5, 'first.': 0.75 }, text: 'Open the guide. The In short box gives you the answer first. Scroll for the steps.' },
  { id: '3', at: 13, until: 23, lead: 0.3, pauses: { 'people,': 0.35, 'list': 0.25, 'too.': 0.6 }, text: 'There are guides for finding people, building a list and writing that first message, too. Pick the question you’re facing today.' },
];

const CARDS = {
  verify: 'How to Verify an Email Address', find: 'How to Find Someone\'s Email Address',
  list: 'How to Build a B2B Prospect List', message: '8 B2B Cold Email Templates',
};

async function shoot({ open, createWorld }) {
  const world = createWorld();
  // The wide cut films the pages at desktop width, the phone cut at phone width ("p-"). The
  // window is as tall as what the camera travels over, so a scroll is one move over one picture.
  // The guide itself is photographed 760 wide for the wide cut: there its In short box fits the window whole.
  for (const [k, width, height, guideW, guideH] of [['', 1456, 1760, 760, 2700], ['p-', 480, 2200, 480, 2900]]) {
    const index = await open('/blog', { world, user: null, width, height });
    const card = Object.fromEntries(Object.entries(CARDS).map(([key, text]) => [key, index.page.getByRole('link', { name: new RegExp(`^${text}`) })]));
    const parts = Object.fromEntries(Object.entries(card).flatMap(([key, a]) => [[key, a], [`${key}Title`, a.locator('h2')], [`${key}Text`, a.locator('h2 + p')]]));
    await index.snap(`${k}index`, { ...parts, title: index.page.getByRole('heading', { level: 1 }) });
    // The title underlines when the pointer is over a card.
    for (const key of Object.keys(CARDS)) {
      await card[key].hover();
      await index.snap(`${k}over-${key}`, parts);
    }
    await index.close();
    const app = await open('/blog/how-to-verify-an-email-address', { world, user: null, width: guideW, height: guideH });
    const step = app.page.getByText('Check the syntax', { exact: true });
    await step.evaluate((node) => { node.style.width = 'fit-content'; }); // looks the same; measured to its words
    await app.snap(`${k}guide`, {
      title: app.page.getByRole('heading', { level: 1 }), short: app.page.getByText('In short', { exact: true }).locator('xpath=..'),
      steps: app.page.getByRole('heading', { name: 'How do you check if an email address is valid?' }), one: step, first: step.locator('xpath=ancestor::li'),
    });
    await app.close();
  }
}

function direct(kit) {
  const { PHONE, FRAME, said, layer, at, box, appWindow, stagePointer, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const s = (name) => (PHONE ? `p-${name}` : name);
  const I = (name, dx, dy) => at(s('index'), name, dx, dy);
  const [fx, fy, fw, fh] = FRAME.full;

  // 0:00 The question, over the guide that answers it.
  const click = said('2', 'Open') + 0.2;
  const opened = click + 0.46; // the ring has spread before the page changes
  const start = layer(0, opened);
  const verify = box(s('index'), 'verify');
  const near = [by(verify.x + 335, 240), verify.y + verify.h / 2 - by(40, 88)]; // the page's dark footer stays below the window
  appWindow(start, {
    states: [{ t: 0, shot: s('index') }, { t: said('1', 'check') + 0.1, shot: s('over-verify') }],
    view: [
      { t: 0, at: [by(verify.x + 420, 240), near[1] - by(70, 0)], w: by(1080, 480) },
      { t: 0.5, at: near, w: by(720, 470), dur: 1.9 },
    ],
    frame: [{ t: 0, v: FRAME.label }],
    pointer: [
      { to: [verify.x + by(640, 400), verify.y + by(-34, -30)] },
      { t: said('1', 'check') + 0.45, to: I('verifyText', by(90, 130), by(34, 50)), travel: 1.0 },
      { t: click, to: I('verifyTitle', by(20, 90), by(12, 12)), click: [s('over-verify'), 'verifyTitle'], field: true, travel: 0.8 },
    ],
  });
  label(start, 'How do you check it?', { from: 0.05, to: opened + 0.3, strong: true }); // stays up to the cut

  // 0:07 The answer first, then the steps.
  const back = said('3', 'There') - 0.35;
  const read = layer(opened, back);
  const G = (name, dx, dy) => at(s('guide'), name, dx, dy);
  const short = box(s('guide'), 'short');
  const steps = box(s('guide'), 'steps');
  const shortAt = [by(380, 240), short.y + short.h / 2 - by(28, 0)];
  const stepsW = by(744, 470);
  const stepsTop = steps.y - by(68, 44);
  const stepsAt = [by(380, 240), stepsTop + (stepsW * fh) / fw / 2];
  const scroll = said('2', 'Scroll') - 0.1;
  appWindow(read, {
    states: [{ t: 0, shot: s('guide') }],
    view: [
      { t: 0, at: by([380, 256], [240, 300]), w: by(760, 480) },
      { t: said('2', 'In') - 0.48, at: shortAt, w: by(744, 470), dur: 0.9 },
      { t: scroll, at: stepsAt, w: stepsW, dur: 1.5 },
    ],
    marks: [
      { from: scroll + 1.5, to: 99, on: [s('guide'), 'one'], pad: [9, 6] },
    ],
  });

  // 0:13 Back in the index: three more questions, all in view through to the cut.
  const end = 22.6;
  const cards = layer(back, end + 0.5);
  const three = [['find', said('3', 'finding')], ['list', said('3', 'building')], ['message', said('3', 'writing')]];
  const gap = by(22, 20);
  // Each strip is as tall as its title and description, so no line is cut.
  const top = three.map(([n]) => box(s('index'), `${n}Title`).y - 14);
  const tall = three.map(([n], i) => box(s('index'), `${n}Text`).y + box(s('index'), `${n}Text`).h + 12 - top[i]);
  const sum = tall[0] + tall[1] + tall[2];
  const scale = Math.min(fw / by(690, 468), (fh - 2 * gap) / sum);
  const y0 = fy + (fh - sum * scale - 2 * gap) / 2;
  const x0 = by(verify.x - 58, 240 - fw / scale / 2);
  // The pointer goes to each guide as it's named, then back up the three while the viewer picks one.
  const visits = [...three.map(([, t], i) => [i, t + 0.1]), [1, said('3', 'Pick') + 0.3], [0, said('3', 'facing')]];
  const spots = three.map(([name], i) => {
    const y = y0 + tall.slice(0, i).reduce((a, b) => a + b * scale + gap, 0);
    const h = tall[i] * scale;
    const seen = visits.flatMap(([n, t], k) => (n === i ? [{ t, shot: s(`over-${name}`) }, ...(visits[k + 1] ? [{ t: visits[k + 1][1] - 0.25, shot: s('index') }] : [])] : []));
    appWindow(cards, {
      states: [{ t: 0, shot: s('index') }, ...seen],
      view: [{ t: 0, at: [x0 + fw / scale / 2, top[i] + tall[i] / 2], w: fw / scale }],
      frame: [{ t: 0, v: [fx, y, fw, h] }],
    });
    const text = box(s('index'), `${name}Text`);
    // Beside the words, never on them: right of the title on the wide cut, after the last line on the phone.
    return [fx + (text.x + by(614, 398) - x0) * scale, y + (by(box(s('index'), `${name}Title`).y + 12, text.y + text.h - 14) - top[i]) * scale];
  });
  const hand = layer(back, end + 0.5);
  stagePointer(hand, [{ to: [fx + fw * 0.95, fy + fh * 0.9] }, ...visits.map(([i, t], k) => ({ t: t + 0.05, to: spots[i], travel: k ? 0.5 : 0.85 }))], back, end + 0.5);
  endCard({ from: end, action: 'Browse the guides' });
}

export default { id: 'guides', duration: 25, endCard: 22.6, rows, shoot, direct };
