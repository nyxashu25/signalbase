// A plain, unbranded browser window around a photographed page. The bar stays
// put while the camera moves in the page. Browser side; used in direct().
export const BAR = 88;

/**
 * Takes what appWindow takes, plus tabs: [{ t, tab, url, icon }], what the bar says from t.
 * icon: whether the extension's toolbar button is there yet.
 */
export function browserWindow(kit, parent, { tabs, frame = [{ t: 0, v: kit.FRAME.full }], ...win }) {
  const { PHONE, el, everyFrame, track, move, appWindow } = kit;
  const text = PHONE ? 29 : 31;
  const bar = el(`<div class="abs" style="height:${BAR}px;display:flex;align-items:stretch;gap:${PHONE ? 16 : 26}px;padding:0 24px;background:var(--sunken);border-radius:22px 22px 0 0;box-shadow:0 0 0 2px var(--border);font:500 ${text}px/1 var(--sans)">
    ${PHONE ? '' : `<div style="display:flex;align-items:center;gap:11px;padding:0 10px 0 8px">${'<i style="width:17px;height:17px;border-radius:50%;background:#cbbbd5"></i>'.repeat(3)}</div>`}
    <div data-k="tab" style="align-self:flex-end;height:68px;display:flex;align-items:center;padding:0 ${PHONE ? 24 : 34}px;background:var(--bg);border-radius:16px 16px 0 0;font-weight:600;white-space:nowrap"></div>
    <div style="align-self:center;flex:1;min-width:0;height:56px;display:flex;align-items:center;padding:0 26px;background:var(--surface);border:2px solid var(--border);border-radius:28px;color:var(--muted);white-space:nowrap;overflow:hidden"><span data-k="url"></span></div>
    <img data-k="icon" alt="" src="/frontend/public/logos/datapit-mark.svg" style="align-self:center;width:44px;height:44px;object-fit:contain"></div>`, parent);
  const k = (name) => bar.querySelector(`[data-k="${name}"]`);
  const at = track(frame);
  const app = appWindow(parent, { ...win, frame: frame.map((f) => ({ ...f, v: [f.v[0], f.v[1] + BAR, f.v[2], f.v[3] - BAR] })) });
  app.node.style.borderRadius = '0 0 22px 22px';
  everyFrame((t) => {
    const [x, y, w] = at(t);
    move(bar, { x, y });
    bar.style.width = `${w}px`;
    const now = tabs.filter((s, i) => i === 0 || t >= s.t).at(-1);
    k('tab').textContent = now.tab;
    k('url').textContent = now.url;
    k('icon').style.visibility = now.icon === false ? 'hidden' : '';
  });
  return app;
}

/** The extension's card slides in from the edge, cut out of `shot`, and lands where the photograph has it. */
export function slideIn(kit, app, shot, { from, dur = 0.5 }) {
  const { box, el, everyFrame, prog, ease } = kit;
  const id = new URLSearchParams(location.search).get('film');
  const world = app.node.querySelector('.world');
  const parts = [['card', 14, 14], ['launcher', 9, 9]].map(([name, a, b]) => {
    const r = box(shot, name);
    const node = el(`<div class="abs" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;z-index:3;clip-path:polygon(${a}px 0,100% 0,100% calc(100% - ${b}px),calc(100% - ${b}px) 100%,0 100%,0 ${a}px);background:url(/video/shots/${id}/${shot}.png) -${r.x}px -${r.y}px / ${world.style.width} ${world.style.height}"></div>`, world);
    return { node, r };
  });
  everyFrame((t) => {
    for (const { node, r } of parts) {
      node.style.display = t >= from && t < from + dur ? '' : 'none';
      node.style.transform = `translateX(${(parseFloat(world.style.width) - r.x + 10) * (1 - prog(t, from, dur, ease.out))}px)`;
    }
  });
}
