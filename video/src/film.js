// The film stage: window.seek(t) puts every element where it belongs at t
// seconds, so any frame can be rendered in any order. A film (films/<id>.mjs)
// builds itself from the pieces below; the words' times come from the voice.
const params = new URLSearchParams(location.search);
const id = params.get('film');
const PHONE = params.get('format') === 'phone';
const SHOW_CAPTIONS = params.get('captions') === '1';
const W = PHONE ? 1080 : 1920;
const H = PHONE ? 1350 : 1080;
/** Where the app window sits: full, or a little lower to leave room for a label above it. */
const FRAME = PHONE ? { full: [36, 36, 1008, 1030], label: [36, 134, 1008, 932] } : { full: [60, 48, 1800, 876], label: [60, 136, 1800, 788] };

const data = await (await fetch(`/video/out/films/${id}/data.json`)).json();
const shots = data.shots;
const stage = document.getElementById('stage');
stage.style.width = `${W}px`;
stage.style.height = `${H}px`;

// --- time -------------------------------------------------------------------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = {
  lin: (x) => x,
  out: (x) => 1 - (1 - x) ** 3,
  inOut: (x) => x * x * x * (x * (x * 6 - 15) + 10),
};
const prog = (t, a, dur, e = ease.out) => e(clamp((t - a) / dur));
/** keys: [{t, v: [numbers], dur, ease}]; each key starts moving at t. The first is the start value. */
function track(keys, mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k)) {
  return (t) => {
    let v = keys[0].v;
    for (const k of keys.slice(1)) {
      if (t < k.t) break;
      v = mix(v, k.v, prog(t, k.t, k.dur ?? 0.9, k.ease ?? ease.inOut));
    }
    return v;
  };
}
const row = (rid) => data.rows.find((r) => r.id === rid) ?? (() => { throw new Error(`no row ${rid}`); })();
const bare = (s) => s.toLowerCase().replace(/’/g, "'").replace(/^[^\w]+|[^\w]+$/g, '');
function word(rid, text, nth = 0) {
  const hit = row(rid).words.filter((w) => bare(w.text) === bare(text))[nth];
  if (!hit) throw new Error(`row ${rid} never says "${text}" (${nth + 1})`);
  return hit;
}
/** When a word starts / ends being spoken, in film seconds. */
const said = (rid, text, nth) => word(rid, text, nth).start;
const saidEnd = (rid, text, nth) => word(rid, text, nth).end;
const rowStart = (rid) => row(rid).start;
const duration = data.duration;

// --- building ---------------------------------------------------------------
const updates = [];
const clickTimes = [];
function el(html, parent = stage) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return parent.appendChild(t.content.firstElementChild);
}
const move = (node, { x = 0, y = 0, s = 1, r = 0, o } = {}) => {
  node.style.transform = `translate(${x}px,${y}px)${r ? ` rotate(${r}deg)` : ''}${s === 1 ? '' : ` scale(${s})`}`;
  if (o !== undefined) node.style.opacity = o;
};
const everyFrame = (fn) => updates.push(fn);

/** A group on screen from `from` to `to`; fadeIn/fadeOut in seconds (0 = a straight cut). */
function layer(from, to, { fadeIn = 0, fadeOut = 0, update } = {}) {
  const node = el('<div class="layer"></div>');
  updates.push((t) => {
    const on = t >= from && t < to;
    node.style.display = on ? '' : 'none';
    if (!on) return undefined;
    node.style.opacity = Math.min(fadeIn ? prog(t, from, fadeIn, ease.lin) : 1, fadeOut ? 1 - prog(t, to - fadeOut, fadeOut, ease.lin) : 1);
    return update?.(t, node);
  });
  return node;
}

/** The middle of a target in a shot, for a camera view or the pointer: [x, y] in the app's pixels. */
function at(shot, target, dx = 0, dy = 0) {
  const b = shots[shot]?.at[target];
  if (!b) throw new Error(`shot ${shot} has no target ${target}`);
  return [b.x + b.w / 2 + dx, b.y + b.h / 2 + dy];
}
const box = (shot, target) => shots[shot].at[target];

