// 7. Press, 15 seconds. Words and timing: video/SCRIPTS.md.
// Which logo? This one. Then everything else in the kit, a tile at a time.
const rows = [
  { id: '1', at: 0, until: 5, lead: 0.35, pauses: { 'story?': 0.4 }, text: 'Which DataPit logo goes in your story? Get the file here.' },
  { id: '2', at: 5, until: 13, lead: 0.2, pauses: { 'images.': 0.35 }, text: 'You’ll also find the facts, colors, fonts and product images. Need another asset? Use our contact page.' },
];

const FILE = 'datapit-logo-light.png';

async function shoot({ open, createWorld }) {
  const world = createWorld();
  // The wide cut films the page at desktop width, the phone cut at phone width ("p-").
  // The tiles come from the narrow page in both: there, each part of the kit is one column.
  // The press contact is filmed 660 wide for the wide cut: there its heading stands above the sentence.
  for (const [k, width, height, askW] of [['', 1456, 900, 660], ['p-', 480, 900, 480]]) {
    const app = await open('/press', { world, user: null, width, height });
    const { page, snap } = app;
    // Puts something `gap` pixels under the top of the window, clear of the site's bar.
    const bring = async (what, gap = 110) => {
      await what.first().scrollIntoViewIfNeeded(); // pictures load when they come near
      await app.settle();
      await what.first().evaluate((node, g) => window.scrollBy(0, node.getBoundingClientRect().top - g), gap);
      await app.settle(500);
    };
    const card = (name) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
    const light = card('Logo for light backgrounds');
    const dark = card('Logo for dark backgrounds');
    const png = light.getByRole('link', { name: /PNG/ });
    const logo = { card: light, picture: light.locator('img'), plate: light.locator('img').locator('xpath=..'), title: light.getByRole('heading'), png, dark };
    await bring(light);
    await dark.locator('img').scrollIntoViewIfNeeded();
    await bring(light);
    await logo.title.evaluate((node) => { node.style.width = 'fit-content'; }); // looks the same; measured to its words
    await snap(`${k}logos`, logo);
    const [saved] = await Promise.all([page.waitForEvent('download'), png.click()]);
    if (saved.suggestedFilename() !== FILE) throw new Error(`the download is called ${saved.suggestedFilename()}`);
    await saved.cancel();
    await snap(`${k}downloaded`, logo);
    await page.mouse.move(2, 400);
    if (k) {
      const glance = page.locator('section[aria-labelledby="at-a-glance"]');
      await bring(glance.locator('dl'));
      await snap('facts', { first: glance.locator('dl > div').nth(0), second: glance.locator('dl > div').nth(1) });
      const violet = page.getByText('Signature violet', { exact: true }).locator('xpath=ancestor::li');
      await bring(violet);
      await snap('colors', { first: violet, hex: violet.locator('p').nth(1), last: page.getByText('Lavender mist', { exact: true }).locator('xpath=ancestor::li') });
      const type = page.getByRole('link', { name: 'Montserrat', exact: true }).locator('xpath=ancestor::li');
      await bring(type);
      await snap('fonts', { first: type, last: page.getByRole('link', { name: 'Inter', exact: true }).locator('xpath=ancestor::li') });
      await bring(card('How DataPit works'));
      await snap('images', { card: card('How DataPit works'), picture: card('How DataPit works').locator('img').locator('xpath=..') });
    }
    await app.goto('/contact');
    await snap(`${k}contact`);
    await app.close();
    const last = await open('/press', { world, user: null, width: askW, height });
    const ask = last.page.locator('section[aria-labelledby="press-contact"]');
    await ask.scrollIntoViewIfNeeded();
    await last.settle();
    await ask.evaluate((node) => window.scrollBy(0, node.getBoundingClientRect().top - 300));
    await last.settle(500);
    await last.snap(`${k}ask`, { text: ask.locator('p'), link: ask.getByRole('link', { name: 'contact page' }), heading: ask.getByRole('heading') });
    await last.close();
  }
}

