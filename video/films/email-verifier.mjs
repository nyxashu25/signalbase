// 12. Free email verifier, 35 seconds. Words and timing: video/SCRIPTS.md.
// An address that looks right, the six checks behind its verdict, and the one thing they can't answer.
import { desk, sheet } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 7, lead: 0.45, speed: 0.97, pauses: { 'email.': 0.75 }, text: 'This looks like a work email. What can you tell before you send anything?' },
  { id: '2', at: 7, until: 17, pauses: { 'email.': 0.55 }, text: 'Click Check email. The tool checks the format, the domain and its mail setup. It also flags disposable addresses and shared inboxes.' },
  { id: '3', at: 17, until: 27, lead: 0.1, pauses: { 'reasons.': 0.3 }, text: 'You’ll see valid, risky or invalid, with the reasons. Even a valid result leaves one question open. Does that individual mailbox exist?' },
  { id: '4', at: 27, until: 33, pauses: { 'signup,': 0.15 }, text: 'It’s free, takes no signup, and the tool doesn’t store the address you check.' },
];

const MAYA = 'maya.vale@loomvale.example';
const TEAM = 'sales@loomvale.example';
const TYPO = 'maya.vale@lomvale.example';

// The answers have the wording and the combinations of backend/src/services/emailCheckService.js.
const pass = { syntax: true, domainExists: true, mxRecords: true, disposable: false, roleAccount: false, freeProvider: false };
const verdicts = {
  [MAYA]: { email: MAYA, verdict: 'valid', reason: 'ok', checks: pass, mxHosts: ['mx1.loomvale.example'], note: 'The address is well formed and loomvale.example has mail servers set up; we don\'t contact the mail server, so this can\'t confirm the mailbox itself exists.' },
  [TEAM]: { email: TEAM, verdict: 'risky', reason: 'role_account', checks: { ...pass, roleAccount: true }, mxHosts: ['mx1.loomvale.example'], note: 'This is a role address that usually reaches a shared team inbox rather than one person.' },
  [TYPO]: { email: TYPO, verdict: 'invalid', reason: 'no_domain', checks: { ...pass, domainExists: false, mxRecords: false }, mxHosts: [], note: 'The domain lomvale.example doesn\'t exist or has no DNS records, so this address can\'t receive mail.' },
};

async function shoot({ open, createWorld }) {
  // The wide cut films the page at desktop width, the phone cut at phone width ("p-").
  for (const [k, width, height] of [['', 1456, 1200], ['p-', 480, 1600]]) {
    const world = createWorld({ verdicts });
    const app = await open('/tools/email-verifier', { world, user: null, width, height });
    const { page, snap } = app;
    const field = page.getByRole('textbox', { name: 'Email address' });
    const button = page.getByRole('button', { name: 'Check email' });
    const form = { field, button, says: page.getByText('Free, with no sign-up. We don’t store') };
    await snap(`${k}empty`, form);
    await app.type(field, MAYA, `${k}typed`, form);
    const check = async (name, email, extra = {}) => {
      const card = page.getByRole('heading', { level: 3, name: email });
      await snap(name, {
        email: card, tag: card.locator('xpath=following-sibling::span'), head: card.locator('xpath=../..'),
        reason: card.locator('xpath=../following-sibling::p[1]'), note: card.locator('xpath=../following-sibling::p[2]'), ...extra,
      });
    };
    world.delay = 1500;
    await button.click();
    await page.waitForTimeout(150);
    await snap(`${k}checking`, {}, { settle: false });
    await app.settle(1700);
    await page.mouse.move(5, 700);
    const row = (name) => page.getByRole('listitem').filter({ hasText: `${name}:` });
    await check(`${k}valid`, MAYA, { format: row('Format'), domain: row('Domain'), server: row('Mail server'), disposable: row('Disposable'), role: row('Role address'), free: row('Free provider') });
    for (const [name, email] of [['risky', TEAM], ['invalid', TYPO]]) {
      await field.fill(email);
      await button.click();
      await page.mouse.move(5, 700);
      await app.settle();
      await check(`${k}${name}`, email);
    }
    await app.close();
  }
}

