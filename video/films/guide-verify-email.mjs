// 28. How to verify an email address, 30 seconds. Words and timing: video/SCRIPTS.md.
// One missing character, three checks that can be answered, and the one that can't.
import { desk, sheet } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 4, lead: 0.3, text: 'Can you spot the typo before the email bounces?' },
  { id: '2', at: 4, until: 16, pauses: { 'first.': 1.0, 'exist?': 0.45, 'mail?': 0.45 }, text: 'Check the format first. Next, does the domain exist? Is it set up to receive mail? You can follow these checks yourself or use the free verifier.' },
  { id: '3', at: 16, until: 28, pauses: { 'domain.': 0.35, 'question.': 0.45 }, text: 'Those checks tell you about the address and its domain. Whether Maya’s individual mailbox exists is a separate question. The guide shows how to interpret the result.' },
];

const MAYA = 'maya.vale@loomvale.example';
// The wording and the combination of backend/src/services/emailCheckService.js.
const verdicts = {
  [MAYA]: {
    email: MAYA, verdict: 'valid', reason: 'ok', mxHosts: ['mx1.loomvale.example'],
    checks: { syntax: true, domainExists: true, mxRecords: true, disposable: false, roleAccount: false, freeProvider: false },
    note: 'The address is well formed and loomvale.example has mail servers set up; we don\'t contact the mail server, so this can\'t confirm the mailbox itself exists.',
  },
};

async function shoot({ open, createWorld }) {
  // The wide cut films the pages at desktop width, the phone cut at phone width ("p-").
  for (const [k, width, height] of [['', 1456, 1200], ['p-', 480, 1600]]) {
    const world = createWorld({ verdicts });
    const app = await open('/tools/email-verifier', { world, user: null, width, height });
    const { page, snap } = app;
    const field = page.getByRole('textbox', { name: 'Email address' });
    const button = page.getByRole('button', { name: 'Check email' });
    await field.fill(MAYA);
    await snap(`${k}ready`, { field, button });
    world.delay = 1500;
    await button.click();
    await page.waitForTimeout(150);
    await snap(`${k}checking`, {}, { settle: false });
    await app.settle(1700);
    await page.mouse.move(5, 700);
    const row = (name) => page.getByRole('listitem').filter({ hasText: `${name}:` });
    await snap(`${k}valid`, { email: page.getByRole('heading', { level: 3, name: MAYA }), format: row('Format'), domain: row('Domain'), server: row('Mail server'), free: row('Free provider') });

    await app.close();

    // The guide, 760 wide for the wide cut: there its In short box fits the window whole.
    const g = await open('/blog/how-to-verify-an-email-address', { world, user: null, width: k ? 480 : 760, height });
    // Where each line of the sentence sits, so it can be underlined: nothing on the page changes.
    const lines = await g.page.evaluate(() => {
      const find = 'A pass means the domain can receive mail, not that this mailbox exists';
      const walk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const i = n.data.indexOf(find);
        if (i < 0) continue;
        const range = document.createRange();
        range.setStart(n, i);
        range.setEnd(n, i + find.length);
        return [...range.getClientRects()].filter((r) => r.width > 1).map((r, j) => {
          const d = document.body.appendChild(document.createElement('div'));
          d.dataset.line = j;
          d.style.cssText = `position:absolute;left:${r.x}px;top:${r.y + scrollY}px;width:${r.width}px;height:${r.height}px;pointer-events:none`;
          return j;
        });
      }
      return [];
    });
    if (!lines.length) throw new Error('the guide no longer has the sentence this film underlines');
    await g.snap(`${k}guide`, {
      title: g.page.getByRole('heading', { level: 1 }), short: g.page.getByText('In short', { exact: true }).locator('xpath=..'),
      ...Object.fromEntries(lines.map((j) => [`line${j}`, g.page.locator(`[data-line="${j}"]`)])),
    });
    await g.close();
  }
}

