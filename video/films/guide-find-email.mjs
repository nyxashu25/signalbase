// 27. How to find someone's email address, 30 seconds. Words and timing: video/SCRIPTS.md.
// One published address gives away the pattern; swapping in another name gives a guess, not proof.
import { desk, sticky } from './props.mjs';
import { PANEL, SELECTED, boxOf, caret, from, letters, onStage, photographGuide, spokenLetters } from './guide-kit.mjs';

const rows = [
  { id: '1', at: 0, until: 6, lead: 0.35, pauses: { 'Loomvale.': 0.35 }, text: 'You found one public email at Loomvale. Can it help you reach someone else there?' },
  { id: '2', at: 6, until: 17, pauses: { 'sign.': 0.35, 'Chen.': 0.8 }, text: 'Look at the part before the at sign. This company used first name, dot, last name for Iris Chen. Try the pattern with Maya Vale.' },
  { id: '3', at: 17, until: 28, pauses: { 'clue.': 0.4, 'it.': 0.3, 'pattern?': 0.25 }, text: 'That gives you a clue. Check the address before you use it. Can’t find a pattern? Try a public profile, an email finder or a mutual introduction.' },
];

/** A heading as wide as its words, not as its column. */
const words = (heading) => ({ first: () => ({ evaluate: () => heading.evaluate((el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  const b = range.getBoundingClientRect();
  return { x: b.x, y: b.y, w: b.width, h: b.height, radius: 0, behind: '#fff' };
}) }) });

async function shoot(studio) {
  const path = '/blog/how-to-find-someones-email-address';
  const step = (page) => page.locator('li', { hasText: 'Run it through an email verifier' }).last();
  await photographGuide(studio, path, 'check', {
    top: (page) => page.getByRole('heading', { name: 'How do you check a guessed email address?' }), heights: [760, 860],
    targets: (page) => ({ heading: page.getByRole('heading', { name: 'How do you check a guessed email address?' }), step: words(step(page).locator('p').first()), text: step(page).locator('p').nth(1) }),
  });
  const table = (page) => page.getByRole('region', { name: 'Method, Works best when, Watch out for' });
  await photographGuide(studio, path, 'ways', {
    top: (page) => page.getByRole('heading', { name: 'What are the ways to find someone’s email address?' }), heights: [1200, 1200],
    targets: (page) => Object.fromEntries([['website', 'Company website'], ['pattern', 'Email pattern'], ['profiles', 'LinkedIn and profiles'], ['finder', 'Email finder tool'], ['mutual', 'Mutual contact']]
      .flatMap(([key, name]) => [[key, table(page).getByRole('row', { name: new RegExp(`^${name}`) })], [`${key}-name`, table(page).getByRole('rowheader', { name })]])),
  });
}

