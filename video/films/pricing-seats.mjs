// A block of seats, drawn plainly: our own picture, not part of the product.
// Used by pricing and sales-leaders. Every time below is a film second.
const INITIALS = ['IM', 'LH', 'AK', 'BD', 'CN', 'RO'];

function seat({ el }, parent, { x, y, w }) {
  const node = el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 1.02}px">
    <div class="abs" style="left:${w * 0.1}px;top:0;width:${w * 0.8}px;height:${w * 0.86}px;border-radius:${w * 0.2}px;background:#e6d5f4"></div>
    <div class="abs" style="left:0;top:${w * 0.72}px;width:${w}px;height:${w * 0.28}px;border-radius:${w * 0.14}px;background:#cfb2e6"></div>
    <div data-k="who" class="abs" style="left:${w * 0.21}px;top:${w * 0.09}px;width:${w * 0.58}px;height:${w * 0.58}px;border-radius:50%;background:#fff;color:var(--primary);display:flex;align-items:center;justify-content:center;font:700 ${w * 0.22}px/1 var(--head)"></div>
  </div>`, parent);
  return { node, who: node.querySelector('[data-k="who"]') };
}

/** One seat, large, in the middle of the stage. */
export function soloSeat(kit, parent, { from, initials = 'IM', size }) {
  const { FRAME, el, everyFrame, prog, move } = kit;
  const [fx, fy, fw, fh] = FRAME.full;
  const panel = el(`<div class="frame" style="left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px;background:var(--bg)"></div>`, parent);
  const s = seat(kit, panel, { x: (fw - size) / 2, y: (fh - size) / 2, w: size });
  s.who.textContent = initials;
  everyFrame((t) => {
    const p = prog(t, from, 0.45);
    move(s.who, { y: -40 * (1 - p), o: p });
  });
}

/**
 * Six seats inside one bracket.
 *   fill [from, to]  the initials arrive, one by one
 *   bracket          the outline and its label appear; `asks` shows it without a price first
 *   price            the price itself
 *   together         the outline thickens for a moment
 *   paid, included   "Paid" on five seats, "Included" on the sixth
 *   credits          each person's monthly credits
 *   cost             the price label's words
 */
export function seatBlock(kit, parent, { fill, bracket, asks = false, price, together, paid, included, credits, cost = '$29/month' }) {
  const { PHONE, FRAME, el, everyFrame, prog, ease, move } = kit;
  const [fx, fy, fw, fh] = FRAME.full;
  const panel = el(`<div class="frame" style="left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px;background:var(--bg)"></div>`, parent);
  const g = credits === undefined
    ? PHONE
      ? { box: [44, 190, 920, 700], cols: 3, w: 210, x: 90, y: 280, dx: 309, dy: 310, tag: 0, own: 0 }
      : { box: [70, 262, 1660, 420], cols: 6, w: 210, x: 125, y: 366, dx: 268, dy: 0, tag: 0, own: 0 }
    : PHONE
    ? { box: [44, 118, 920, 856], cols: 3, w: 200, x: 96, y: 196, dx: 304, dy: 396, tag: 34, own: 34 }
    : { box: [70, 188, 1660, 570], cols: 6, w: 212, x: 124, y: 296, dx: 268, dy: 0, tag: 40, own: 40, sink: 62 };
  const [bx, by, bw, bh] = g.box;
  const outline = el(`<div class="abs" style="left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;border-radius:44px"></div>`, panel);
  const tagBox = el(`<div class="abs" style="left:0;top:${by - 58}px;width:${fw}px;display:flex;justify-content:center"></div>`, panel);
  const tag = el('<div style="background:var(--primary);color:#fff;border-radius:24px;padding:26px 44px;font:700 62px/1 var(--head);white-space:nowrap"></div>', tagBox);
  const seats = INITIALS.map((who, i) => {
    const x = g.x + (i % g.cols) * g.dx;
    const y = g.y + Math.floor(i / g.cols) * g.dy;
    const s = seat(kit, panel, { x, y, w: g.w });
    s.who.textContent = who;
    const line = (dy, css) => el(`<div class="abs" style="left:${x - 50}px;top:${y + g.w + dy}px;width:${g.w + 100}px;text-align:center;white-space:nowrap;${css}"></div>`, panel);
    const kind = line(26, `font:600 ${g.tag}px/1.2 var(--sans);color:${i < 5 ? 'var(--muted)' : 'var(--success)'}`);
    kind.textContent = i < 5 ? 'Paid' : 'Included';
    const own = line(26 + g.tag * 1.5, `font:600 ${g.own}px/1.2 var(--sans);color:var(--text)`);
    own.textContent = i < 5 ? '900 credits' : '1,500 credits';
    return { ...s, kind, own };
  });
  everyFrame((t) => {
    // The seats sit in the middle until there is something to say under them.
    const sink = (g.sink ?? 0) * (1 - (paid === undefined ? 0 : prog(t, paid - 0.45, 0.5, ease.inOut)));
    seats.forEach((s, i) => {
      move(s.node, { y: sink });
      const p = prog(t, fill[0] + ((fill[1] - fill[0]) * i) / 6, 0.4);
      move(s.who, { y: -34 * (1 - p), o: p });
      const show = (node, at) => { const k = at === undefined ? 0 : prog(t, at, 0.3); move(node, { y: 12 * (1 - k), o: k }); };
      show(s.kind, i < 5 ? (paid === undefined ? undefined : paid + i * 0.09) : included);
      show(s.own, credits === undefined ? undefined : credits + i * 0.12);
    });
    const b = prog(t, bracket, 0.45);
    const pulse = together === undefined ? 0 : Math.max(0, prog(t, together, 0.25) - prog(t, together + 0.7, 0.5, ease.inOut));
    outline.style.opacity = b;
    outline.style.boxShadow = `inset 0 0 0 ${6 + 6 * pulse}px var(--primary)`;
    const known = t >= price;
    const said = known ? cost : asks ? '$?/month' : '';
    if (tag.textContent !== said) tag.textContent = said;
    const q = known && !asks ? prog(t, price, 0.3) : said ? b : 0;
    const pop = known ? 0.08 * (prog(t, price, 0.15) - prog(t, price + 0.15, 0.3)) : 0;
    move(tag, { y: 14 * (1 - q), o: q, s: 1 + pop });
  });
}
