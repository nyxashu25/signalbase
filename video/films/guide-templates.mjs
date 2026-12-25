// 31. Cold email templates, 30 seconds. Words and timing: video/SCRIPTS.md.
// One empty opening line becomes a line worth answering; then the eight templates.
import { desk, mail } from './props.mjs';
import { PANEL, SELECTED, boxOf, caret, from, letters, outline, photographGuide, spokenLetters } from './guide-kit.mjs';

const rows = [
  { id: '1', at: 0, until: 6, lead: 0.35, pauses: { 'out.”': 0.4, 'reading?': 0.3 }, text: '“Just reaching out.” Would you keep reading? Let’s give that opening line a job.' },
  { id: '2', at: 6, until: 16, pauses: { 'this.': 0.15, 'onboarding?”': 0.45 }, text: 'Try this. “Saw you’re hiring your first support team. Who’s handling onboarding?” One real detail, one question the reader can answer.' },
  { id: '3', at: 16, until: 28, pauses: { templates: 0.15, 'each.': 0.35, 'honestly.': 0.4 }, text: 'The guide has eight templates with subject lines and when to use each. Pick one you can personalize honestly. Identify yourself and make it easy to opt out.' },
];

const NAMES = ['1. First touch', '2. Mutual referral', '3. Right person', '4. Trigger event', '5. Value offer', '6. Their own work', '7. Breakup', '8. Re-engagement'];

async function shoot(studio) {
  const head = (page, i) => page.getByRole('heading', { name: NAMES[i], exact: true });
  await photographGuide(studio, '/blog/cold-email-templates', 'eight', {
    top: (page) => head(page, 0), heights: [4300, 5000],
    targets: (page) => ({
      ...Object.fromEntries(NAMES.map((_, i) => [`h${i + 1}`, head(page, i)])),
      ...Object.fromEntries([4, 8].flatMap((n) => [
        [`use${n}`, page.locator('p', { hasText: 'Use it when' }).nth(n - 1)],
        [`subject${n}`, page.locator('p', { hasText: /^Subject:/ }).nth(n - 1)],
      ])),
    }),
  });
}