function direct(kit) {
  const { PHONE, W, FRAME, prog, track, said, saidEnd, el, move, everyFrame, layer, at, box, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const s = (name) => (PHONE ? `p-${name}` : name);

  // 0:00 The address, on a contact card.
  const toTool = said('1', 'What') - 0.42;
  const card = layer(0, toTool);
  const [, , fw, fh] = FRAME.full;
  const set = desk(kit, card, {
    camera: track([{ t: 0, v: by([900, 470, 1.12], [504, 520, 1.03]) }, { t: 0.2, v: by([900, 452, 1], [504, 515, 0.97]), dur: 2.4 }]),
  }).set;
  sheet(kit, set, {
    x: by(270, 44), y: by(178, 250), w: by(1260, 920), h: by(520, 530), pad: by(64, 52),
    html: `<div style="font:600 ${by(60, 58)}px/1.2 var(--head)">Maya Vale</div>
      <div style="margin-top:14px;font:400 ${by(40, 38)}px/1.4 var(--sans);color:var(--muted)">Marketing lead, Loomvale</div>
      <div style="margin-top:${by(56, 60)}px;padding-top:${by(44, 48)}px;border-top:2px solid var(--border);font:600 ${by(66, 53)}px/1.2 var(--sans);letter-spacing:-.01em;white-space:nowrap">${MAYA}</div>`,
  });

  // 0:02 Into the tool, and one click. The page scrolls while it checks, so the verdict lands in a still picture.
  const intoField = toTool + 0.62;
  const click = said('2', 'Check') + 0.04;
  const answer = click + 0.7;
  const checksFrom = said('2', 'tool') - 0.02;
  const typed = Array.from({ length: MAYA.length + 1 }, (_, i) => ({ t: intoField + 0.12 + (1.6 * i) / MAYA.length, shot: s(`typed-${i}`) }));
  const F = (name, dx, dy) => at(s('typed-0'), name, dx, dy);
  const V = (name, dx, dy) => at(s('valid'), name, dx, dy);
  const showdown = said('3', 'valid') - 0.22;
  const tool = layer(toTool, showdown);
  const words = [['format', 'format'], ['domain', 'domain'], ['server', 'mail'], ['disposable', 'disposable'], ['role', 'shared']].map(([row, w]) => ({ row, t: said('2', w) - 0.12 }));
  // All six rows and nothing below them (the box under the result stays out of the picture).
  const checks = [V('format')[0], (box(s('valid'), 'format').y + box(s('valid'), 'free').y + box(s('valid'), 'free').h) / 2 + by(8, -14)];
  appWindow(tool, {
    states: [{ t: 0, shot: s('empty') }, ...typed, { t: click + 0.1, shot: s('checking') }, { t: answer, shot: s('valid') }],
    view: [
      { t: 0, at: by([1020, 268], [240, 644]), w: by(700, 456) },
      { t: click + 0.14, at: by([1020, 372], [240, 800]), w: by(740, 470), dur: 0.6 },
      { t: checksFrom, at: checks, w: by(670, 430), dur: 0.8 },
    ],
    pointer: [
      { to: by([1240, 410], [350, 850]) },
      { t: intoField, to: F('field', by(120, 110), 10), click: [s('empty'), 'field'], field: true, travel: 0.4 },
      { t: saidEnd('1', 'anything') + 1.2, to: F('button', by(30, 70), 8), travel: 0.9 },
      { t: click, to: F('button', by(30, 70), 8), click: [s('typed-0'), 'button'], field: false, travel: 0.1 },
      { t: checksFrom + 0.8, to: V('format', by(140, 90), by(10, 22)), travel: 0.8 },
      ...words.slice(1).map(({ row, t }) => ({ t: t + 0.12, to: V(row, by(140, 90), by(10, 22)), travel: 0.38 })),
    ],
    marks: words.map(({ row, t }, i) => ({ from: t, to: i + 1 < words.length ? words[i + 1].t + 0.12 : showdown + 1, on: [s('valid'), row], pad: [10, -2] })),
  });

  // 0:17 The three verdicts, each with its reason.
  const evenValid = said('3', 'Even') - 0.12;
  const gap = by(22, 20);
  const names = ['valid', 'risky', 'invalid'];
  // Each strip is as tall as its address and reason, so no line is cut.
  const top = names.map((n) => box(s(n), 'email').y - 22);
  const tall = names.map((n, i) => box(s(n), 'reason').y + box(s(n), 'reason').h + 7 - top[i]);
  const scale = Math.min(fw / by(600, 420), (fh - 2 * gap) / (tall[0] + tall[1] + tall[2]));
  const used = (tall[0] + tall[1] + tall[2]) * scale + 2 * gap;
  names.forEach((name, i) => {
    const t = i ? said('3', name) - 0.1 : showdown;
    const stripH = tall[i] * scale;
    const y = FRAME.full[1] + (fh - used) / 2 + tall.slice(0, i).reduce((a, b) => a + b * scale + gap, 0);
    const strip = layer(t, evenValid, { fadeIn: i ? 0.18 : 0 });
    const w = fw / scale;
    appWindow(strip, {
      states: [{ t: 0, shot: s(name) }],
      view: [{ t: 0, at: [at(s(name), 'head')[0], top[i] + tall[i] / 2], w }],
      frame: [{ t: 0, v: [FRAME.full[0], y + (i ? 26 : 0), fw, stripH] }, { t, v: [FRAME.full[0], y, fw, stripH], dur: 0.4 }],
      marks: [{ from: said('3', 'reasons') - 0.15, to: evenValid + 1, on: [s(name), 'reason'], pad: [8, 4] }],
    });
  });

  // 0:20 What even "valid" can't say.
  const free = 27;
  const open_ = layer(evenValid, free);
  const topH = by(520, 560);
  const closeW = by(640, 440);
  const noteAt = said('3', 'leaves') - 0.1;
  appWindow(open_, {
    states: [{ t: 0, shot: s('valid') }],
    view: [{ t: 0, at: [V('head')[0], box(s('valid'), 'email').y - 32 + (closeW * topH) / fw / 2], w: closeW }],
    frame: [{ t: 0, v: FRAME.full }, { t: evenValid + 0.5, v: [FRAME.full[0], FRAME.full[1], fw, topH], dur: 0.8 }],
    marks: [{ from: noteAt, to: free + 1, on: [s('valid'), 'note'], pad: [8, 5] }],
  });
  const askAt = said('3', 'Does') - 0.3;
  const panelY = FRAME.full[1] + topH + by(26, 24);
  const panelH = fh - topH - by(26, 24);
  const ask = el(`<div class="abs" style="left:${FRAME.full[0]}px;top:0;width:${fw}px;height:${panelH}px;background:var(--bg);border:2px solid var(--border);border-radius:22px;display:flex;align-items:center;justify-content:space-between;padding:0 ${by(76, 52)}px">
      <div><div style="font:600 ${by(66, 58)}px/1.15 var(--head)">Individual mailbox</div>
        <div style="margin-top:${by(24, 26)}px;font:500 ${by(44, 38)}px/1.2 var(--sans);color:var(--muted);white-space:nowrap"><span data-k="who" style="color:var(--primary);font-weight:600">maya.vale</span>@loomvale.example</div></div>
      <div data-k="q" style="width:${by(190, 170)}px;height:${by(190, 170)}px;flex:none;border-radius:50%;background:var(--primary);color:#fff;display:flex;align-items:center;justify-content:center;font:700 ${by(120, 108)}px/1 var(--head)">?</div></div>`, open_);
  const q = ask.querySelector('[data-k="q"]');
  const qAt = said('3', 'mailbox') - 0.1;
  everyFrame((t) => {
    if (t < evenValid || t >= free) return;
    const p = prog(t, askAt, 0.5);
    move(ask, { y: panelY + 36 * (1 - p), o: p });
    const k = prog(t, qAt, 0.35);
    q.style.transform = `scale(${0.7 + 0.3 * k})`;
    q.style.opacity = k;
  });

  // 0:27 The empty field: check one yourself.
  const end = 32.5;
  const again = layer(free, end + 0.5);
  appWindow(again, {
    states: [{ t: 0, shot: s('empty') }],
    view: [{ t: 0, at: by([1020, 262], [240, 640]), w: by(740, 480) }, { t: free + 0.2, at: by([1020, 268], [240, 644]), w: by(700, 456), dur: 1.6 }],
    pointer: [
      { to: by([1240, 400], [380, 800]) },
      { t: saidEnd('4', 'check') + 0.05, to: at(s('empty'), 'field', by(60, 70), 8), travel: 1.1 },
    ],
    marks: [{ from: said('4', 'free') - 0.1, to: saidEnd('4', 'address') + 0.1, on: [s('empty'), 'says'], pad: [10, 3] }],
  });
  endCard({ from: end, action: 'Check an email' });
}

export default { id: 'email-verifier', duration: 35, endCard: 32.5, rows, shoot, direct };