function direct(kit) {
  const { PHONE, FRAME, prog, ease, track, said, saidEnd, el, move, everyFrame, layer, appWindow, stagePointer, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const CARD = 28;
  const size = by('w', 'p');

  // --- 0:00 the company's contact page, one address on it ---
  const toPattern = said('2', 'Look') - 0.12;
  const site = layer(0, toPattern);
  const S = by({ x: 170, y: 44, w: 1460, h: 900 }, { x: 34, y: 34, w: 940, h: 1100 });
  const look = desk(kit, site, { camera: track([{ t: 0, v: [FRAME.full[2] / 2, FRAME.full[3] / 2, 1] }, { t: said('1', 'one') - 0.5, v: by([900, 409, 1.2], [504, 502, 1.06]), dur: 1.5 }]) });
  const line = (w) => `<div style="height:${by(18, 18)}px;width:${w};border-radius:9px;background:var(--sunken);margin-top:18px"></div>`;
  const page = el(`<div class="abs" style="left:${S.x}px;top:${S.y}px;width:${S.w}px;height:${S.h}px;${PANEL};overflow:hidden">
    <div style="height:${by(96, 96)}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${by(64, 44)}px;border-bottom:2px solid var(--border);font:500 ${by(30, 30)}px/1 var(--sans);color:var(--muted)"><b style="font:700 ${by(40, 40)}px/1 var(--head);color:var(--text)">Loomvale</b><span style="display:flex;gap:${by(52, 34)}px"><span>Product</span><span>About</span><span style="color:var(--text);font-weight:600">Contact</span></span></div>
    <div style="padding:${by('48px 64px', '50px 44px')}">
      <div style="font:700 ${by(66, 64)}px/1.1 var(--head)">Contact us</div>
      <div style="font:400 ${by(34, 36)}px/1.45 var(--sans);color:var(--muted);margin-top:18px">Writing about Loomvale? Our press contact can help.</div>
      <div style="margin-top:${by(40, 44)}px;border:2px solid var(--border);border-radius:18px;background:var(--surface);padding:${by('36px 44px', '40px 36px')}">
        <div style="font:500 ${by(30, 32)}px/1 var(--sans);color:var(--muted)">Press</div>
        <div style="font:600 ${by(44, 46)}px/1 var(--sans);margin-top:20px">Iris Chen</div>
        <div data-k="mail" style="display:inline-block;font:600 ${by(52, 54)}px/1.1 var(--sans);margin-top:40px;color:var(--text)">iris.chen@loomvale.example</div>
      </div>
      <div style="margin-top:40px">${line('78%')}${line('64%')}${line('70%')}</div>
    </div></div>`, look.set);
  const mail = page.querySelector('[data-k="mail"]');
  // "Someone else there": the person to reach, on a note.
  const N = by({ x: 1150, y: 480, w: 400, h: 258, r: 3 }, { x: 540, y: 720, w: 380, h: 258, r: 3 });
  const note = sticky(kit, look.set, { ...N, size: 40, lines: ['Maya Vale', 'Marketing lead', 'email?'] });
  note.style.padding = '26px 34px';
  everyFrame((t) => {
    const p = prog(t, said('1', 'someone') - 0.15, 0.45);
    note.style.transform = `translate(${60 * (1 - p)}px,${30 * (1 - p)}px) rotate(${N.r + 4 * (1 - p)}deg)`;
    note.style.opacity = p;
  });
  // A ring drawn around the address, the way you'd circle it.
  const ring = el('<svg class="abs" style="overflow:visible;z-index:4"><rect fill="none" stroke="var(--primary)" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/></svg>', page);
  const drawn = said('1', 'public') - 0.1;
  everyFrame((t) => {
    if (t >= toPattern) return;
    const b = boxOf([mail], page);
    const r = ring.firstChild;
    const [px, py] = [30, 20];
    move(ring, { x: b.x - px, y: b.y - py });
    for (const [k, v] of Object.entries({ width: b.w + 2 * px, height: b.h + 2 * py, rx: b.h / 2 + py })) r.setAttribute(k, v);
    ring.style.opacity = t < drawn ? 0 : 1;
    r.setAttribute('stroke-dashoffset', 100 * (1 - prog(t, drawn, 0.7, ease.inOut)));
  });

  // --- 0:06 the pattern: Iris Chen's address, then Maya Vale's ---
  const toGuide = said('3', 'Check') - 0.3;
  const pattern = layer(toPattern, toGuide);
  const big = desk(kit, pattern);
  const F = by(98, 56); // the address
  const base = by(400, 460); // where the address sits
  const right = by(1652, 932); // the end of the domain never moves
  const css = `position:absolute;top:0;white-space:pre;font:600 ${F}px/1.2 var(--sans)`;
  const card = el(`<div class="abs" style="left:${by(70, 24)}px;top:${base - by(70, 60)}px;width:${by(1660, 960)}px;height:${F * 1.2 + by(140, 120)}px;${PANEL}"></div>`, big.set);
  const wrap = el(`<div class="abs" style="left:0;top:${base}px;width:100%;height:${F * 1.2}px"></div>`, big.set);
  const domain = el(`<div style="${css};right:${big.w - right}px">@loomvale.example</div>`, wrap);
  const put = (text) => { const n = el(`<div style="${css};left:0;transform-origin:0 0"></div>`, wrap); return { n, s: letters(n, text) }; };
  const parts = { iris: put('iris'), chen: put('chen'), maya: put('maya'), vale: put('vale'), dot: put('.') };
  const ink = caret(kit, wrap, F * 1.05);

  const T = { first: said('2', 'first') - 0.08, dot: said('2', 'dot') - 0.05, last: said('2', 'last') - 0.08, iris: said('2', 'Iris') - 0.1, chen: said('2', 'Chen') - 0.05 };
  const text2 = rows[1].text;
  const mayaAt = spokenLetters(kit, '2', text2, 'Maya', 0.12);
  const valeAt = spokenLetters(kit, '2', text2, 'Vale.', 0.38).slice(0, 4);
  const pick1 = said('2', 'pattern') - 0.05; // "iris" selected
  const pick2 = mayaAt[3] + 0.16; // "chen" selected
  const done = valeAt[3] + 0.2;

  // The person's name above, and what each piece is below.
  const nameY = base - by(230, 210);
  const person = (text) => el(`<div class="abs" style="left:0;top:${nameY}px;white-space:pre;font:700 ${by(76, 66)}px/1.2 var(--head)">${text}</div>`, big.set);
  const irisName = person('Iris Chen');
  const mayaName = person('Maya Vale');
  // The pattern in words, one piece at a time.
  const pieces = el(`<div class="abs" style="left:${by(70, 34)}px;top:${base + F * 1.2 + by(108, 100)}px;display:flex;align-items:center;gap:${by(18, 14)}px;font:600 ${by(54, 46)}px/1 var(--sans);color:var(--primary)">${[['first', 'first name'], ['dot', 'dot'], ['last', 'last name']].map(([k, w]) => `<span data-k="${k}" style="background:var(--bg);border:2px solid var(--border);border-radius:16px;padding:${by('20px 28px', '18px 24px')};white-space:nowrap">${w}</span>`).join('')}</div>`, big.set);
  const tags = Object.fromEntries(['first', 'dot', 'last'].map((k) => [k, pieces.querySelector(`[data-k="${k}"]`)]));
  const bar = () => el(`<div class="abs" style="left:0;top:${base + F * 1.2 + by(6, 4)}px;height:${by(9, 7)}px;border-radius:5px;background:var(--primary);transform-origin:0 50%"></div>`, big.set);
  const bars = { first: bar(), last: bar() };
  const maybe = el(`<div class="label strong" style="left:0;top:0;font-size:${by(42, 40)}px">Possible address</div>`, big.set);
  const edge = el(`<div class="abs" style="left:${by(70, 24)}px;top:${base - by(70, 60)}px;width:${by(1660, 960)}px;height:${F * 1.2 + by(140, 120)}px;border:5px dashed var(--primary);border-radius:22px"></div>`, big.set);
  const guess = said('3', 'clue') - 0.12;

  everyFrame((t) => {
    if (t < toPattern || t >= toGuide) return;
    const at_ = right - domain.offsetWidth; // the @ stays put
    const count = (times) => times.filter((x) => t >= x).length;
    const typedMaya = count(mayaAt);
    const typedVale = count(valeAt);
    // The last name: "chen" until its first letter is replaced.
    const wLast = track([{ t: 0, v: [parts.chen.n.offsetWidth] }, { t: valeAt[0], v: [parts.vale.n.offsetWidth], dur: valeAt[3] - valeAt[0] + 0.05 }])(t)[0];
    const xLast = at_ - wLast;
    const xDot = xLast - parts.dot.n.offsetWidth;
    const wFirst = track([{ t: 0, v: [parts.iris.n.offsetWidth] }, { t: mayaAt[0], v: [parts.maya.n.offsetWidth], dur: mayaAt[3] - mayaAt[0] + 0.05 }])(t)[0];
    const xFirst = xDot - wFirst;
    const show = (p, x, on, letters_ = 99) => {
      move(p.n, { x, o: on ? 1 : 0 });
      p.s.forEach((s, i) => { s.style.visibility = i < letters_ ? '' : 'hidden'; });
    };
    show(parts.iris, xFirst, !typedMaya);
    show(parts.maya, xFirst, typedMaya, typedMaya);
    show(parts.chen, xLast, !typedVale);
    show(parts.vale, xLast, typedVale, typedVale);
    show(parts.dot, xDot, true);
    parts.iris.n.style.background = t >= pick1 ? SELECTED : '';
    parts.chen.n.style.background = t >= pick2 ? SELECTED : '';
    const typing = t >= mayaAt[0] && t < done;
    if (typing && t < pick2) ink.place(t, parts.maya.s[typedMaya - 1], { busy: true, dx: xFirst });
    else if (typing && typedVale) ink.place(t, parts.vale.s[typedVale - 1], { busy: true, dx: xLast });
    else ink.hide();

    const dim = prog(t, said('2', 'before') - 0.1, 0.5, ease.inOut);
    domain.style.color = `color-mix(in srgb, var(--control) ${100 * dim}%, var(--text))`;
    const b1 = prog(t, T.first, 0.35);
    const b2 = prog(t, T.last, 0.35);
    // "Look at the part before the at sign": one line under all of it, then one per name.
    const whole = prog(t, said('2', 'part') - 0.1, 0.45) * (1 - prog(t, T.first - 0.02, 0.05, ease.lin));
    const under = (node, x, w, k, o) => { node.style.width = `${w}px`; move(node, { x, o }); node.style.transform += ` scaleX(${k})`; };
    if (whole > 0) under(bars.first, xFirst, at_ - xFirst - 6, whole, 1);
    else under(bars.first, xFirst, wFirst, b1, b1 > 0 ? 1 : 0);
    under(bars.last, xLast, wLast - 4, b2, b2 > 0 ? 1 : 0);
    for (const [k, when] of [['first', T.first], ['dot', T.dot], ['last', T.last]]) {
      const p = prog(t, when, 0.35);
      move(tags[k], { y: 16 * (1 - p), o: p });
    }
    const names = prog(t, T.iris, 0.4);
    // Gone before the next name comes in, so the two never overlap.
    const swap = prog(t, said('2', 'Maya') - 0.4, 0.22, ease.lin);
    const nx = by(70, 34);
    move(irisName, { x: nx, y: 14 * (1 - names), o: names * (1 - swap) });
    const m = prog(t, said('2', 'Maya') - 0.15, 0.35);
    move(mayaName, { x: nx, y: 14 * (1 - m), o: m });
    const g = prog(t, guess, 0.35);
    move(maybe, { x: by(1730, 984) - maybe.offsetWidth, y: nameY + by(2, 0) + 14 * (1 - g), o: g });
    edge.style.opacity = g;
  });

  // Each name is picked with the pointer, then typed over.
  const press = el('<i class="abs"></i>', big.set);
  const st = onStage(FRAME.full);
  const y = base + F * 0.93;
  stagePointer(pattern, [
    { to: st(0, by([620, 760], [560, 860])) },
    { t: pick1, to: st(0, by([330, y], [190, y])), click: press, travel: 0.7 },
    { t: pick2, to: st(0, by([640, y], [350, y])), click: press, travel: 0.42 },
    { t: done + 0.6, to: st(0, by([1240, 730], [760, 860])), travel: 0.8 },
  ], pick1 - 1.1, toGuide);

  // --- 0:18 the guide: check it first, then the other ways in ---
  const other = said('3', 'Can’t') - 0.2;
  const checkIt = layer(toGuide, other);
  const c = `check-${size}`;
  appWindow(checkIt, {
    states: [{ t: 0, shot: c }],
    view: [{ t: 0, ...from(kit, c, 'heading', by(640, 430), 100) }, { t: toGuide + 0.35, ...from(kit, c, 'heading', by(620, 430), 20), dur: 1.3 }],
    marks: [{ from: said('3', 'address') - 0.1, to: other + 1, on: [c, 'step'], pad: [8, 5] }],
  });
  const routes = layer(other, CARD + 0.45);
  const w = `ways-${size}`;
  const on = (k) => [w, by(k, `${k}-name`)];
  const route = (k, word, to = CARD + 1) => ({ from: said('3', word) - 0.15, to, on: on(k), pad: [-4, -4] });
  // Phone: the page shows two columns and a slice of the third, so stay on the two.
  const rowsFrom = (k, above) => (PHONE ? { ...from(kit, w, k, 350, above), at: [183, from(kit, w, k, 350, above).at[1]] } : from(kit, w, k, 640, above));
  appWindow(routes, {
    states: [{ t: 0, shot: w }],
    view: [
      { t: 0, ...rowsFrom('website', by(67, 60)) },
      { t: said('3', 'Try') - 0.4, ...rowsFrom('profiles', by(40, 12)), dur: 1.1 },
      { t: said('3', 'mutual') - 0.75, ...rowsFrom('finder', by(12, 61)), dur: 0.8 },
    ],
    marks: [{ from: said('3', 'pattern') - 0.15, to: said('3', 'Try') + 0.1, on: on('pattern'), pad: [-4, -4] }, route('profiles', 'profile', said('3', 'mutual') - 0.3), route('finder', 'finder'), route('mutual', 'mutual')],
  });
  endCard({ from: CARD, action: 'Read the email-finding guide' });
}

export default { id: 'guide-find-email', duration: 30, endCard: 28, rows, shoot, direct };
