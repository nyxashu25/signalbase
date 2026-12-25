// For the comparison films: a table that's taller than its window. The table's own
// header row stays at the top of the window, so both product names are always in
// view, and the rows move under it. Both parts are the same photograph.
import { tableOf } from './alt-shared.mjs';

/**
 * scrollTable(kit, layer, name, options): films `name` (a photoTable) inside `area` [x, y, w, h].
 *   start   the first view: { top: 'row' } or { bottom: 'row' }
 *   moves   [{ t, top or bottom: 'row', dur }]  the rows move so that this one ends up at that edge
 *   fit     [first, last]: the window is just tall enough for these rows
 *   pointer, marks  as in appWindow: (T) => [...]
 * Returns the table (see tableOf) and the whole window's frame.
 */
export function scrollTable(kit, layer, name, { area, start = { top: null }, moves = [], fit, pointer = () => [], marks = () => [], gap = 14, end = 12 }) {
  const { el, appWindow } = kit;
  const T = tableOf(kit, name);
  const s = area[2] / T.w;
  const [head, table] = [T.box('head'), T.box('table')];
  const first = head.y + head.h; // where the rows start
  const last = table.y + table.h + end;
  const headH = (head.h + gap) * s;
  const rows = fit ? T.box(fit[1]).y + T.box(fit[1]).h + end - T.box(fit[0]).y : last - first;
  const bodyH = Math.min(area[3] - headH, rows * s);
  const seen = bodyH / s;
  const frame = [area[0], area[1] + (area[3] - headH - bodyH) / 2, area[2], headH + bodyH];
  const view = ({ top, bottom }) => {
    const y = bottom ? T.box(bottom).y + T.box(bottom).h + end - seen : top ? T.box(top).y : first;
    return { at: [T.cx, Math.max(first, Math.min(last - seen, y)) + seen / 2], w: T.w };
  };
  // One sheet behind the two parts carries the edge and the shadow.
  el(`<div class="frame" style="left:${frame[0]}px;top:${frame[1]}px;width:${frame[2]}px;height:${frame[3]}px;background:var(--bg)"></div>`, layer);
  const part = (f, radius, more) => {
    const { node } = appWindow(layer, { frame: [{ t: 0, v: f }], states: [{ t: 0, shot: T.shot }], ...more });
    Object.assign(node.style, { boxShadow: 'none', borderRadius: radius });
  };
  part([frame[0], frame[1], frame[2], headH], '22px 22px 0 0', { view: [{ t: 0, at: [T.cx, first - headH / s / 2], w: T.w }] });
  part([frame[0], frame[1] + headH, frame[2], bodyH], '0 0 22px 22px', {
    view: [{ t: 0, ...view(start) }, ...moves.map(({ t, dur = 0.7, ...to }) => ({ t, dur, ...view(to) }))], pointer: pointer(T), marks: marks(T),
  });
  return { T, frame };
}
