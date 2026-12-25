// Shared by the comparison films (alt-*.mjs and vs-*.mjs): photographs of the
// page's own comparison table with only the rows being talked about, a short
// search in the app, and a few drawn things (seats, icons).

/** The wide cut photographs the page at 760 px, the phone cut at 500, so the words stay large. */
const SIZES = { w: { width: 760, height: 1100 }, p: { width: 500, height: 1700 } };
// At 500 px the site lets a table scroll sideways; here both products stay in view, in equal columns.
const NARROW = `main table{min-width:0!important;table-layout:fixed!important}
  main table tr>:first-child{width:118px!important;min-width:0!important}`;

/**
 * Photographs one table of a public page as <name>-w and <name>-p. Rows that aren't in
 * `rows` ({ key: 'Row label' }) are folded away; nothing in the others is touched.
 * Targets: h2, table, head, head.1.., and <key>, <key>.1 (row label), <key>.2, ...
 */
export async function photoTable({ open }, path, name, { table = 0, rows, css = '', narrow = NARROW, scrollRight = false, sizes = SIZES }) {
  for (const [f, size] of Object.entries(sizes)) {
    const app = await open(path, { user: null, ...size, css: css || (f === 'p' ? narrow : '') });
    const t = app.page.locator('main table').nth(table);
    const missing = await t.evaluate((el, { keep, right }) => {
      const label = (tr) => tr.cells[0].innerText.replace(/\s+/g, ' ').trim();
      const left = Object.entries(keep);
      for (const tr of el.tBodies[0].rows) {
        const hit = left.find(([, text]) => text === label(tr));
        if (hit) { tr.dataset.film = hit[0]; left.splice(left.indexOf(hit), 1); } else tr.style.display = 'none';
      }
      el.tHead.rows[0].dataset.film = 'head';
      el.dataset.film = 'table';
      if (right) el.parentElement.scrollLeft = 9999;
      let n = el.parentElement;
      while (n && !n.querySelector?.(':scope > h2') && n.tagName !== 'H2') n = n.previousElementSibling ?? n.parentElement;
      const h2 = n?.tagName === 'H2' ? n : [...n.querySelectorAll('h2')].filter((h) => h.compareDocumentPosition(el) & 4).at(-1);
      h2.dataset.film = 'h2';
      window.scrollTo(0, h2.getBoundingClientRect().y + window.scrollY - 100);
      return left.map(([, text]) => text);
    }, { keep: rows, right: scrollRight });
    if (missing.length) throw new Error(`${path}: no row called ${missing.join(', ')}`);
    const target = (k) => app.page.locator(`[data-film="${k}"]`);
    const targets = { h2: target('h2'), table: target('table') };
    const columns = await t.evaluate((el) => el.tHead.rows[0].cells.length);
    for (const k of ['head', ...Object.keys(rows)]) {
      targets[k] = target(k);
      for (let i = 1; i <= columns; i++) targets[`${k}.${i}`] = target(k).locator(`> :nth-child(${i})`);
    }
    await app.snap(`${name}-${f}`, targets);
    await app.close();
  }
}

/** One of those photographs, ready to be filmed: a window that holds exactly the rows, and where to point. */
export function tableOf(kit, name) {
  const { PHONE, box, FRAME } = kit;
  const shot = `${name}-${PHONE ? 'p' : 'w'}`;
  const b = (k) => box(shot, k);
  const t = b('table');
  const side = PHONE ? 8 : 18; // page around the table
  const w = t.w + 2 * side;
  const cx = t.x + t.w / 2;
  return {
    shot, w, cx, box: b,
    /** A window from `top` to the end of `bottom`, no taller than `area` [x, y, w, h], in the middle of it. */
    window({ top = 'head', bottom = 'table', area = FRAME.label, gap = 16, end = 14 } = {}) {
      const y0 = b(top).y - gap;
      const wanted = b(bottom).y + b(bottom).h + end - y0;
      // A table that's only just too tall is shown a little smaller, whole.
      const over = (wanted * area[2]) / w / area[3];
      const shown = over > 1 && over < 1.15 ? w * over : w;
      const s = area[2] / shown;
      const h = Math.min(area[3], wanted * s);
      const frame = [area[0], area[1] + (area[3] - h) / 2, area[2], h];
      return { frame, at: [cx, y0 + h / s / 2], w: shown, tall: wanted * s - h };
    },
    /** The camera with `key` at the top of a window `frame`. */
    top(key, frame, gap = 8) { return { at: [cx, b(key).y - gap + (frame[3] * w) / frame[2] / 2], w }; },
    /** ... or ending at the bottom of `key`. */
    bottom(key, frame, gap = 14) { return { at: [cx, b(key).y + b(key).h + gap - (frame[3] * w) / frame[2] / 2], w }; },
    /** Free space next to a row's name: the pointer covers no words there. */
    beside(key) { const c = b(`${key}.1`); return PHONE && c.h > 96 ? [c.x + 56, c.y + c.h - 34] : PHONE ? [c.x + c.w - 14, c.y + c.h - 24] : [c.x + c.w - 28, c.y + Math.max(24, c.h - 34)]; },
    /** The outline around a whole row, or one cell ('<key>.2'). */
    mark(key, from, to) { return { from, to, on: [shot, key], pad: [-2.5, -2.5] }; },
  };
}

/** Says where the rows come from. Sits right above a window. */
export const sourceLabel = (kit, layer, frame, { from, to, text = 'Selected rows from the comparison' }) =>
  kit.label(layer, text, { from, to, x: frame[0] + 4, y: frame[1] - 92 });

/**
 * A search in the app, photographed: t-0.. (the title typed), c-0.. (the company, if any),
 * found, revealing, revealed. Returns the app, so a film can go on from there.
 */
