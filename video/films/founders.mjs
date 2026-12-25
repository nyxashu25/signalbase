// 13. Founders, 35 seconds. Words and timing: video/SCRIPTS.md.
// A notebook with three blank lines, and the three people who end up on them.
const rows = [
  { id: '1', at: 0, until: 9, lead: 0.35, pauses: { 'team.': 1.0 }, text: 'When you’re the founder, you’re also the sales team. Who are the first three people you’d write to?' },
  { id: '2', at: 9, until: 19, pauses: { 'customer.': 0.3, 'free.': 0.45 }, text: 'Pick the role, industry and location that describe your first customer. Searching is free. Reveal three work emails for two credits each.' },
  { id: '3', at: 19, until: 33, lead: 1.6, pauses: { 'call.': 0.8 }, text: 'One free seat gives you eight hundred credits a month, with no card or sales call. When the team grows, Basic covers six people for twenty-nine dollars a month.' },
];

async function shoot({ open, createWorld }) {
  const world = createWorld();
  const people = async (height) => {
    const app = await open('/app/people', { world, height, width: 1500 });
    const { page } = app;
    for (const n of ['Job title', 'Company location', 'Company industry']) await page.getByRole('button', { name: `Expand ${n} filter` }).click();
    return {
      ...app, title: page.getByPlaceholder('e.g. Finance manager'), rest: () => page.mouse.move(700, 98),
      option: (name) => page.locator('label', { hasText: new RegExp(`^${name}`) }).locator('input'),
      row: (name) => page.getByRole('row', { name: new RegExp(name) }),
      top: () => page.getByRole('button', { name: /Job title filter/ }).first().evaluate((el) => { el.closest('.overflow-y-auto').scrollTop = 0; }),
    };
  };
  const a = await people(1000);
  await a.top();
  await a.rest();
  await a.snap('start', { title: a.title });
  await a.type(a.title, 'marketing', 'title', { title: a.title });
  await a.title.press('Enter');
  await a.rest();
  await a.settle();
  await a.top();
  await a.snap('titled', { software: a.option('Software') });
  await a.option('Software').click();
  await a.rest();
  await a.settle();
  await a.top();
  await a.snap('industry', { london: a.option('London') });
  await a.option('London').click();
  await a.rest();
  await a.settle();
  await a.top();
  await a.snap('found', { maya: a.row('Maya Vale'), ines: a.row('Ines Duarte') });
  await a.close();

  const b = await people(700);
  await b.title.fill('marketing');
  await b.title.press('Enter');
  await b.settle();
  await b.option('Software').click();
  await b.settle();
  await b.option('London').click();
  await b.rest();
  await b.settle();
  await b.top();
  const access = (name) => b.row(name).getByRole('button', { name: /Access email/ });
  const email = (name) => b.row(name).locator('td').nth(4);
  const picks = [['maya', 'Maya Vale'], ['theo', 'Theo Brandt'], ['ines', 'Ines Duarte']];
  await b.snap('rows', { maya: b.row('Maya Vale'), access: access('Maya Vale') });
  for (const [i, [key, name]] of picks.entries()) {
    world.delay = 1500;
    await access(name).click();
    await b.page.waitForTimeout(150);
    await b.snap(`${key}-revealing`, {}, { settle: false });
    await b.settle(1700);
    await b.rest();
    await b.snap(`${key}-revealed`, { ...Object.fromEntries(picks.map(([k, n]) => [k, email(n)])), ...(picks[i + 1] ? { access: access(picks[i + 1][1]) } : {}) });
  }
  await b.close();

  // The plans side by side, and for the phone cut ("p-") at phone width, where each card fills the page.
  for (const [k, width, height] of [['', 1456, 900], ['p-', 440, 2600]]) {
    const p = await open('/pricing', { user: null, width, height });
    const card = (name) => p.page.getByRole('heading', { name, exact: true }).first();
    await card('Basic').scrollIntoViewIfNeeded();
    await p.snap(`${k}pricing`, { free: card('Free'), basic: card('Basic') });
    await p.close();
  }
}