function direct(kit) {
  const { PHONE, FRAME, prog, track, said, saidEnd, el, move, everyFrame, layer, appWindow, stagePointer, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const CARD = 28;
  const eight = by('eight-w', 'eight-p');
  const V = by(640, 430);
  const TO = 'oscar.lind@loomvale.example';
  const L1 = 'Saw you’re hiring your first support team.';
  const L2 = 'Who’s handling onboarding?';

  // --- 0:00 the draft, its opening line selected ---
  const toGuide = saidEnd('2', 'answer') + 0.5;
  const A = by({ x: 56, y: 170, w: 580, h: 476 }, { x: 34, y: 30, w: 940, h: 306 }); // the announcement
  const D = by({ x: 676, y: 60, w: 1068, h: 740 }, { x: 34, y: 366, w: 940, h: 640 }); // the draft
  const whole = [FRAME.full[2] / 2, FRAME.full[3] / 2, 1];
  const news = said('1', 'opening') + 0.35;
  const write = layer(0, toGuide);
  const set = desk(kit, write, {
    camera: track([
      { t: 0, v: by([D.x + D.w / 2, 405, 1.2], [D.x + D.w / 2, 690, 1.04]) },
      { t: news - 0.35, v: whole, dur: 1.1 },
    ]),
  }).set;
  const SIZE = by(46, 40);
  const card = mail(kit, set, { ...D, to: TO, subject: 'Onboarding at Loomvale', size: SIZE, body: '<div>Hi Oscar,</div><div style="position:relative"><div data-k="old"></div><div data-k="l1" style="position:absolute;left:0;top:0;white-space:nowrap"></div><div data-k="l2" style="white-space:nowrap"></div></div>' });
  const part = (k) => card.querySelector(`[data-k="${k}"]`);
  part('caret').style.display = 'none';
  const old = letters(part('old'), 'Just reaching out.');
  old.forEach((s) => { s.style.background = SELECTED; });
  const l1 = letters(part('l1'), L1);
  const l2 = letters(part('l2'), L2);
  const t1 = spokenLetters(kit, '2', rows[1].text, L1, 0.03);
  const t2 = spokenLetters(kit, '2', rows[1].text, L2, 0.03);
  const gone = said('1', 'opening') - 0.05;
  const ink = caret(kit, card, SIZE * 1.25);
  const shown = (spans, times, t) => { let n = 0; spans.forEach((s, i) => { const on = t >= times[i]; s.style.visibility = on ? '' : 'hidden'; if (on) n = i + 1; }); return n; };
  everyFrame((t) => {
    if (t >= toGuide) return;
    old.forEach((s) => { s.style.visibility = t < gone ? '' : 'hidden'; });
    const a = shown(l1, t1, t);
    const b = shown(l2, t2, t);
    if (t < gone || t >= said('2', 'one', 1)) ink.hide(); // no caret inside the last outline
    else if (!a) ink.place(t, old[0], { before: true });
    else if (!b) ink.place(t, l1[a - 1], { busy: a < l1.length });
    else ink.place(t, l2[b - 1], { busy: b < l2.length });
  });

  // The real detail comes from somewhere: the company said it in public.
  const post = el(`<div class="abs" style="left:${A.x}px;top:${A.y}px;width:${A.w}px;height:${A.h}px;${PANEL};overflow:hidden">
    <div style="height:${by(92, 78)}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${by(38, 38)}px;border-bottom:2px solid var(--border);font:500 ${by(30, 30)}px/1 var(--sans);color:var(--muted)"><b style="font:700 ${by(36, 36)}px/1 var(--head);color:var(--text)">Loomvale</b><span>News</span></div>
    <div style="padding:${by('38px', '26px 38px')}">
      <div style="font:500 ${by(30, 30)}px/1 var(--sans);color:var(--muted)">11 January 2027</div>
      <div data-k="title" style="font:700 ${by(54, 48)}px/1.42 var(--head);margin-top:${by(18, 8)}px">We’re hiring our ${by('<br>', '')}<span data-k="fact" style="white-space:nowrap">first support team</span></div>
      ${by('<div style="font:400 34px/1.5 var(--sans);color:var(--muted);margin-top:20px">The new team will help customers in their first weeks.</div>', '')}
    </div></div>`, set);
  everyFrame((t) => {
    if (t >= toGuide) return;
    const p = prog(t, news, 0.7);
    move(post, { x: by(-90, 0) * (1 - p), y: by(0, -70) * (1 - p), o: p });
  });
  const factNode = post.querySelector('[data-k="fact"]');
  const phrase = l1.slice(L1.indexOf('first'), L1.indexOf('team') + 5);
  const typedPhrase = t1[L1.indexOf('team') + 3];
  outline(kit, post, () => boxOf([factNode], post), { from: typedPhrase + 0.15, to: said('2', 'one', 1) - 0.05, pad: [12, 7] });
  outline(kit, card, () => boxOf(phrase, card), { from: said('2', 'One') - 0.1, to: said('2', 'one', 1) - 0.05, pad: [9, 8] });
  outline(kit, card, () => boxOf(l2, card), { from: said('2', 'one', 1) + 0.05, to: toGuide + 1, pad: [12, 8] });
  // The hand that selected the line, then lets go.
  stagePointer(write, [
    { to: by([842, 664], [462, 712]) },
    { t: said('1', 'keep') + 0.6, to: by([1300, 800], [820, 960]), travel: 0.8 },
  ], 0, news + 0.6);

  // --- 0:15 the guide's own numbered templates ---
  const sign = said('3', 'Identify') - 0.25;
  const guide = layer(toGuide, sign);
  const spot = (k, above = by(26, 26)) => from(kit, eight, k, V, above);
  const flick0 = toGuide + 0.55;
  const step = (said('3', 'with') - 0.1 - flick0) / 7;
  const mark = (on, a, b) => ({ from: a, to: b, on: [eight, on], pad: [8, 4] });
  const pickAt = said('3', 'Pick') - 0.2;
  appWindow(guide, {
    states: [{ t: 0, shot: eight }],
    view: [
      { t: 0, ...spot('h1') },
      ...NAMES.slice(1).map((_, i) => ({ t: flick0 + i * step, ...spot(`h${i + 2}`), dur: step * 0.75 })),
      { t: pickAt, ...spot('h4'), dur: 0.9 },
    ],
    marks: [
      mark('subject8', said('3', 'subject') - 0.1, said('3', 'when') - 0.02),
      mark('use8', said('3', 'when') - 0.02, pickAt),
      mark('h4', said('3', 'one') - 0.05, sign + 1),
    ],
  });

  // --- 0:23 who it's from, and a way out ---
  const back = saidEnd('3', 'out') + 0.2;
  const end = layer(sign, back);
  const E = by({ x: 250, y: 34, w: 1300, h: 808 }, { x: 34, y: 34, w: 940, h: 962 });
  const foot = desk(kit, end).set;
  const done = mail(kit, foot, { ...E, to: TO, subject: 'Onboarding at Loomvale', size: by(42, 40), body: `<div>Hi Oscar,</div><div>${L1}</div><div>${L2}</div>
    <div data-k="who" style="display:inline-block;margin-top:${by(24, 30)}px">Iris Moreno, Northpeak Sales<br>14 Example Street, Leeds</div><br><div data-k="stop" style="display:inline-block;margin-top:${by(12, 24)}px;color:var(--muted)">Not relevant? Reply “no thanks” and I won’t ${by('', '<br>')}email you again.</div>` });
  const foots = (k) => done.querySelector(`[data-k="${k}"]`);
  foots('caret').style.display = 'none';
  foots('body').style.paddingTop = by('26px', '40px');
  const whoAt = said('3', 'Identify') - 0.05;
  const stopAt = said('3', 'make') - 0.05;
  everyFrame((t) => {
    if (t < sign || t >= back) return;
    for (const [k, when] of [['who', whoAt], ['stop', stopAt]]) { const p = prog(t, when, 0.4); move(foots(k), { y: 18 * (1 - p), o: p }); }
  });
  outline(kit, done, () => boxOf([foots('who')], done), { from: said('3', 'yourself') - 0.05, to: stopAt, pad: [12, 4] });
  outline(kit, done, () => boxOf([foots('stop')], done), { from: said('3', 'easy') - 0.05, to: back + 1, pad: [12, 4] });

  // Back to the guide: from the first template on.
  const last = layer(back, CARD + 0.45);
  appWindow(last, { states: [{ t: 0, shot: eight }], view: [{ t: 0, ...spot('h1') }, { t: back + 0.15, ...spot('h2'), dur: CARD + 0.4 - back }] });
  endCard({ from: CARD, action: 'Browse the eight templates' });
}

export default { id: 'guide-templates', duration: 30, endCard: 28, rows, shoot, direct };