async function direct(kit) {
  const { PHONE, FRAME, ease, prog, said, saidEnd, el, everyFrame, layer, at, box, appWindow, stagePointer, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const s = (name) => (PHONE ? `p-${name}` : name);
  // The gap is measured below, so the letters have to be there first.
  await Promise.all(['600 80px "Inter Variable"', '600 40px "Montserrat Variable"'].map((f) => document.fonts.load(f)));
  const [fx, fy, fw, fh] = FRAME.full;

  // --- two addresses on a sheet; the second becomes the one we check ---
  const S = { x: by(90, 34), y: by(66, 150), w: by(1620, 940), h: by(744, 730) };
  const size = by(90, 56);
  const topY = by(78, 60); // where the address being checked sits
  const [rowA, rowB] = [by(110, 120), by(424, 420)];
  const NAMES = { format: 'Format', domain: 'Domain', mail: 'Mail setup', box: 'Individual mailbox' };
  const page = (from, to, { repaired }) => {
    const scene = layer(from, to);
    const set = desk(kit, scene).set;
    const paper = sheet(kit, set, { ...S, pad: 0 });
    const line = (name, y, html) => el(`<div class="abs" style="left:${by(84, 46)}px;top:${y}px;white-space:nowrap">
      <div style="font:500 ${by(38, 34)}px/1 var(--sans);color:var(--muted)">${name}</div>
      <div data-k="mail" style="position:relative;margin-top:26px;font:600 ${size}px/1.2 var(--sans);letter-spacing:-.01em">${html}</div></div>`, paper);
    const theo = line('Theo Brandt', rowA, 'theo.brandt@loomvale.example');
    const rule = el(`<div class="abs" style="left:0;top:${S.h / 2}px;width:100%;height:2px;background:var(--border)"></div>`, paper);
    const maya = line('Maya Vale', repaired ? topY : rowB, `<span data-k="local" style="border-radius:12px">maya.vale</span><span data-k="gap" style="display:inline-block;position:relative;white-space:nowrap;overflow:visible;vertical-align:baseline"><span data-k="sign" style="display:inline-block;overflow:hidden;vertical-align:bottom">@</span><i data-k="caret" style="position:absolute;left:-2px;top:12%;width:5px;height:78%;border-radius:3px;background:var(--primary)"></i></span><span data-k="domain" style="border-radius:12px">loomvale.example</span>`);
    const k = (name) => maya.querySelector(`[data-k="${name}"]`);
    const steps = el(`<div class="abs" style="left:${by(84, 46)}px;top:${by(356, 262)}px;width:${S.w - 2 * by(84, 46)}px;display:flex;flex-direction:${by('row', 'column')};gap:${by(0, 26)}px"></div>`, paper);
    const step = Object.entries(NAMES).map(([key, name], i) => {
      const n = el(`<div style="${PHONE ? 'display:flex;align-items:center;gap:30px' : 'width:25%;padding-right:20px'}">
        <div style="position:relative;width:${by(128, 86)}px;height:${by(128, 86)}px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;font:600 ${by(62, 44)}px/1 var(--head)">
          <b data-k="n" style="font-weight:600">${i === 3 ? '?' : i + 1}</b>
          <svg data-k="tick" class="abs" style="left:25%;top:25%" width="50%" height="50%" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div>
        <div style="${PHONE ? '' : 'margin-top:36px;'}font:600 ${by(56, 50)}px/1.2 var(--head)">${name}</div></div>`, steps);
      return { key, n, badge: n.firstElementChild, num: n.querySelector('[data-k="n"]'), tick: n.querySelector('[data-k="tick"]') };
    });
    return { scene, paper, theo, rule, maya, k, step };
  };
  /** The state of a step: how visible, whether answered. */
  const showStep = (st, seen, ticked, asked = 0) => {
    st.n.style.opacity = seen;
    st.n.style.transform = `translateY(${22 * (1 - seen)}px)`;
    st.badge.style.background = asked ? 'var(--primary)' : ticked > 0.5 ? 'var(--success)' : 'var(--sunken)';
    st.badge.style.color = asked ? '#fff' : 'var(--primary)';
    st.num.style.opacity = asked ? 1 : 1 - Math.min(1, ticked * 2);
    st.tick.style.opacity = asked ? 0 : Math.max(0, ticked * 2 - 1);
    st.badge.style.transform = asked ? `scale(${0.7 + 0.3 * asked})` : '';
  };
  const glow = (node, v) => { node.style.boxShadow = v ? `0 0 0 6px rgba(240,232,245,${v})` : ''; node.style.background = v ? `rgba(240,232,245,${v})` : ''; };

  // 0:00 Which one bounces? 0:04 Put the missing sign back, then one step per question.
  const toTool = said('2', 'use') - 0.2;
  const a = page(0, toTool, {});
  const sign = a.k('sign');
  const signW = sign.getBoundingClientRect().width;
  sign.style.width = '0px';
  const gapBox = a.k('gap').getBoundingClientRect();
  const [rx, ry] = by([104, 82], [72, 58]);
  const ring = el(`<svg class="abs" style="left:${a.k('gap').offsetLeft - rx - 8}px;top:${size * 0.62 - ry - 8}px;overflow:visible" width="${2 * rx + 16}" height="${2 * ry + 16}"><ellipse cx="${rx + 8}" cy="${ry + 8}" rx="${rx}" ry="${ry}" fill="none" stroke="var(--primary)" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1" transform="rotate(-90 ${rx + 8} ${ry + 8})"/></svg>`, a.k('mail'));
  const circle = said('1', 'bounces') + 0.1;
  const up = 3.85;
  const fix = saidEnd('2', 'first') + 0.12;
  const typed = fix + 0.45;
  const shift = topY - rowB;
  everyFrame((t) => {
    if (t >= toTool) return;
    const m = prog(t, up, 0.75, ease.inOut);
    a.maya.style.transform = `translateY(${shift * m}px)`;
    a.theo.style.opacity = 1 - prog(t, up - 0.05, 0.35, ease.lin);
    a.rule.style.opacity = a.theo.style.opacity;
    ring.firstElementChild.style.strokeDashoffset = 1 - prog(t, circle, 0.6, ease.inOut);
    ring.style.opacity = t < circle ? 0 : 1 - prog(t, fix - 0.1, 0.3, ease.lin);
    sign.style.width = `${signW * prog(t, typed, 0.16)}px`;
    sign.style.color = 'var(--primary)';
    a.k('caret').style.opacity = t > fix && t < typed + 0.9 && (t < typed + 0.45 || (t - typed) % 0.9 > 0.45) ? 1 : 0;
    a.k('caret').style.left = `${signW * prog(t, typed, 0.16) - 2}px`;
    glow(a.k('domain'), prog(t, said('2', 'domain') - 0.15, 0.3));
    const seen = [said('2', 'format') - 0.2, said('2', 'domain') - 0.15, said('2', 'set') - 0.15];
    seen.forEach((x, i) => showStep(a.step[i], prog(t, x, 0.4), i ? 0 : prog(t, typed + 0.25, 0.3)));
    showStep(a.step[3], 0, 0);
  });
  const target = [gapBox.x, gapBox.y + gapBox.height / 2 + shift];
  stagePointer(a.scene, [
    { to: [fx + fw * by(0.72, 0.8), fy + fh * by(0.86, 0.93)] },
    // Pressed at the foot of the gap and gone at once, so nothing covers the sign that appears.
    { t: fix, to: [target[0] + 2, target[1] + size * 0.36], click: a.k('gap'), travel: 0.75 },
    { t: fix + 0.8, to: [target[0] + by(420, 250), target[1] + by(150, 96)], travel: 0.6 },
  ], up, said('2', 'domain') + 0.2);

  // 0:13 The same three checks, in one click.
  const V = (name, dx, dy) => at(s('valid'), name, dx, dy);
  const click = said('2', 'verifier') + 0.12;
  const toMailbox = said('3', 'Whether') - 0.25;
  const tool = layer(toTool, toMailbox);
  const first = box(s('valid'), 'format');
  const last = box(s('valid'), 'free');
  appWindow(tool, {
    states: [{ t: 0, shot: s('ready') }, { t: click + 0.1, shot: s('checking') }, { t: click + 0.75, shot: s('valid') }],
    view: [
      { t: 0, at: by([1020, 268], [240, 644]), w: by(700, 456) },
      // The page scrolls while it checks, so the verdict lands in a still picture.
      { t: click + 0.15, at: by([1020, 400], [240, 830]), w: by(700, 456), dur: 0.65 },
      // All six checks and nothing below them: the box under the result stays out of the picture.
      { t: said('3', 'Those') + 0.15, at: [V('format')[0], (first.y + last.y + last.h) / 2 + by(8, -14)], w: by(670, 430), dur: 0.9 },
    ],
    pointer: [
      { to: by([1240, 410], [350, 850]) },
      { t: click, to: at(s('ready'), 'button', by(30, 70), 8), click: [s('ready'), 'button'], travel: 0.75 },
      { t: said('3', 'address') + 0.15, to: V('format', by(140, 90), by(10, 22)), travel: 0.8 },
      { t: said('3', 'domain') + 0.2, to: V('domain', by(140, 90), by(14, 24)), travel: 0.5 },
    ],
    marks: [
      { from: said('3', 'address') - 0.1, to: said('3', 'domain') + 0.1, on: [s('valid'), 'format'], pad: [10, -2] },
      { from: said('3', 'domain') - 0.1, to: 99, on: [s('valid'), 'domain'], pad: [10, -2] },
      { from: said('3', 'domain') + 0.1, to: 99, on: [s('valid'), 'server'], pad: [10, -2] },
    ],
  });

  // 0:19 Three answers, and one question left.
  const toGuide = said('3', 'guide') - 0.45;
  const b = page(toMailbox, toGuide, { repaired: true });
  b.theo.style.display = 'none';
  b.rule.style.display = 'none';
  b.k('caret').style.display = 'none';
  everyFrame((t) => {
    if (t < toMailbox || t >= toGuide) return;
    [0, 1, 2].forEach((i) => showStep(b.step[i], 1, 1));
    glow(b.k('local'), prog(t, said('3', 'individual') - 0.15, 0.3));
    b.k('local').style.color = t > said('3', 'individual') ? 'var(--primary)' : '';
    const q = prog(t, said('3', 'mailbox') - 0.05, 0.4);
    showStep(b.step[3], prog(t, said('3', 'individual') - 0.1, 0.4), 0, Math.max(0.001, q));
  });

  // 0:24 What the guide says about it.
  const end = 27.75;
  const guide = layer(toGuide, end + 0.5);
  const short = box(s('guide'), 'short');
  const read = said('3', 'how') - 0.35;
  const win = appWindow(guide, {
    states: [{ t: 0, shot: s('guide') }],
    view: [
      { t: 0, at: by([380, 256], [240, 300]), w: by(760, 480) },
      { t: read, at: [by(380, 240), short.y + short.h / 2 - by(28, 0)], w: by(744, 470), dur: 0.9 },
    ],
  });
  const lines = [0, 1, 2, 3, 4].map((n) => `line${n}`).filter((l) => box(s('guide'), l));
  const total = lines.reduce((n, l) => n + box(s('guide'), l).w, 0);
  const draw = said('3', 'interpret');
  let before = 0;
  const strokes = lines.map((l) => {
    const r = box(s('guide'), l);
    const from = draw + (1.1 * before) / total;
    before += r.w;
    return { r, from, dur: (1.1 * r.w) / total, node: el('<div class="abs" style="height:7px;border-radius:4px;background:var(--primary);transform-origin:0 0"></div>', guide) };
  });
  everyFrame((t) => {
    if (t < toGuide || t >= end + 0.5) return;
    for (const { r, from, dur, node } of strokes) {
      const [x, y] = win.toStage([r.x, r.y + r.h + 1]);
      const [x2] = win.toStage([r.x + r.w, r.y]);
      node.style.width = `${(x2 - x) * prog(t, from, dur, ease.lin)}px`;
      node.style.transform = `translate(${x}px,${y}px)`;
    }
  });
  endCard({ from: end, action: 'Read the verification guide' });
}

export default { id: 'guide-verify-email', duration: 30, endCard: 27.75, rows, shoot, direct };
