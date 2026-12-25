// Things that appear on the desk around the app: a message, a note, a sheet of
// paper. Shared so all the films look like one series. Sizes are stage pixels.

/** The desk: the same window shape as the app, in deep lavender. camera(t) returns [x, y, scale]: what's in the middle, and how close. */
export function desk({ FRAME, el, everyFrame }, parent, { camera, frame = FRAME.full } = {}) {
  const [x, y, w, h] = frame;
  const node = el(`<div class="frame" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#e9dbf5"></div>`, parent);
  const set = el('<div class="layer" style="transform-origin:0 0"></div>', node);
  if (camera) {
    everyFrame((t) => {
      const [cx, cy, s] = camera(t);
      set.style.transform = `translate(${w / 2 - cx * s}px,${h / 2 - cy * s}px) scale(${s})`;
    });
  }
  return { node, set, w, h, whole: [w / 2, h / 2, 1] };
}

const paper = 'background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden';

/** An unbranded, unsent message. Returns the card; parts: [data-k=to|chip|caret|subject|body]. */
export function mail({ el }, set, { x, y, w, h, to = '', subject = '', body = '', size = 38 }) {
  return el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${paper}">
    <div style="height:84px;display:flex;align-items:center;padding:0 40px;background:var(--surface);border-bottom:2px solid var(--border);font:600 32px/1 var(--sans);color:var(--muted)">New message</div>
    <div data-k="to" style="height:132px;display:flex;align-items:center;gap:26px;padding:0 40px;border-bottom:2px solid var(--border);font:500 42px/1 var(--sans)"><span style="color:var(--muted)">To</span>
      <span data-k="chip" style="${to ? '' : 'display:none;'}background:var(--sunken);border-radius:14px;padding:18px 24px;font-weight:600">${to}</span>
      <i data-k="caret" style="width:5px;height:60px;border-radius:3px;background:var(--primary)"></i></div>
    <div style="height:108px;display:flex;align-items:center;gap:26px;padding:0 40px;border-bottom:2px solid var(--border);font:500 38px/1 var(--sans)"><span style="color:var(--muted)">Subject</span><span data-k="subject">${subject}</span></div>
    <div data-k="body" style="padding:40px;font:400 ${size}px/1.55 var(--sans)">${body}</div>
  </div>`, set);
}

/** A handwritten sticky note; the first line is bold. */
export function sticky({ el }, set, { x, y, w = 420, h = 400, r = 3, size = 44, lines }) {
  return el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#ffeda0;border-radius:6px;box-shadow:0 18px 34px rgba(60,40,0,.18);padding:40px 38px;font:400 ${size}px/1.7 var(--hand);transform:rotate(${r}deg);color:#3a2a00">${lines.map((l, i) => (i ? l : `<b style="font-weight:700">${l}</b>`)).join('<br>')}</div>`, set);
}

/** A plain white sheet or card to put your own content on. */
export function sheet({ el }, set, { x, y, w, h, html = '', pad = 40 }) {
  return el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${paper};padding:${pad}px;font:400 36px/1.5 var(--sans)">${html}</div>`, set);
}
