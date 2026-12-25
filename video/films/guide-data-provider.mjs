// 30. How to choose a B2B data provider, 30 seconds. Words and timing: video/SCRIPTS.md.
// The buyer brings the answers, runs the same names through every tool, and DataPit is one more candidate.
const rows = [
  { id: '1', at: 0, until: 4, lead: 0.35, text: 'Bring an answer key to your next data demo.' },
  { id: '2', at: 4, until: 16, pauses: { 'contacts.': 0.5, 'tool.': 0.9 }, text: 'Take fifty to a hundred known contacts. Look up the same people in each tool. Mark missing records separately from records with the wrong details.' },
  { id: '3', at: 16, until: 28, pauses: { 'too.': 0.4, 'terms.': 0.6 }, text: 'For a small group you have reason to email, track bounces too. Compare credit costs, data sources and contract terms. Run the same test on us.' },
];
const CHECKS = [['cost', 'What a credit buys'], ['source', 'Data rights'], ['terms', 'Contract terms']];

async function shoot({ open }) {
  // The guide's own checklist, once per cut: a narrow page, so its words are large.
  for (const [name, width] of [['checks-w', 760], ['checks-p', 430]]) {
    const g = await open('/blog/how-to-choose-a-b2b-data-provider', { user: null, width, height: 1500 });
    const row = (check) => g.page.getByRole('row', { name: new RegExp(`^${check}`) });
    await row('Coverage').evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 200, behavior: 'instant' }));
    // The check and what good looks like; the red flags in the third column stay out of the picture.
    const good = (check) => ({ first: () => ({ evaluate: () => row(check).evaluate((tr) => {
      const [a, b] = [tr.children[0].getBoundingClientRect(), tr.children[1].getBoundingClientRect()];
      return { x: a.x, y: a.y, w: b.right - a.x, h: a.height, radius: 0, behind: '#fff' };
    }) }) });
    await g.snap(name, Object.fromEntries(CHECKS.map(([k, check]) => [k, good(check)])));
    await g.close();
  }
}