export async function photoSearch({ open, USERS }, { world, user = USERS.iris, title, company, person, prepare, before }) {
  const app = await open('/app/people', { world, user, prepare });
  const { page } = app;
  for (const n of ['Job title', ...(company ? ['Company'] : [])]) await page.getByRole('button', { name: `Expand ${n} filter`, exact: true }).click();
  const field = { title: page.getByPlaceholder('e.g. Finance manager'), company: page.getByPlaceholder('e.g. Acme') };
  await app.type(field.title, title, 't', company ? field : { title: field.title });
  await field.title.press('Enter');
  if (company) {
    await app.type(field.company, company, 'c', { company: field.company });
    await field.company.press('Enter');
  }
  await before?.(app);
  const row = page.getByRole('row', { name: person });
  const targets = {
    row, name: row.locator('td').nth(1), email: row.locator('td').nth(4),
    reveal: row.getByRole('button', { name: /Access email/ }), csv: page.getByRole('button', { name: 'Export CSV' }), count: page.getByText(/^\d+ (person|people)$/),
  };
  await page.mouse.move(700, 790);
  await app.snap('found', targets);
  world.delay = 1500;
  await targets.reveal.click();
  await page.mouse.move(700, 790);
  await page.waitForTimeout(150);
  await app.snap('revealing', {}, { settle: false });
  await app.settle(1700);
  const { reveal: _gone, ...left } = targets;
  await app.snap('revealed', left);
  return { ...app, row, targets: left };
}

/** One state per letter between two moments. */
export const typed = (name, n, start, end) => Array.from({ length: n + 1 }, (_, i) => ({ t: start + ((end - start) * i) / n, shot: `${name}-${i}` }));

/** The whole result row, then a closer look at its address and button. */
export function rowViews(kit) {
  const { PHONE, box } = kit;
  const r = box('found', 'row');
  const y = r.y + r.h / 2;
  return {
    wide: { at: PHONE ? [r.x + 236, y + 60] : [r.x + r.w / 2, y + 40], w: PHONE ? 490 : 1070 },
    close: { at: PHONE ? [r.x + r.w - 236, y + 60] : [r.x + r.w - 372, y + 40], w: PHONE ? 500 : 770 },
  };
}

/**
 * Where a resting pointer is once the page has moved under it from one view to another ({ at, w }):
 * the same spot in the window. Give the pointer the camera's own start and duration and it never leaves the picture.
 */
export const scrolled = ([x, y], from, to) => [to.at[0] + ((x - from.at[0]) * to.w) / from.w, to.at[1] + ((y - from.at[1]) * to.w) / from.w];

// --- drawn things -------------------------------------------------------------
const svg = (body, size, color) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block">${body}</svg>`;
export const icon = {
  check: (s = 40, c = 'var(--success)') => svg('<path d="M20 6 9 17l-5-5"/>', s, c),
  arrow: (s = 44, c = 'var(--muted)') => svg('<path d="M5 12h14M13 6l6 6-6 6"/>', s, c),
  person: (s = 60, c = 'currentColor') => svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>', s, c),
  phone: (s = 90, c = 'var(--primary)') => svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>', s, c),
  mail: (s = 90, c = 'var(--primary)') => svg('<rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="m2.5 7 9.5 6.2L21.5 7"/>', s, c),
  bell: (s = 60, c = 'var(--primary)') => svg('<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20.5a2.2 2.2 0 0 0 4 0"/>', s, c),
};

/** A seat marker: a round place with a person in it and a word under it. fill(k) shows how far it's taken (0 to 1). */
export function seat({ el }, parent, { x, y, d = 170, name, size = 34 }) {
  const node = el(`<div class="abs" style="left:${x}px;top:${y}px;width:${d}px;text-align:center">
    <div style="position:relative;width:${d}px;height:${d}px;border-radius:50%;border:4px dashed var(--control)">
      <div data-k="in" style="position:absolute;inset:-4px;border-radius:50%;background:var(--primary);color:#fff;display:flex;align-items:center;justify-content:center">${icon.person(d * 0.52, '#fff')}</div></div>
    <div data-k="name" style="margin:18px -40px 0;font:600 ${size}px/1.15 var(--sans);white-space:nowrap">${name}</div></div>`, parent);
  const inner = node.querySelector('[data-k="in"]');
  return { node, name: node.querySelector('[data-k="name"]'), fill(k) { inner.style.opacity = Math.min(1, k * 2); inner.style.transform = `scale(${0.6 + 0.4 * k})`; } };
}

/** The public pricing page as the shot `pricing`: the plan cards with their prices, seats and credits. */
export async function photoPricing({ open }) {
  const { page, snap, close } = await open('/pricing', { user: null });
  await page.getByRole('heading', { name: 'The plans' }).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().y + window.scrollY - 110));
  await page.evaluate(() => {
    for (const plan of ['Free', 'Basic', 'Professional', 'Organization']) {
      const name = [...document.querySelectorAll('main li h3')].find((h) => h.textContent.trim() === plan);
      const card = name.closest('li');
      const [seats, credits] = card.querySelectorAll('div.border-t p');
      const parts = { '': card, '.name': name, '.price': card.querySelector(':scope > p'), '.seats': seats, '.credits': credits };
      for (const [k, el] of Object.entries(parts)) {
        el.dataset.film = plan + k;
        if (k && k !== '.name') el.style.width = 'fit-content'; // outlines hug the words
      }
    }
  });
  const targets = {};
  for (const plan of ['Free', 'Basic', 'Professional', 'Organization']) for (const k of ['', '.name', '.price', '.seats', '.credits']) targets[plan + k] = page.locator(`[data-film="${plan + k}"]`);
  await snap('pricing', targets);
  await close();
}