const POINTER = `<svg class="pointer" viewBox="0 0 24 24"><path d="M3 1.6v17.6l4.6-4.3 2.9 6.6 3.3-1.4-2.9-6.5h6.4z" fill="#180022" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

/**
 * The app window. Inside `parent`:
 *   states  [{t, shot}]                which picture shows from t
 *   view    [{t, at: [x, y], w, dur}]  camera: centre and visible width, in the app's pixels
 *   frame   [{t, v: [x, y, w, h]}]     where the window sits on the stage
 *   pointer [{t, to, click, travel}]   arrives just before t; click: [shot, target] presses it at t
 *   marks   [{from, to, on: [shot, target], pad}]  a violet outline around something being talked about
 */
function appWindow(parent, { states, view, frame = [{ t: 0, v: FRAME.full }], pointer = [], marks = [], from = 0, to = 1e9 }) {
  const node = el('<div class="frame"></div>', parent);
  const world = el('<div class="world"></div>', node);
  const first = shots[states[0].shot];
  world.style.width = `${first.w}px`;
  world.style.height = `${first.h}px`;
  const imgs = new Map();
  const img = (shot) => {
    if (!imgs.has(shot)) {
      if (!shots[shot]) throw new Error(`no shot ${shot}`);
      const i = el(`<img alt="" src="/video/shots/${id}/${shot}.png">`, world);
      i.style.display = 'none';
      imgs.set(shot, i);
    }
    return imgs.get(shot);
  };
  states.forEach((s) => img(s.shot));

  // Camera moves mix the width by ratio, so a zoom feels even all the way.
  const camera = track(view.map((k) => ({ ...k, v: [...k.at, k.w] })), (a, b, k) => {
    const w = a[2] * (b[2] / a[2]) ** k;
    const p = Math.abs(b[2] - a[2]) < 1 ? k : (w - a[2]) / (b[2] - a[2]);
    return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, w];
  });
  const frameAt = track(frame);

  const over = el('<div class="layer"></div>', parent);
  const ring = el('<div class="ring"></div>', over);
  const arrow = el(POINTER, over);
  const clicks = pointer.filter((p) => p.click);
  clickTimes.push(...clicks.map((c) => c.t));
  const path = pointer.length
    ? track(pointer.map((p, i) => {
        if (i === 0) return { t: 0, v: p.to };
        const travel = p.travel ?? 0.8;
        return { t: p.t - (p.click ? 0.22 : 0) - travel, v: p.to, dur: travel };
      }))
    : null;
  const presses = clicks.flatMap((c) => {
    const [shot, target] = c.click;
    const b = box(shot, target);
    const s = shots[shot];
    // Only buttons give way. A text field (studio.type() starts at "-0") or a plain link gets the ring alone.
    if (c.field ?? b.field ?? (/-0$/.test(shot) || !b.radius)) return [];
    const p = el(`<div class="press"><i></i></div>`, world);
    Object.assign(p.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px`, background: b.behind });
    Object.assign(p.firstChild.style, {
      backgroundImage: `url(/video/shots/${id}/${shot}.png)`, backgroundSize: `${s.w}px ${s.h}px`,
      backgroundPosition: `${-b.x}px ${-b.y}px`, borderRadius: `${b.radius}px`,
    });
    return [{ p, c }];
  });

  const outlines = marks.map((m) => {
    const b = box(...m.on);
    const [px, py] = m.pad ?? [6, 4];
    const o = el('<div class="abs"></div>', world);
    Object.assign(o.style, { left: `${b.x - px}px`, top: `${b.y - py}px`, width: `${b.w + 2 * px}px`, height: `${b.h + 2 * py}px`, borderRadius: '10px', boxShadow: 'inset 0 0 0 2.5px var(--primary)', zIndex: 4 });
    return { o, m };
  });

  let last = null;
  updates.push((t) => {
    if (t < from || t >= to || parent.style.display === 'none') return undefined;
    // The app changes in one step, as it does for a person using it: a crossfade would show its words twice.
    let i = 0;
    while (i + 1 < states.length && t >= states[i + 1].t) i += 1;
    for (const [name, node_] of imgs) node_.style.display = name === states[i].shot ? '' : 'none';
    const f = frameAt(t);
    move(node, { x: f[0], y: f[1] });
    node.style.width = `${f[2]}px`;
    node.style.height = `${f[3]}px`;
    const [cx, cy, vw0] = camera(t);
    const vw = Math.min(vw0, first.w, (first.h * f[2]) / f[3]);
    const s = f[2] / vw;
    const vh = f[3] / s;
    const x = clamp(cx - vw / 2, 0, first.w - vw);
    const y = clamp(cy - vh / 2, 0, first.h - vh);
    world.style.transform = `translate(${-x * s}px,${-y * s}px) scale(${s})`;

    for (const { p, c } of presses) {
      const down = t >= c.t - 0.07 && t < c.t + 0.12;
      p.style.display = down ? '' : 'none';
      p.style.zIndex = 3;
      if (down) {
        const d = Math.min(prog(t, c.t - 0.07, 0.07, ease.lin), 1 - prog(t, c.t + 0.04, 0.08, ease.lin));
        // Six percent for an ordinary button, but never more than 4 px a side for a wide one.
        p.firstChild.style.transform = `scale(${1 - Math.min(0.06, 8 / p.offsetWidth) * d})`;
        p.firstChild.style.filter = `brightness(${1 - 0.1 * d})`;
      }
    }
    for (const { o, m } of outlines) o.style.opacity = t < m.from || t >= m.to ? 0 : Math.min(prog(t, m.from, 0.25), 1 - prog(t, m.to - 0.25, 0.25, ease.lin));
    const toStage = ([px, py]) => [f[0] + (px - x) * s, f[1] + (py - y) * s];
    arrow.style.display = path ? '' : 'none';
    ring.style.display = 'none';
    if (path) {
      // The page can scroll away under the pointer; the pointer itself stays in the window.
      const at_ = toStage(path(t));
      const ax = clamp(at_[0], f[0] + 14, f[0] + f[2] - 34);
      const ay = clamp(at_[1], f[1] + 12, f[1] + f[3] - 46);
      let press = 0;
      for (const c of clicks) {
        press = Math.max(press, Math.min(prog(t, c.t - 0.09, 0.08, ease.lin), 1 - prog(t, c.t + 0.05, 0.14, ease.lin)));
        const r = clamp((t - c.t) / 0.55);
        if (t >= c.t && r < 1) {
          const [rx, ry] = toStage(c.to);
          if (rx < f[0] || rx > f[0] + f[2] || ry < f[1] || ry > f[1] + f[3]) continue;
          ring.style.display = '';
          move(ring, { x: rx, y: ry, s: 0.22 + 0.78 * ease.out(r), o: 0.85 * (1 - r) });
        }
      }
      move(arrow, { x: ax - 6, y: ay - 4, s: 1 - 0.16 * press });
    }
    last = { x, y, s, f, toStage };
    return img(states[i].shot).decode();
  });
  return { node, toStage: (p) => last?.toStage(p) ?? [0, 0] };
}