async function direct(kit) {
  const { desk, sticky } = await import('./props.mjs');
  const { PHONE, FRAME, ease, prog, track, said, el, everyFrame, layer, box: shotBox, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const PAPER = 'background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden';

  // --- the test sheet: people the buyer already knows, what they know about them, and a column for each tool ---
  // [name, company, the known job title, what tool A says, what tool B says]; '' = no record found
  const PEOPLE = [
    ['Maya Vale', 'Loomvale', 'Marketing lead', 'Marketing lead', 'Marketing lead'], ['Tomas Berg', 'Vanteo Health', 'Finance director', 'Finance director', 'Sales director'],
    ['Priya Nair', 'Mirrolab', 'Marketing director', '', 'Marketing director'], ['Hana Sato', 'Orbitwell', 'Head of sales', 'Head of sales', 'Head of sales'],
    ['Jonas Keller', 'Harborly', 'Procurement lead', 'Procurement lead', 'Procurement lead'], ['Ruth Adeyemi', 'Pinecove Foods', 'Marketing manager', 'Marketing manager', 'Marketing manager'],
    ['Oscar Lind', 'Loomvale', 'Operations lead', 'Operations lead', 'Operations lead'], ['Elif Demir', 'Orbitwell', 'Marketing lead', 'Marketing lead', 'Marketing lead'],
  ];
  // Wide: four columns. Phone: the known title sits under the name, so the text can stay large.
  const G = by({ x: 70, w: 1660, name: 400, key: 420, tool: 420, row: 128, head: 96 }, { x: 34, w: 940, name: 330, key: 0, tool: 305, row: 164, head: 92 });
  const T = { name: by(38, 38), sub: by(28, 28), cell: by(36, 30) };
  const NARROW = by(G.name + G.key, 520); // the sheet before the tools' columns are added
  const top = 54;
  const toolX = (i) => G.name + G.key + i * G.tool;
  const checks = said('3', 'Compare') - 0.2;
  const sheetOn = layer(0, checks);
  const bounce = said('3', 'track') - 0.15;
  const small = said('3', 'small') - 0.1;
  const look = said('2', 'Look') - 0.2;
  const missing = said('2', 'missing') - 0.05;
  const wrong = said('2', 'wrong') - 0.1;
  const cover = said('1', 'answer') + 0.1;
  const mid = G.x + NARROW / 2;
  const whole = by([900, 450, 1.04], [504, 515, 1]);
  const { set } = desk(kit, sheetOn, {
    camera: track([
      { t: 0, v: [mid, by(376, 376), by(1.28, 1.5)] }, { t: 0.15, v: [mid, by(322, 330), by(1.52, 1.75)], dur: 2.6 },
      { t: said('2', 'Take') - 1.1, v: by([860, 610, 0.92], [508, 700, 0.98]), dur: 1.45 }, // room for the note, before "fifty"
      { t: look, v: whole, dur: 1 },
      { t: missing - 0.5, v: by([900, 432, 1.08], [504, 480, 1.04]), dur: 1.1 },
      { t: small - 0.3, v: by([900, 330, 1.05], [504, 440, 1.04]), dur: 1 },
    ]),
  });
  const cell = (x, w, h, html, more = '') => `<div style="position:absolute;left:${x}px;top:0;width:${w}px;height:${h}px;display:flex;flex-direction:column;justify-content:center;padding:0 ${by(32, 16)}px;white-space:nowrap;${more}">${html}</div>`;
  const tag = (k, text) => `<span data-k="${k}" style="align-self:flex-start;display:inline-flex;align-items:center;height:${by(50, 48)}px;padding:0 16px;border-radius:12px;font:600 ${by(29, 28)}px/1 var(--sans);${k === 'missing' ? 'border:3px dashed var(--control);color:var(--text)' : 'background:var(--primary);color:#fff;margin-top:6px'}">${text}</span>`;
  const known = (title) => `<span style="position:relative;display:inline-block;align-self:flex-start;font:500 ${by(T.cell, 30)}px/1.35 var(--sans)">${title}<i data-k="cover" style="position:absolute;left:-10px;right:-10px;top:0;bottom:0;border-radius:10px;background:var(--primary-soft,#d8b9ef);transform-origin:0 50%"></i></span>`;
  const sheet = el(`<div class="abs" style="left:${G.x}px;top:${top}px;width:${G.w}px;height:${G.head + PEOPLE.length * G.row}px;${PAPER}"></div>`, set);
  const headStyle = `font:700 ${by(38, 34)}px/1 var(--head)`;
  el(`<div style="position:absolute;left:0;right:0;top:0;height:${G.head}px;background:var(--surface);border-bottom:2px solid var(--border);${headStyle}">
    ${cell(0, G.name, G.head, by('Who', 'Answer key'))}${PHONE ? '' : cell(G.name, G.key, G.head, 'Answer key')}</div>`, sheet);
  const heads = ['Tool A', 'Tool B'].map((name, i) => el(`<div style="position:absolute;left:${toolX(i)}px;top:0;width:${G.tool}px;height:${G.head + PEOPLE.length * G.row}px;border-left:2px solid var(--border);${headStyle}">${cell(0, G.tool, G.head, name)}</div>`, sheet));
  const lines = PEOPLE.map(([name, company, title, a, b], r) => el(`<div style="position:absolute;left:0;top:${G.head + r * G.row}px;width:${G.w}px;height:${G.row}px;border-bottom:2px solid var(--border)">
      ${cell(0, G.name, G.row, `<b style="font:600 ${T.name}px/1.2 var(--sans)">${name}</b><span style="font:400 ${T.sub}px/1.35 var(--sans);color:var(--muted)">${company}</span>${PHONE ? known(title) : ''}`)}
      ${PHONE ? '' : cell(G.name, G.key, G.row, known(title))}
      ${[a, b].map((text, i) => cell(toolX(i), G.tool, G.row, text ? `<span data-k="v">${text}</span>${text === title ? '' : tag('wrong', 'Wrong details')}` : tag('missing', 'Missing'), `font:500 ${T.cell}px/1.3 var(--sans)`).replace('<div ', `<div data-k="t${i}" `)).join('')}
    </div>`, sheet));
  const shown = (r, i) => look + 0.75 + r * 0.24 + i * 0.12; // the same person, in one tool and then the other
  // A small group: the two addresses there is a reason to write to, with a box to fill in for each tool.
  const GROUP = [0, 1];
  const boxes = lines.map((line, r) => (GROUP.includes(r) ? [0, 1].map((i) => el(`<div style="position:absolute;left:${toolX(i)}px;top:0;width:${G.tool}px;height:${G.row - 2}px;background:var(--bg);display:flex;align-items:center;gap:18px;padding:0 ${by(32, 24)}px;border-left:2px solid var(--border);font:500 ${by(36, 34)}px/1 var(--sans);opacity:0"><i style="width:${by(50, 48)}px;height:${by(50, 48)}px;border:4px solid var(--control);border-radius:10px"></i>Bounced</div>`, line)) : []));
  const note = sticky(kit, set, { x: by(1030, 584), y: by(420, 560), w: by(560, 392), h: by(400, 320), size: by(66, 46), lines: ['50 to 100', 'people you', 'already know'] });
  const noted = said('2', 'fifty') - 0.1;
  everyFrame((t) => {
    if (t >= checks) return;
    sheet.style.width = `${NARROW + (G.w - NARROW) * prog(t, look, 0.7, ease.inOut)}px`;
    note.style.opacity = Math.min(prog(t, noted, 0.2), 1 - prog(t, look - 0.1, 0.25));
    note.style.transform = `translate(0,${40 * (1 - prog(t, noted, 0.45))}px) rotate(3deg)`;
    // The answers are covered while the tools are asked, and uncovered to mark what came back.
    const hide = prog(t, cover, 0.5, ease.inOut);
    const show = prog(t, missing - 0.55, 0.45, ease.inOut);
    heads.forEach((n, i) => { n.style.opacity = prog(t, look + i * 0.15, 0.4); });
    lines.forEach((line, r) => {
      line.querySelector('[data-k="cover"]').style.transform = `scaleX(${prog(t, cover + r * 0.07, 0.45) * (hide > 0 ? 1 : 0) * (1 - show)})`;
      [0, 1].forEach((i) => {
        const c = line.querySelector(`[data-k="t${i}"]`);
        const v = c.querySelector('[data-k="v"]');
        if (v) v.style.opacity = prog(t, shown(r, i), 0.2);
        const m = c.querySelector('[data-k="missing"]');
        if (m) { m.style.opacity = prog(t, missing, 0.25); m.style.transform = `scale(${1.25 - 0.25 * prog(t, missing, 0.3)})`; }
        const w = c.querySelector('[data-k="wrong"]');
        if (w) {
          const k = prog(t, wrong, 0.25);
          w.style.display = k ? 'inline-flex' : 'none';
          w.style.opacity = k;
          w.style.transform = `scale(${1.25 - 0.25 * prog(t, wrong, 0.3)})`;
        }
        if (boxes[r].length) boxes[r][i].style.opacity = prog(t, bounce + r * 0.12, 0.3);
      });
      line.style.opacity = GROUP.includes(r) ? 1 : 1 - 0.75 * prog(t, small, 0.5);
    });
  });

  // 0:20 The three things to compare, in the guide's own checklist.
  const run = said('3', 'Run') - 0.2;
  const page = by('checks-w', 'checks-p');
  const pageW = by(482, 366); // up to the third column
  const pageH = (pageW * FRAME.full[3]) / FRAME.full[2];
  const bottom = (k) => shotBox(page, k).y + shotBox(page, k).h;
  const times = [said('3', 'credit') - 0.1, said('3', 'data') - 0.1, said('3', 'contract') - 0.1];
  appWindow(layer(checks, run), {
    states: [{ t: 0, shot: page }],
    // The first two checks are neighbours; the third is the table's last row, so the picture ends where the table does.
    view: [{ t: 0, at: [pageW / 2, bottom('cost')], w: pageW }, { t: times[2] - 0.2, at: [pageW / 2, bottom('terms') + 9 - pageH / 2], w: pageW, dur: 0.65 }],
    marks: CHECKS.map(([k], i) => ({ from: times[i], to: i ? 40 : times[2] + 0.1, on: [page, k], pad: [-2, -3] })),
  });

  // 0:24 A blank scorecard, and one more candidate.
  const card = layer(run, 28.45);
  const S = by({ x: 90, y: 50, w: 1620, h: 776, name: 540, col: 360, us: 360, head: 110, row: 111 }, { x: 34, y: 60, w: 940, h: 910, name: 316, col: 186, us: 252, head: 124, row: 131 });
  const score = desk(kit, card, { camera: track([{ t: run, v: by([900, 438, 1], [504, 515, 1]) }, { t: run + 0.3, v: by([900, 438, 1.07], [504, 515, 1.05]), dur: 3.8, ease: ease.out }]) });
  const LINES = ['Missing', 'Wrong details', 'Bounced', 'Credit costs', 'Data sources', 'Contract terms'];
  const cols = ['Tool A', 'Tool B', 'DataPit'];
  const blank = el(`<div class="abs" style="left:${S.x}px;top:${S.y}px;width:${S.w}px;height:${S.h}px;${PAPER}">
    <div style="position:absolute;left:0;right:0;top:0;height:${S.head}px;background:var(--surface);border-bottom:2px solid var(--border)">${cell(0, S.name, S.head, 'Same test', `font:700 ${by(42, 38)}px/1 var(--head)`)}</div>
    <div data-k="us" style="position:absolute;left:${S.name + 2 * S.col}px;right:0;top:0;bottom:0;background:var(--sunken)"></div>
    ${cols.map((name, i) => `<div style="position:absolute;left:${S.name + i * S.col}px;top:0;bottom:0;width:${i === 2 ? S.us : S.col}px;border-left:2px solid var(--border)">${cell(0, i === 2 ? S.us : S.col, S.head, `<span data-k="c${i}">${name}</span>`, i === 2 ? `font:700 ${by(64, 48)}px/1.3 var(--hand);color:#2a1038;padding:0 ${by(32, 18)}px` : `font:700 ${by(40, 36)}px/1 var(--head)`)}</div>`).join('')}
    ${LINES.map((name, r) => `<div style="position:absolute;left:0;right:0;top:${S.head + r * S.row}px;height:${S.row}px;${r < 5 ? 'border-bottom:2px solid var(--border)' : ''}">${cell(0, S.name, S.row, name, `font:500 ${by(40, 36)}px/1.2 var(--sans)`)}</div>`).join('')}</div>`, score.set);
  const us = said('3', 'us') - 0.1;
  everyFrame((t) => {
    if (t < run || t >= 28.45) return;
    blank.querySelector('[data-k="us"]').style.opacity = prog(t, us, 0.5);
    blank.querySelector('[data-k="c2"]').style.clipPath = `inset(-10px ${100 - 100 * prog(t, us, 0.55, ease.lin)}% -10px 0)`;
  });
  endCard({ from: 28, action: 'Read the provider checklist' });
}

export default { id: 'guide-data-provider', duration: 30, endCard: 28, rows, shoot, direct };
