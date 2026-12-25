// 32. Cold email follow-ups, 30 seconds. Words and timing: video/SCRIPTS.md.
// An empty bump gets something useful in it; then the plan, date by date, until a reply ends it.
import { desk } from './props.mjs';
import { PANEL, SELECTED, boxOf, caret, envelope, letters, onStage, outline, spokenLetters, tick } from './guide-kit.mjs';

const rows = [
  { id: '1', at: 0, until: 7, lead: 0.35, pauses: { 'in,”': 0.45 }, text: 'If your entire follow-up says “just checking in,” leave it in drafts for a minute.' },
  { id: '2', at: 7, until: 15, speed: 1.04, text: 'Try one useful detail. “Here’s the onboarding checklist I mentioned. Would it help if I sent the editable copy?”' },
  { id: '3', at: 15, until: 28, pauses: { 'weeks,': 0.2, 'go.': 0.7, replies: 0.25 }, text: 'The guide maps out three or four follow-ups over three to four weeks, with wider gaps as you go. End the sequence when someone replies or asks you to stop.' },
];

function direct(kit) {
  const { PHONE, FRAME, prog, ease, track, said, saidEnd, el, move, everyFrame, layer, stagePointer, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const CARD = 28;
  const whole = [FRAME.full[2] / 2, FRAME.full[3] / 2, 1];

  // --- 0:00 the thread: the first email, and a follow-up that says nothing ---
  const toPlan = said('3', 'maps') - 0.12;
  const thread = layer(0, toPlan);
  const A = by({ x: 70, y: 44, w: 1180, h: 318 }, { x: 34, y: 28, w: 940, h: 350 });
  const B = by({ x: 70, y: 392, w: 1180, h: 430 }, { x: 34, y: 402, w: 940, h: 336 });
  const C = by({ x: 1300, y: 250, w: 430, h: 480 }, { x: 34, y: 760, w: 940, h: 246 });
  const thumb = said('2', 'checklist') - 0.1;
  const camera = track([
    { t: 0, v: by([A.x + A.w / 2, 414, 1.16], whole) },
    ...by([{ t: thumb - 0.5, v: whole, dur: 0.9 }], []),
  ]);
  const { set } = desk(kit, thread, { camera });
  const SIZE = by(46, 41);
  const head = (left, right) => `<div style="height:${by(82, 76)}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${by(40, 36)}px;background:var(--surface);border-bottom:2px solid var(--border);font:600 ${by(32, 31)}px/1 var(--sans);color:var(--muted)">${left}${right}</div>`;
  el(`<div class="abs" style="left:${A.x}px;top:${A.y}px;width:${A.w}px;height:${A.h}px;${PANEL};overflow:hidden">${head('<span>First email to Oscar</span>', '<span style="font-weight:500">Tue 2 Feb</span>')}
    <div style="padding:${by('28px 40px', '24px 36px')};font:400 ${by(40, 37)}px/1.5 var(--sans);color:var(--muted)">Hi Oscar, saw you’re hiring your first support team. We use a short onboarding checklist. Who’s handling onboarding?</div></div>`, set);
  const card = el(`<div class="abs" style="left:${B.x}px;top:${B.y}px;width:${B.w}px;height:${B.h}px;${PANEL};overflow:hidden">${head('<span>Follow-up to Oscar</span>', `<span data-k="draft" style="border-radius:12px;padding:${by('12px 20px', '12px 18px')};border:2px solid var(--border);color:var(--text)">Draft</span>`)}
    <div style="padding:${by('36px 40px', '26px 36px')};font:400 ${SIZE}px/1.5 var(--sans)"><div>Hi Oscar,</div><div style="position:relative"><div data-k="old" style="position:absolute;left:0;top:0;white-space:nowrap"></div><div data-k="l1" style="white-space:nowrap"></div><div data-k="l2" style="white-space:nowrap"></div></div></div></div>`, set);
  const part = (k) => card.querySelector(`[data-k="${k}"]`);
  const old = letters(part('old'), 'Just checking in.');
  const L1 = 'Here’s the onboarding checklist I mentioned.';
  const L2 = 'Would it help if I sent the editable copy?';
  const l1 = letters(part('l1'), L1);
  const l2 = letters(part('l2'), L2);
  const t1 = spokenLetters(kit, '2', rows[1].text, L1, 0.03);
  const t2 = spokenLetters(kit, '2', rows[1].text, L2, 0.03);
  const press = said('1', 'just') - 0.02;
  const release = saidEnd('1', 'in') + 0.05;
  const gone = said('2', 'one') - 0.05;
  const ink = caret(kit, card, SIZE * 1.25);
  const shown = (spans, times, t) => { let n = 0; spans.forEach((s, i) => { const on = t >= times[i]; s.style.visibility = on ? '' : 'hidden'; if (on) n = i + 1; }); return n; };
  const dragged = (t) => prog(t, press + 0.1, release - press - 0.1, ease.inOut);
  everyFrame((t) => {
    if (t >= toPlan) return;
    const k = dragged(t);
    old.forEach((s, i) => { s.style.visibility = t < gone ? '' : 'hidden'; s.style.background = k > (i + 0.5) / old.length ? SELECTED : ''; });
    const a = shown(l1, t1, t);
    const b = shown(l2, t2, t);
    if (t < press) ink.place(t, old.at(-1));
    else if (t < gone) ink.hide();
    else if (!a) ink.place(t, old[0], { before: true });
    else if (!b) ink.place(t, l1[a - 1], { busy: a < l1.length });
    else if (t < saidEnd('2', 'copy') + 0.1) ink.place(t, l2[b - 1], { busy: b < l2.length });
    else ink.hide();
    const d = t >= said('1', 'drafts') - 0.1 && t < gone;
    Object.assign(part('draft').style, d ? { background: 'var(--primary)', color: '#fff', borderColor: 'var(--primary)' } : { background: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--border)' });
  });
  // The checklist itself, on the desk beside the draft.
  const items = ['Welcome email', 'First call', 'Account setup', 'Week-one review'];
  const page = el(`<div class="abs" style="left:${C.x}px;top:${C.y}px;width:${C.w}px;height:${C.h}px;${PANEL};padding:${by('38px 36px', '30px 36px')}">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;font:700 ${by(38, 38)}px/1.2 var(--head)"><span>Onboarding${by('<br>', ' ')}checklist</span><span style="font:600 ${by(26, 28)}px/1 var(--sans);color:var(--muted);background:var(--sunken);border-radius:10px;padding:10px 14px">PDF</span></div>
    <div style="margin-top:${by(34, 26)}px;display:grid;grid-template-columns:${by('1fr', '1fr 1fr')};gap:${by('24px', '20px 20px')};font:500 ${by(32, 33)}px/1 var(--sans)">${items.map((x) => `<div style="display:flex;align-items:center;gap:16px">${tick(by(34, 34))}${x}</div>`).join('')}</div></div>`, set);
  everyFrame((t) => {
    if (t >= toPlan) return;
    const p = prog(t, thumb, 0.55);
    move(page, { x: by(70, 0) * (1 - p), y: by(0, 60) * (1 - p), o: p });
  });
  const named = l1.slice(L1.indexOf('onboarding'), L1.indexOf('checklist') + 9);
  outline(kit, card, () => boxOf(named, card), { from: saidEnd('2', 'checklist') + 0.1, to: said('2', 'Would') - 0.1, pad: [9, 8] });
  outline(kit, card, () => boxOf(l2, card), { from: saidEnd('2', 'copy') + 0.1, to: toPlan + 1, pad: [12, 8] });

  const st = onStage(FRAME.full, camera);
  const lineY = B.y + by(82 + 36, 76 + 26) + SIZE * 2.62;
  const lineX = B.x + by(40, 36);
  const nothing = el('<i class="abs"></i>', set);
  stagePointer(thread, [
    { to: st(0, by([900, 730], [720, 700])) },
    { t: press, to: st(0, [lineX + 4, lineY]), click: nothing, travel: 0.9 },
    { t: release, to: st(0, [lineX + by(372, 332), lineY]), travel: release - press - 0.1 },
    { t: said('1', 'minute') + 0.3, to: st(0, by([760, 740], [620, 712])), travel: 0.8 },
  ], 0, gone + 0.4);

  // --- 0:15 the plan on a calendar: working days in February ---
  const plan = layer(toPlan, CARD + 0.45);
  const K = by({ x: 50, y: 34, w: 1700, h: 808, head: 100, days: 60 }, { x: 12, y: 18, w: 984, h: 994, head: 108, days: 58 });
  const cw = (K.w - 4) / 5; // inside the card's border
  const ch = (K.h - 4 - K.head - K.days) / 4;
  const replyAt = said('3', 'replies') - 0.1;
  const cal = desk(kit, plan).set; // all of it, to the end: the reply, both empty dates and "Stopped" belong together
  const grid = el(`<div class="abs" style="left:${K.x}px;top:${K.y}px;width:${K.w}px;height:${K.h}px;${PANEL};overflow:hidden">
    <div style="height:${K.head}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${by(36, 28)}px;font:700 ${by(46, 44)}px/1 var(--head)"><span>February 2027</span><span data-k="state" style="display:flex;align-items:center;gap:16px;font:600 ${by(34, 32)}px/1 var(--sans);border:2px solid var(--border);border-radius:14px;padding:16px 22px"><i data-k="dot" style="width:20px;height:20px;border-radius:50%"></i><span data-k="word"></span></span></div>
    <div style="height:${K.days}px;display:flex;border-top:2px solid var(--border);background:var(--surface);font:600 ${by(34, 34)}px/${K.days - 2}px var(--sans);color:var(--muted)">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => `<span style="width:${cw}px;padding-left:${by(20, 14)}px">${d}</span>`).join('')}</div></div>`, cal);
  const spotOf = (date) => { const week = Math.floor((date - 1) / 7); return [((date - 1) % 7) * cw, K.head + K.days + week * ch]; };
  for (let w = 0; w < 4; w++) {
    for (let d = 0; d < 5; d++) {
      const [x, y] = spotOf(w * 7 + d + 1);
      el(`<div class="abs" style="left:${x}px;top:${y}px;width:${cw}px;height:${ch}px;border-top:2px solid var(--border);${d ? 'border-left:2px solid var(--border);' : ''}padding:${by('11px 20px', '12px 14px')};font:600 ${by(34, 34)}px/1 var(--sans);color:var(--muted)">${w * 7 + d + 1}</div>`, grid);
    }
  }
  const chipIn = (date, html, css) => {
    const [x, y] = spotOf(date);
    const m = by(8, 4);
    return el(`<div class="abs" style="left:${x + m}px;top:${y + by(51, 56)}px;width:${cw - 2 * m}px;height:${ch - by(61, 64)}px;border-radius:14px;padding:${by('8px 14px', '14px 5px')};overflow:hidden;white-space:nowrap;${css}">${html}</div>`, grid);
  };
  const first = toPlan + 0.35;
  const EMAILS = [
    [2, 'First email', 1, 0, first], [5, 'Follow-up 1', 4, 3, said('3', 'three') + 0.1], [9, 'Follow-up 2', 8, 4, said('3', 'four') - 0.05],
    [15, 'Follow-up 3', 14, 6, said('3', 'follow-ups') + 0.15], [25, 'Follow-up 4', 24, 10, said('3', 'over') + 0.2],
  ];
  const gaps = said('3', 'wider') - 0.15;
  const cancel = (i) => replyAt + 0.75 + (i - 3) * 0.4;
  const chips = EMAILS.map(([date, name, day, gap], i) => {
    const mine = i === 0;
    const node = chipIn(date, `<div style="font:600 ${by(40, 32)}px/1.08 var(--sans);letter-spacing:${by(0, -0.8)}px">${name}</div><div style="display:flex;${by('justify-content:space-between;align-items:baseline', 'flex-direction:column;gap:10px')};margin-top:${by(3, 18)}px;font:500 ${by(33, 32)}px/1 var(--sans);color:${mine ? 'rgba(255,255,255,.86)' : 'var(--muted)'}">${PHONE && gap ? '' : `<span>Day ${day}</span>`}${gap ? `<span data-k="gap" style="font-weight:700;color:var(--primary);font-size:${by(36, 36)}px">+${gap} days</span>` : ''}</div>`,
      mine ? 'background:var(--primary);color:#fff;border:2px solid var(--primary)' : 'background:#ecdff8;border:2px solid #cfb2e6');
    const empty = i > 2 ? chipIn(date, '', 'border:4px dashed #bfa3d3') : null;
    return { node, empty, gap: node.querySelector('[data-k="gap"]') };
  });
  const reply = chipIn(10, `<div style="height:100%;display:flex;align-items:center;gap:${by(20, 8)}px;${by('', 'flex-direction:column;align-items:flex-start;justify-content:center')}">${envelope(by(86, 52), { stroke: '#146b49', line: 5 })}<div style="font:600 ${by(35, 32)}px/1.12 var(--sans);color:var(--success)">Oscar<br>replied</div></div>`, `background:#e4f3ec;border:3px solid var(--success);padding:0 ${by(18, 9)}px`);
  const state = (k) => grid.querySelector(`[data-k="${k}"]`);
  everyFrame((t) => {
    if (t < toPlan || t > CARD + 0.45) return;
    chips.forEach((c, i) => {
      const p = prog(t, EMAILS[i][4], 0.35);
      const off = i > 2 ? prog(t, cancel(i), 0.35, ease.lin) : 0;
      move(c.node, { y: -24 * (1 - p), o: p * (1 - off) });
      if (c.empty) c.empty.style.opacity = off;
      if (c.gap) { const g = prog(t, gaps + (i - 1) * 0.26, 0.3); move(c.gap, { y: 10 * (1 - g), o: g }); }
    });
    const r = prog(t, replyAt, 0.5);
    move(reply, { x: by(260, 0) * (1 - r), y: by(0, -40) * (1 - r), o: r });
    const ended = t >= cancel(3) - 0.05;
    state('word').textContent = ended ? 'Stopped' : 'Following up';
    const stop = t >= said('3', 'stop') - 0.1; // filled in as it's said, like "Draft" earlier
    state('dot').style.background = stop ? '#fff' : ended ? 'var(--control)' : 'var(--success)';
    Object.assign(state('state').style, stop ? { background: 'var(--primary)', color: '#fff', borderColor: 'var(--primary)' } : { background: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--border)' });
  });
  endCard({ from: CARD, action: 'Read the follow-up guide' });
}

export default { id: 'guide-follow-ups', duration: 30, endCard: 28, rows, direct };