/** A pointer over anything that isn't the app window: keys as in `pointer`, in stage pixels; click: an element. */
function stagePointer(parent, keys, from, to) {
  const ring = el('<div class="ring"></div>', parent);
  const arrow = el(POINTER, parent);
  const clicks = keys.filter((k) => k.click);
  clickTimes.push(...clicks.map((c) => c.t));
  const path = track(keys.map((k, i) => (i ? { t: k.t - (k.click ? 0.22 : 0) - (k.travel ?? 0.8), v: k.to, dur: k.travel ?? 0.8 } : { t: 0, v: k.to })));
  updates.push((t) => {
    const on = t >= from && t < to;
    arrow.style.display = on ? '' : 'none';
    ring.style.display = 'none';
    if (!on) return;
    const [x, y] = path(t);
    let press = 0;
    for (const c of clicks) {
      const d = Math.min(prog(t, c.t - 0.09, 0.08, ease.lin), 1 - prog(t, c.t + 0.05, 0.14, ease.lin));
      press = Math.max(press, d);
      c.click.style.transform = d ? `scale(${1 - 0.05 * d})` : '';
      c.click.style.filter = d ? `brightness(${1 - 0.12 * d})` : '';
      const r = clamp((t - c.t) / 0.55);
      if (t >= c.t && r < 1) {
        ring.style.display = '';
        move(ring, { x: c.to[0], y: c.to[1], s: 0.22 + 0.78 * ease.out(r), o: 0.85 * (1 - r) });
      }
    }
    move(arrow, { x: x - 6, y: y - 4, s: 1 - 0.16 * press, o: prog(t, from, 0.25) });
  });
}