async function direct(kit) {
  const { desk } = await import('./props.mjs');
  const { PHONE, FRAME, ease, prog, track, said, saidEnd, el, everyFrame, layer, at, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // --- the notebook: who does what, and three lines to fill. The same spread in both cuts. ---
  const LINES = [330, 480, 630];
  const NAMES = ['Maya Vale', 'Theo Brandt', 'Ines Duarte'];
  const page = (x, title, body) => `<div class="abs" style="left:${x}px;top:70px;width:740px;height:736px;background:var(--bg);border:2px solid var(--border);box-shadow:0 26px 60px rgba(60,0,90,.12);font:400 58px/1 var(--hand);color:#2a1038">
    <div style="position:absolute;left:64px;top:70px;font-weight:700;font-size:60px;white-space:nowrap">${title}</div>${body}</div>`;
  const rule = (y) => `<i style="position:absolute;left:64px;right:64px;top:${y}px;border-top:3px solid #cdb9dc"></i>`;
  const ink = (key, text, x, y) => `<span data-k="${key}" style="position:absolute;left:${x}px;top:${y - 78}px;line-height:1.3;white-space:nowrap;padding:0 14px 6px 0">${text}</span>`;
  const notebook = (from, to, { camera, sales = -1, names = [], shortlist }) => {
    const { set } = desk(kit, layer(from, to), { camera });
    const left = el(page(150, 'Who does what', ['Product', 'Support', 'Hiring', 'Sales'].map((job, i) => `${rule(290 + i * 120)}${ink(`job${i}`, job, 64, 290 + i * 120)}${ink(`me${i}`, 'me', 480, 290 + i * 120)}`).join('')), set);
    const right = el(page(892, 'Write to first', LINES.map((y, i) => `${rule(y)}${ink(`n${i}`, `${i + 1}.`, 64, y)}${ink(`name${i}`, NAMES[i], 150, y)}`).join('')), set);
    const list = shortlist && el(`<div class="abs" style="left:892px;top:70px;width:740px;height:736px;background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);font:700 52px/1 var(--head)">
      <div style="position:absolute;left:64px;top:78px">Shortlist</div>${LINES.map((y) => `<div style="position:absolute;left:64px;right:64px;top:${y - 100}px;height:118px;display:flex;align-items:center;gap:32px;border-bottom:2px solid var(--border)">
        <span style="width:80px;height:80px;border-radius:50%;border:4px dashed var(--control)"></span><span><i style="display:block;width:300px;height:22px;border-radius:11px;background:var(--sunken)"></i><i style="display:block;width:200px;height:18px;border-radius:9px;background:var(--sunken);margin-top:18px"></i></span></div>`).join('')}</div>`, set);
    const write = (node, t, start) => { node.style.clipPath = `inset(-10px ${100 - 100 * prog(t, start, 0.38, ease.lin)}% -10px 0)`; };
    everyFrame((t) => {
      if (t < from || t >= to) return;
      write(left.querySelector('[data-k="me3"]'), t, sales);
      NAMES.forEach((_, i) => write(right.querySelector(`[data-k="name${i}"]`), t, names[i] ?? 99));
      if (list) list.style.display = t >= shortlist ? '' : 'none';
    });
  };
  const spread = by([895, 438, 1], [520, 438, 1.22]);
  const jobs = by([700, 470, 1.18], [520, 460, 1.3]);
  const lines = by([1262, 460, 1.18], [1262, 445, 1.28]);

  // 0:00 The founder does everything, sales included. Three names to find.
  const appFrom = 7.9;
  const who = said('1', 'Who') - 0.45;
  const card = saidEnd('1', 'to') + 0.25;
  notebook(0, appFrom, {
    sales: said('1', 'sales') - 0.05, shortlist: card,
    camera: track([{ t: 0, v: spread }, { t: 0.2, v: jobs, dur: 2.2 }, { t: who, v: lines, dur: 1.2 }, { t: card, v: by([1262, 440, 1.24], [1262, 438, 1.33]), dur: 1.6, ease: ease.out }]),
  });

  // 0:08 Role, industry, location: the real filters.
  const toOpen = said('2', 'Reveal') - 0.55;
  const toNames = saidEnd('2', 'each') + 0.65;
  const search = layer(appFrom, toOpen);
  const typing = said('2', 'role') - 0.85;
  const titled = typing + 0.9;
  const industry = said('2', 'industry') + 0.18;
  const london = said('2', 'location') + 0.32;
  const results = london + 1.15; // the picture stays on "London, UK" for a second first
  const free = said('2', 'Searching') - 0.5;
  const found = { at: by([798, 378], [599, 402]), w: by(844, 450) }; // only the people: cropped before the buttons (phone: before the company)
  const held = { ...found, at: by([798, 371], [599, 396]) }; // the same under the label, where the window is lower
  const parked = by([1000, 536], [700, 575]);
  const r1 = said('2', 'Reveal') + 0.27;
  const r2 = said('2', 'work') + 0.38;
  const r3 = said('2', 'two') + 0.28;
  appWindow(search, {
    states: [
      { t: 0, shot: 'start' }, ...Array.from({ length: 10 }, (_, i) => ({ t: typing + 0.13 + i * 0.07, shot: `title-${i}` })),
      { t: titled, shot: 'titled' }, { t: industry + 0.1, shot: 'industry' }, { t: london + 0.1, shot: 'found' },
    ],
    view: [
      { t: 0, at: by([345, 390], [300, 390]), w: by(720, 460) },
      { t: titled + 0.05, at: by([345, 800], [300, 780]), w: by(720, 460), dur: 0.55 },
      { t: results, ...found, dur: 1.05 },
      { t: free, ...held, dur: 0.6 },
    ],
    frame: [{ t: 0, v: FRAME.full }, { t: free, v: FRAME.label, dur: 0.6 }],
    pointer: [
      { to: at('start', 'title', 190, 110) },
      { t: typing, to: at('start', 'title', -40, 8), click: ['start', 'title'], travel: 0.5 },
      { t: industry, to: at('titled', 'software', 2, 3), click: ['titled', 'software'], travel: 0.5 },
      { t: london, to: at('industry', 'london', 2, 3), click: ['industry', 'london'], travel: 0.32 },
      { t: results + 1.05, to: parked, travel: 1.05 },
    ],
  });
  label(search, 'Searching: 0 credits', { from: said('2', 'Searching') - 0.15, to: toOpen, strong: true });
  const open = layer(toOpen, toNames);
  appWindow(open, {
    states: [
      { t: 0, shot: 'rows' }, ...[[r1, 'maya'], [r2, 'theo'], [r3, 'ines']].flatMap(([t, k]) => [{ t: t + 0.1, shot: `${k}-revealing` }, { t: t + 0.38, shot: `${k}-revealed` }]),
    ],
    view: [{ t: 0, ...held }, { t: toOpen, at: by([1130, 355], [1165, 370]), w: by(770, 474), dur: 0.6 }],
    frame: [{ t: 0, v: FRAME.label }, { t: toOpen, v: FRAME.full, dur: 0.5 }],
    pointer: [
      { to: parked },
      { t: r1, to: at('rows', 'access', 6, 6), click: ['rows', 'access'], travel: r1 - 0.22 - toOpen },
      { t: r2, to: at('maya-revealed', 'access', 6, 6), click: ['maya-revealed', 'access'], travel: 0.35 },
      { t: r3, to: at('theo-revealed', 'access', 6, 6), click: ['theo-revealed', 'access'], travel: 0.32 },
    ],
    marks: [[r1, 'maya'], [r2, 'theo'], [r3, 'ines']].map(([t, k]) => ({ from: t + 0.45, to: 20, on: ['ines-revealed', k], pad: [-6, -8] })),
  });

  // 0:18 Three lines, three names.
  const seat = said('3', 'One') - 0.12;
  notebook(toNames, seat, { sales: 0, names: [0.06, 0.36, 0.66].map((d) => toNames + d), camera: track([{ t: 0, v: lines }]) });

  // 0:20 One seat, then the block of six. The prices are the real page's.
  const grow = said('3', 'When') - 0.1;
  const home = saidEnd('3', 'month', 1) + 0.4;
  const plans = layer(seat, home);
  const [cx, cy, cw, ch] = by([60, 48, 960, 876], [36, 36, 1008, 470]);
  const G = by({ w: 960, h: 600, size: 190, cols: [200, 480, 760], rows: [165, 425] }, { w: 560, h: 470, size: 126, cols: [110, 280, 450], rows: [140, 330] });
  const person = (first) => `<svg viewBox="0 0 24 24" width="58%" height="58%" fill="none" stroke="${first ? '#fff' : 'var(--primary)'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.500-6s6.700 2 7.500 6"/></svg>`;
  const block = el(`<div class="abs" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px;background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden">
    <div data-k="grid" style="position:absolute;left:0;top:0;width:${G.w}px;height:${G.h}px;transform-origin:0 0">${Array.from({ length: 6 }, (_, i) => `<div data-k="s${i}" style="position:absolute;left:${G.cols[i % 3] - G.size / 2}px;top:${G.rows[Math.floor(i / 3)] - G.size / 2}px;width:${G.size}px;height:${G.size}px;border-radius:50%;border:4px dashed var(--control)"><div data-k="p" style="position:absolute;inset:-4px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${i ? 'var(--sunken)' : 'var(--primary)'}">${person(!i)}</div></div>`).join('')}</div>
    <div style="position:absolute;${by('left:0;right:0;bottom:0;height:250px;padding:44px 60px;border-top:2px solid var(--border)', 'left:560px;right:0;top:0;bottom:0;padding:130px 30px 0 40px;border-left:2px solid var(--border)')};background:var(--bg)">
      ${['a', 'b'].map((k) => `<div data-k="${k}" style="position:absolute"><div style="font:700 ${by(60, 50)}px/1.15 var(--head);white-space:nowrap">${k === 'a' ? '1 free seat' : by('6 people on Basic', '6 people<br>on Basic')}</div><div data-k="${k}2" style="font:500 ${by(44, 40)}px/1.35 var(--sans);color:var(--muted);margin-top:16px">${k === 'a' ? by('No card, no sales call', 'No card,<br>no sales call') : '$29 a month'}</div></div>`).join('')}
    </div></div>`, plans);
  const part = (k) => block.querySelector(`[data-k="${k}"]`);
  const many = said('3', 'Basic') - 0.15;
  everyFrame((t) => {
    if (t < seat || t >= home) return;
    const p = prog(t, grow, 1.1, ease.inOut);
    const near = by(2.1, 1.9);
    const s = near + (1 - near) * p;
    // Close: the first seat in the middle. Far: the whole block.
    const x = G.cols[0] + (G.w / 2 - G.cols[0]) * p;
    const y = G.rows[0] + (G.h / 2 - G.rows[0]) * p;
    part('grid').style.transform = `translate(${G.w / 2 - x * s}px,${G.h / 2 - y * s}px) scale(${s})`;
    for (let i = 0; i < 6; i++) {
      const on = i ? prog(t, many + (i - 1) * 0.2, 0.3) : 1;
      const node = part(`s${i}`);
      node.style.opacity = i ? prog(t, grow, 0.5) : 1;
      node.firstChild.style.opacity = on;
      node.firstChild.style.transform = `scale(${0.7 + 0.3 * on})`;
    }
    part('a').style.opacity = 1 - prog(t, grow, 0.25);
    part('a2').style.opacity = prog(t, said('3', 'no') - 0.1, 0.35);
    part('b').style.opacity = prog(t, many, 0.35);
    part('b2').style.opacity = prog(t, said('3', 'twenty-nine') - 0.1, 0.35);
  });
  const plan = by('pricing', 'p-pricing');
  appWindow(plans, {
    states: [{ t: 0, shot: plan }],
    view: [{ t: 0, at: at(plan, 'free', 0, by(140, 73)), w: by(318, 440) }, { t: grow, at: at(plan, 'basic', 0, by(140, 73)), w: by(318, 440), dur: 1.1 }],
    frame: [{ t: 0, v: by([1060, 48, 800, 876], [36, 530, 1008, 536]) }],
  });
  // The real card's own "800 credits / month", outlined while it's said (the camera is still).
  const credits = el(`<div class="abs" style="left:${by(1128, 103)}px;top:${by(589, 987)}px;width:${by(364, 336)}px;height:${by(55, 50)}px;border-radius:14px;box-shadow:inset 0 0 0 6px var(--primary);z-index:6"></div>`, plans);
  const eight = said('3', 'eight') - 0.1;
  const next = said('3', 'no') - 0.1; // "No card" takes over
  everyFrame((t) => { credits.style.opacity = t < eight || t >= next + 0.25 ? 0 : Math.min(prog(t, eight, 0.25), 1 - prog(t, next, 0.25, ease.lin)); });

  // 0:31 Back to the three names.
  notebook(home, 33.45, { sales: 0, names: [0, 0, 0], camera: track([{ t: 0, v: lines }, { t: home, v: by([1262, 445, 1.28], [1262, 440, 1.36]), dur: 2.6, ease: ease.out }]) });
  endCard({ from: 33, action: 'Start your first search' });
}

export default { id: 'founders', duration: 35, endCard: 33, rows, shoot, direct };