function direct(kit) {
  const { PHONE, W, H, FRAME, el, said, layer, at, box, appWindow, stagePointer, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);
  const s = (name) => (PHONE ? `p-${name}` : name);
  const [fx, fy, fw, fh] = FRAME.full;

  // 0:00 The logo, its file, and the name it's saved under.
  const L = (name, dx, dy) => at(s('logos'), name, dx, dy);
  const click = said('1', 'file') + 0.08;
  const toKit = said('2', 'You’ll') - 0.09;
  const card = box(s('logos'), 'card');
  // Makes the room above the window for the label, before the press.
  const room = said('1', 'Get') - 0.42;
  const x = by(card.x + 384, 240); // the light and dark cards side by side; one card on the phone
  const middle = card.y + card.h / 2;
  // On the phone the two logos start one above the other, each with its name; then the light one opens up.
  const half = (fh - 26) / 2;
  const cssH = (h) => (h * 476) / fw;
  const whole = ((card.h + 16) * fw) / 476;
  if (PHONE) {
    const other = layer(0, toKit);
    other.style.clipPath = `inset(${fy}px ${W - fx - fw}px ${H - fy - fh}px ${fx}px round 22px)`;
    const y = fy + half + 26;
    appWindow(other, {
      states: [{ t: 0, shot: s('logos') }],
      view: [{ t: 0, at: [x, box(s('logos'), 'dark').y - 8 + cssH(half) / 2], w: 476 }],
      frame: [{ t: 0, v: [fx, y, fw, half] }, { t: room, v: [fx, fy + fh + 26, fw, half], dur: 0.6 }],
    });
  }
  const first = layer(0, toKit); // above the other logo, for the pointer
  appWindow(first, {
    states: [{ t: 0, shot: s('logos') }, { t: click, shot: s('downloaded') }],
    view: by(
      [{ t: 0, at: [x, middle], w: 812 }, { t: room, at: [x, middle], w: 908, dur: 0.6 }],
      [{ t: 0, at: [x, card.y - 8 + cssH(half) / 2], w: 476 }, { t: room, at: [x, middle], w: 476, dur: 0.6 }],
    ),
    frame: by([{ t: 0, v: FRAME.full }, { t: room, v: FRAME.label, dur: 0.6 }], [{ t: 0, v: [fx, fy, fw, half] }, { t: room, v: [fx, FRAME.label[1], fw, whole], dur: 0.6 }]),
    // The row takes its own hover tint on the press, so it needs no other sign than the ring.
    pointer: by([
      { to: L('picture', 70, 48) },
      { t: said('1', 'story') + 0.1, to: L('picture', 462, 52), travel: 1.2 },
      { t: click, to: L('png', 110, 8), click: [s('logos'), 'png'], field: true, travel: 0.75 },
    ], []),
    marks: [{ from: click + 0.5, to: 99, on: [s('downloaded'), 'title'], pad: [9, 6] }],
  });
  if (PHONE) {
    // The same way over the two windows: from the light logo to the dark one, then to the file.
    const dark = box(s('logos'), 'dark');
    const on = (y, from, [px, py]) => [fx + ((px - 2) * fw) / 476, y + ((py - from + 8) * fw) / 476];
    const [lx, ly] = L('picture', 60, 46);
    stagePointer(first, [
      { to: on(fy, card.y, [lx, ly]) },
      { t: said('1', 'story') + 0.1, to: on(fy + half + 26, dark.y, [lx, ly - card.y + dark.y]), travel: 1.2 },
      { t: click, to: on(FRAME.label[1], card.y, L('png', 100, 8)), click: el('<i></i>', first), travel: 0.75 },
    ], 0, toKit);
  }
  label(first, `Downloaded: ${FILE}`, { from: click + 0.2, to: toKit + 0.3, strong: true }); // full strength up to the cut

  // 0:05 The rest of the kit slides past: along on the wide cut, up on the phone.
  const toAsk = said('2', 'asset') + 0.24;
  const kitOn = layer(toKit, toAsk);
  if (PHONE) kitOn.style.clipPath = `inset(${fy - 2}px ${W - fx - fw}px ${H - fy - fh - 2}px ${fx}px)`;
  const gap = by(40, 30);
  const cssW = 476; // how much of the narrow page a tile is wide
  // Each tile shows whole things only: from the top of one part of the page to the bottom of another.
  const span = (shot, a, b, top = 12, bottom = 12) => [shot, box(shot, a).y - top, box(shot, b).y + box(shot, b).h + bottom];
  const tiles = PHONE
    ? [span('facts', 'first', 'first', 0, 0), span('colors', 'first', 'first'), span('fonts', 'first', 'first'), span('fonts', 'last', 'last'), span('images', 'card', 'card'), span('p-logos', 'card', 'plate', 12, 1)]
    : [span('facts', 'first', 'second', 0, 0), span('colors', 'first', 'last'), span('fonts', 'first', 'last'), span('images', 'card', 'card'), span('p-logos', 'card', 'card')];
  const css = tiles.map(([, a, b]) => b - a);
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  // A stop: which tiles fill the frame, the first of them at its start. On the phone they are as large as fits whole.
  const stop = (t, i, n) => {
    const tileW = by((fw - gap) / 2, Math.min(fw, ((fh - gap * (n - 1)) / sum(css.slice(i, i + n))) * cssW));
    const k = tileW / cssW;
    const long = css.map((h) => by(tileW, h * k));
    const spare = by(0, (fh - sum(long.slice(i, i + n)) - gap * (n - 1)) / 2);
    const start = (j) => (j < i ? -sum(long.slice(j, i)) - gap * (i - j) : sum(long.slice(i, j)) + gap * (j - i)) + spare;
    return { t, place: (j) => by([fx + start(j), fy + (fh - css[j] * k) / 2, tileW, css[j] * k], [fx + (fw - tileW) / 2, fy + start(j), tileW, css[j] * k]) };
  };
  const stops = by(
    [stop(0, 0, 2), stop(said('2', 'fonts') - 0.6, 1, 2), stop(said('2', 'product') + 0.2, 3, 2)],
    [stop(0, 0, 3), stop(said('2', 'fonts') - 0.6, 1, 3), stop(said('2', 'product') + 0.2, 4, 2)],
  );
  tiles.forEach(([shot, a, b], i) => {
    const tile = appWindow(kitOn, {
      states: [{ t: 0, shot }],
      view: [{ t: 0, at: [240, (a + b) / 2], w: cssW }],
      frame: stops.map(({ t, place }) => ({ t, v: place(i), dur: 0.55 })),
    });
    if (PHONE) tile.node.style.boxShadow = '0 0 0 2px var(--border)'; // stacked this close, the soft shadows would darken the gaps
  });

  // 0:10 Anything else: the contact page, by its real link.
  const end = 12.9;
  const go = said('2', 'contact') - 0.02;
  const swap = go + 0.46; // the ring has spread before the page changes
  const link = at(s('ask'), 'link', 6, 6);
  const heading = box(s('ask'), 'heading');
  const near = { at: by([330, heading.y + 44], [240, box(s('ask'), 'text').y - 46]), w: by(640, 470) };
  const ask = layer(toAsk, swap);
  appWindow(ask, {
    states: [{ t: 0, shot: s('ask') }],
    view: [{ t: 0, ...near }],
    pointer: [{ to: at(s('ask'), 'link', by(120, 120), by(52, 42)) }, { t: go, to: link, click: [s('ask'), 'link'], field: true, travel: 0.5 }],
  });
  // The contact page, with the pointer still where it pressed.
  const page = { at: by([728, 395], [240, 250]), w: by(1256, 480) };
  const corner = (v) => [v.at[0] - v.w / 2, v.at[1] - (v.w * fh) / fw / 2];
  const [nx, ny] = corner(near);
  const [px, py] = corner(page).map((v) => Math.max(0, v));
  const more = layer(swap, end + 0.5);
  appWindow(more, {
    states: [{ t: 0, shot: s('contact') }],
    view: [{ t: 0, ...page }],
    pointer: [{ to: [px + ((link[0] - nx) * page.w) / near.w, py + ((link[1] - ny) * page.w) / near.w] }, { t: swap + 0.7, to: by([560, 520], [420, 316]), travel: 0.6 }],
  });
  endCard({ from: end, action: 'Download a logo' });
}

export default { id: 'press', duration: 15, endCard: 12.9, rows, shoot, direct };