/** A label outside the app window, from `from` to `to`; `after` puts it beside another label. */
function label(parent, text, { from, to, after, x = FRAME.label[0] + 4, y = 44, strong = false }) {
  const node = el(`<div class="label${strong ? ' strong' : ''}"></div>`, parent);
  node.textContent = text;
  updates.push((t) => {
    const on = t >= from && t < to;
    node.style.display = on ? '' : 'none';
    if (on) move(node, { x: after ? x + after.offsetWidth + 18 : x, y: y + 14 * (1 - prog(t, from, 0.35)), o: Math.min(prog(t, from, 0.3), 1 - prog(t, to - 0.2, 0.2, ease.lin)) });
  });
  return node;
}

/** The closing card: the logo and one next step. */
function endCard({ from, action, note }) {
  const node = layer(from, duration + 1, { fadeIn: 0.45 });
  node.style.background = 'var(--bg)';
  const logoW = PHONE ? 700 : 860;
  const logo = el(`<img class="abs" alt="" src="/frontend/public/logos/datapit-logo-light.svg" style="width:${logoW}px">`, node);
  const btn = el(`<div class="btn abs" style="height:112px;padding:0 56px;font-size:44px"></div>`, node);
  btn.textContent = action;
  const site = el(`<div class="abs" style="width:100%;text-align:center;font:500 34px/1 var(--sans);color:var(--muted)"></div>`, node);
  site.textContent = note ?? 'datapit.io';
  updates.push((t) => {
    if (node.style.display === 'none') return;
    const a = prog(t, from, 0.6);
    const b = prog(t, from + 0.2, 0.6);
    const mid = H / 2 - (PHONE ? 60 : 40);
    // The logo file is empty on its right side: an eighth of its width puts the drawn part in the middle.
    move(logo, { x: (W - logoW) / 2 + logoW * 0.1243, y: mid - logo.offsetHeight - 20 + 18 * (1 - a), o: a });
    move(btn, { x: (W - btn.offsetWidth) / 2, y: mid + 60 + 18 * (1 - b), o: b });
    move(site, { y: mid + 214, o: b });
  });
  return node;
}

// --- captions ---------------------------------------------------------------
function captions() {
  const node = el(`<div class="caption" style="z-index:50"></div>`);
  node.style.width = PHONE ? '960px' : '1560px';
  node.style.marginLeft = PHONE ? '-480px' : '-780px';
  if (PHONE) node.style.fontSize = '50px';
  updates.push((t) => {
    const c = data.captions.find((x) => t >= x.start && t < x.end);
    node.style.display = c ? '' : 'none';
    if (!c) return;
    const shown = c.text.replaceAll('-', '\u2011'); // never split "follow-up" over two lines
    if (node.textContent !== shown) node.textContent = shown;
    const middle = PHONE ? 1208 : 1002;
    move(node, { y: middle - node.offsetHeight / 2 });
  });
}

// --- run --------------------------------------------------------------------
const film = (await import(`/video/films/${id}.mjs`)).default;
await film.direct({ PHONE, W, H, FRAME, clamp, ease, prog, track, said, saidEnd, rowStart, duration, el, move, everyFrame, layer, at, box, appWindow, stagePointer, label, endCard });
if (SHOW_CAPTIONS) captions();
window.seek = async (t) => {
  await Promise.all(updates.map((fn) => fn(t)));
};
window.__clicks = clickTimes;
await document.fonts.ready;
await Promise.all(['600 40px "Montserrat Variable"', '600 40px "Inter Variable"', '400 40px "Inter Variable"'].map((f) => document.fonts.load(f)));
// Loaded, not decoded: a film has dozens of large pictures and each is decoded when it shows.
await Promise.all([...document.images].map((i) => (i.complete && i.naturalWidth ? null : new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(new Error(`could not load ${i.src}`)); }))));
await window.seek(0);
window.__ready = true;
