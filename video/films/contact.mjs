// 6. Contact, 20 seconds. Words and timing: video/SCRIPTS.md.
// One real question, typed into the real form and sent.
const rows = [
  { id: '1', at: 0, until: 9, lead: 0.4, speed: 0.98, pauses: { 'fits?”': 0.75 }, text: '“We’re adding two reps. Which plan fits?” That’s exactly the kind of question you can send us.' },
  { id: '2', at: 9, until: 18, lead: 0.1, pauses: { 'on,': 0.55, 'email,': 0.75, 'form.': 0.95 }, text: 'Tell us what you’re working on, add your email, and send the form. We’ll reply by email.' },
];

const QUESTION = 'We\'re adding two reps. Which plan fits?';
const MORE = ' We sell to finance teams.';
const NAME = 'Iris Moreno';

async function shoot({ open, createWorld, USERS }) {
  // The wide cut films the page at desktop width, the phone cut at phone width ("p-").
  for (const [k, width, height] of [['', 1456, 819], ['p-', 480, 1000]]) {
    const world = createWorld();
    const app = await open('/contact', { world, user: null, width, height });
    const { page, snap } = app;
    const field = (label) => page.locator('label', { hasText: new RegExp(`^${label}`) }).locator('input, textarea');
    const send = page.getByRole('button', { name: 'Send message' });
    const form = { name: field('Name'), email: field('Work email'), message: field('Message'), send, card: page.locator('form').locator('xpath=..') };
    await app.type(form.message, QUESTION, `${k}ask`, form);
    await app.type(form.name, NAME, `${k}name`);
    // The second sentence goes on from the end of the first.
    await form.message.click();
    await form.message.press('Control+End');
    await snap(`${k}more-0`);
    for (let i = 1; i <= MORE.length; i++) {
      await page.keyboard.type(MORE[i - 1]);
      await snap(`${k}more-${i}`);
    }
    await app.type(form.email, USERS.iris.email, `${k}mail`);
    world.delay = 1500;
    await send.click();
    await page.waitForTimeout(150);
    await snap(`${k}sending`, {}, { settle: false });
    await app.settle(1700);
    await page.mouse.move(5, 700);
    const done = page.getByRole('status');
    await snap(`${k}sent`, { card: done.locator('xpath=..'), says: done.locator('p') });
    await app.close();
  }
}

function direct(kit) {
  const { PHONE, said, saidEnd, layer, at, box, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const s = (name) => (PHONE ? `p-${name}` : name);
  const F = (name, dx, dy) => at(s('ask-0'), name, dx, dy);
  const typed = (name, text, start, end, skip = 0) => Array.from({ length: text.length + 1 - skip }, (_, i) => ({ t: start + ((end - start) * i) / (text.length - skip), shot: s(`${name}-${i + skip}`) }));

  const end = 17.6;
  const inName = said('1', 'you') + 0.2;
  const inMore = said('2', 'Tell') - 0.1;
  const inMail = said('2', 'add') + 0.05;
  const send = said('2', 'form') + 0.05;
  const sent = send + 1.32;
  const film = layer(0, end + 0.5);
  const message = box(s('ask-0'), 'message');
  appWindow(film, {
    states: [
      { t: 0, shot: s('ask-2') }, ...typed('ask', QUESTION, 0.1, saidEnd('1', 'fits') + 0.05, 2),
      // Each field gets its outline on the press itself, then the typing starts.
      { t: inName, shot: s('name-0') }, ...typed('name', NAME, inName + 0.2, inName + 0.95),
      { t: inMore, shot: s('more-0') }, ...typed('more', MORE, inMore + 0.2, saidEnd('2', 'on') + 0.1),
      { t: inMail, shot: s('mail-0') }, ...typed('mail', 'iris@northpeak.example', inMail + 0.2, inMail + 1.05),
      { t: send + 0.1, shot: s('sending') }, { t: sent, shot: s('sent') },
    ],
    view: [
      { t: 0, at: [message.x + message.w / 2, message.y + by(76, 60)], w: by(620, 430) },
      { t: said('1', 'That\'s') - 0.55, at: by([728, 395], [240, 592]), w: by(1256, 480), dur: 1.1 },
      ...(PHONE ? [] : [{ t: inName - 0.95, at: [1020, 346], w: 680, dur: 0.9 }]),
      { t: inMail + 1.1, at: by([1020, 484], [240, 676]), w: by(680, 480), dur: 0.75 },
      { t: sent - 0.72, at: by([1020, at(s('sent'), 'card')[1] + 24], [240, 306]), w: by(690, 470), dur: 0.65 },
    ],
    pointer: [
      { to: by([1180, 540], [390, 800]) },
      { t: inName, to: F('name', by(-20, 0), 8), click: [s('ask-0'), 'name'], field: true, travel: 0.85 },
      { t: inName + 1.0, to: F('name', by(90, 130), by(58, 34)), travel: 0.5 },
      { t: inMore, to: F('message', by(120, 90), by(-16, 20)), click: [s('ask-0'), 'message'], field: true, travel: 0.7 },
      { t: inMail, to: F('email', by(60, 90), 8), click: [s('ask-0'), 'email'], field: true, travel: 0.6 },
      { t: send, to: F('send', by(40, 80), 8), click: [s('ask-0'), 'send'], field: false, travel: 0.75 },
      { t: sent - 0.22, to: [at(s('sent'), 'card')[0] + by(230, 170), at(s('sent'), 'card')[1] + by(128, 58)], travel: 0.6 },
    ],
    marks: [{ from: said('2', 'We\'ll') - 0.05, to: 99, on: [s('sent'), 'says'], pad: [9, 6] }],
  });
  endCard({ from: end, action: 'Send a message' });
}

export default { id: 'contact', duration: 20, endCard: 17.6, rows, shoot, direct };
