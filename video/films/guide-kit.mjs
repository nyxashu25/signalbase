// Pieces the guide films share: typing tied to the voice, envelopes, carrying
// things with the pointer, and photographs of a guide page at both widths.

/** Photographs a guide as a visitor, once per cut: `name-w` (its narrow column, so the words are large) and `name-p` (phone layout). `top` ends up `offset` below the top edge. */
export async function photographGuide({ open }, path, name, { top, offset = 100, heights, targets }) {
  for (const [size, width] of [['w', 640], ['p', 430]]) {
    const app = await open(path, { user: null, width, height: heights[size === 'w' ? 0 : 1] });
    await top(app.page).evaluate((el, dy) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - dy, behavior: 'instant' }), offset);
    await app.snap(`${name}-${size}`, targets(app.page));
    await app.close();
  }
}

/** A camera spot in a photographed page, w pixels across, with its top edge `above` pixels over a target. */
export function from({ box, FRAME }, shot, target, w, above = 24, frame = FRAME.full) {
  const pageW = shot.endsWith('-w') ? 640 : 430;
  return { at: [pageW / 2, box(shot, target).y - above + (w * frame[3]) / frame[2] / 2], w };
}

const bare = (s) => s.toLowerCase().replace(/’/g, "'").replace(/^[^\w]+|[^\w]+$/g, '');

/** When each letter of `phrase` is typed, following the words of row `rid` (its text is `line`). */
export function spokenLetters({ said, saidEnd }, rid, line, phrase, nudge = 0) {
  const all = line.split(' ').map(bare);
  const want = phrase.split(' ').map(bare);
  const first = all.findIndex((_, i) => want.every((w, k) => all[i + k] === w));
  if (first < 0) throw new Error(`row ${rid} never says "${phrase}"`);
  const times = [];
  phrase.split(' ').forEach((w, k) => {
    const nth = all.slice(0, first + k).filter((x) => x === want[k]).length;
    const a = said(rid, want[k], nth) + nudge;
    const b = saidEnd(rid, want[k], nth) + nudge;
    if (k) times.push(a);
    [...w].forEach((_, j) => times.push(a + ((b - a) * 0.9 * j) / w.length));
  });
  return times;
}

/** Puts text into `node` one letter per span, so letters can appear, be selected or be outlined. */
export function letters(node, text) {
  return [...text].map((c) => {
    const s = document.createElement('span');
    s.textContent = c;
    node.appendChild(s);
    return s;
  });
}
/** The box around some letters, in the pixels of `inside` (an ancestor placed with position). */
export function boxOf(spans, inside) {
  let x0 = 1e9; let y0 = 1e9; let x1 = -1e9; let y1 = -1e9;
  for (const s of spans) {
    let x = 0; let y = 0;
    for (let n = s; n && n !== inside; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + s.offsetWidth); y1 = Math.max(y1, y + s.offsetHeight);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
export const SELECTED = '#d8b9ef';

/** A blinking caret inside `card`; place(t, letter, before) puts it after (or before) a letter. */
export function caret({ el }, card, h = 52) {
  const node = el(`<i class="abs" style="width:5px;height:${h}px;border-radius:3px;background:var(--primary);display:none"></i>`, card);
  return {
    hide: () => { node.style.display = 'none'; },
    place(t, letter, { before = false, busy = false, dx = 0 } = {}) {
      const b = boxOf([letter], card);
      node.style.display = '';
      node.style.opacity = busy || t % 1 < 0.56 ? 1 : 0;
      node.style.transform = `translate(${dx + b.x + (before ? -1 : b.w + 1)}px,${b.y + (b.h - h) / 2}px)`;
    },
  };
}

/** A violet outline (or underline) inside a card. b is a box, or a function that measures one (fonts load after direct()). */
export function outline({ el, everyFrame, prog, ease }, inside, b, { from, to, pad = [10, 4], line = false, color = 'var(--primary)' }) {
  const node = el(`<div class="abs" style="border-radius:12px;z-index:5;${line ? `background:${color};border-radius:4px` : `box-shadow:inset 0 0 0 5px ${color}`}"></div>`, inside);
  const place = (k) => Object.assign(node.style, line
    ? { left: `${k.x}px`, top: `${k.y + k.h + pad[1]}px`, width: `${k.w}px`, height: '7px', transformOrigin: '0 50%' }
    : { left: `${k.x - pad[0]}px`, top: `${k.y - pad[1]}px`, width: `${k.w + 2 * pad[0]}px`, height: `${k.h + 2 * pad[1]}px` });
  everyFrame((t) => {
    if (t >= from && t < to) place(typeof b === 'function' ? b() : b);
    node.style.opacity = t < from || t >= to ? 0 : 1 - prog(t, to - 0.2, 0.2, ease.lin);
    if (line) node.style.transform = `scaleX(${prog(t, from, 0.35)})`;
    else if (t >= from && t < from + 0.3) node.style.opacity = prog(t, from, 0.25);
  });
  return node;
}

/** A flat envelope, w pixels wide (0.7 as high). */
export const envelope = (w, { stroke = '#8b7795', fill = '#fff', line = 3 } = {}) => {
  const h = w * 0.7;
  const k = line;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible"><rect x="${k / 2}" y="${k / 2}" width="${w - k}" height="${h - k}" rx="${w * 0.07}" fill="${fill}" stroke="${stroke}" stroke-width="${k}"/><path d="M${w * 0.05} ${h * 0.09}L${w / 2} ${h * 0.56}L${w * 0.95} ${h * 0.09}" fill="none" stroke="${stroke}" stroke-width="${k}" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
};
export const tick = (size, color = 'var(--success)') => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M20 6 9 17l-5-5"/></svg>`;

/** From desk pixels to stage pixels. */
export const onStage = (frame, camera) => (t, [x, y]) => {
  const [cx, cy, s] = camera ? camera(t) : [frame[2] / 2, frame[3] / 2, 1];
  return [frame[0] + frame[2] / 2 + (x - cx) * s, frame[1] + frame[3] / 2 + (y - cy) * s];
};
export const PANEL = 'background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12)';
