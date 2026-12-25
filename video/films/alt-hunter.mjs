// 20. Hunter alternative, 30 seconds. Words and timing: video/SCRIPTS.md.
// Two briefs, two starting clues: a website, or a title and a place.
import { photoTable, scrolled, sourceLabel, tableOf, typed } from './alt-shared.mjs';
import { desk, sheet } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 7, pauses: { 'website.': 0.6 }, text: 'One brief gives you a company website. The other just says, “Marketing directors in London.”' },
  { id: '2', at: 7, until: 20, pauses: { 'website.': 0.45, 'location,': 0.25, 'results,': 0.35 }, text: 'Hunter’s domain search starts with the website. In DataPit, start with the title and location, narrow the results, and reveal a work email for two credits.' },
  { id: '3', at: 20, until: 28, text: 'If email verification, sequences or CRM connections matter to you, read those rows before you choose.' },
];
const PAGE = '/alternatives/hunter';

// The shared workspace has one marketing director; this film needs a page of them. All invented.
const DIRECTORS = [
  ['clara', 'Clara', 'Whitmore', 'Fernhall', 'London, UK'], ['owen', 'Owen', 'Pryce', 'Northvane', 'Leeds, UK'], ['idris', 'Idris', 'Bello', 'Quillmark', 'London, UK'],
  ['priya', 'Priya', 'Nair', 'Mirrolab', 'Berlin, DE'], ['marta', 'Marta', 'Kowal', 'Tallowby', 'Rotterdam, NL'], ['sofia', 'Sofia', 'Marchetti', 'Brightmere', 'London, UK'], ['daniel', 'Daniel', 'Reyes', 'Copperlane', 'Austin, TX'],
];

async function shoot(studio) {
  const world = studio.createWorld();
  const revealed = new Set();
  const mask = (s) => s[0] + '*'.repeat(s.length - 1);
  const person = ([id, firstName, lastName, co]) => {
    const local = `${firstName}.${lastName}`.toLowerCase();
    const open = revealed.has(id);
    return { id, firstName, lastName, title: 'Marketing director', department: 'Marketing', seniority: 'Director', company: { id: co.toLowerCase(), name: co }, linkedinUrl: null, phone: null, revealed: open, email: open ? `${local}@${co.toLowerCase()}.example` : `${mask(local)}@${mask(co)}.example`, emailVerified: false };
  };
  let wait = 0;
  const prepare = async (page) => {
    await page.route(/\/api\/v1\/search\/people\?/, (route) => {
      const query = new URL(route.request().url()).searchParams;
      if (!query.get('title')) return route.fallback();
      const places = query.getAll('location');
      const hits = DIRECTORS.filter((d) => !places.length || places.includes(d[4]));
      const count = (list) => Object.entries(list.reduce((n, x) => ({ ...n, [x]: (n[x] ?? 0) + 1 }), {})).map(([value, n]) => ({ value, count: n })).sort((a, b) => b.count - a.count);
      return route.fulfill({ json: { results: hits.map(person), total: hits.length, page: 1, pageSize: 25, facets: { seniority: [{ value: 'Director', count: hits.length }], department: [{ value: 'Marketing', count: hits.length }], industry: [], location: count(hits.map((d) => d[4])), emailStatus: [] } } });
    });
    await page.route(/\/api\/v1\/contacts\/[\w-]+\/reveal$/, async (route) => {
      const hit = DIRECTORS.find((d) => route.request().url().includes(`/contacts/${d[0]}/`));
      if (wait) await new Promise((r) => setTimeout(r, wait));
      revealed.add(hit[0]);
      world.purses.iris.balance -= 2;
      return route.fulfill({ json: { email: person(hit).email, emailVerified: false, phone: null } });
    });
  };
  const app = await studio.open('/app/people', { world, prepare });
  const { page } = app;
  for (const n of ['Job title', 'Company location']) await page.getByRole('button', { name: `Expand ${n} filter`, exact: true }).click();
  const title = page.getByPlaceholder('e.g. Finance manager');
  await app.type(title, 'marketing director', 't', { title });
  await title.press('Enter');
  await page.mouse.move(700, 790);
  const london = page.locator('label', { hasText: 'London, UK' });
  await app.snap('titled', { london, box: london.locator('input') });
  await london.click();
  await page.mouse.move(700, 790);
  const row = page.getByRole('row', { name: /Clara Whitmore/ });
  const targets = { row, name: row.locator('td').nth(1), email: row.locator('td').nth(4), reveal: row.getByRole('button', { name: /Access email/ }), london: page.getByRole('button', { name: 'Remove London, UK' }).locator('..'), last: page.getByRole('row', { name: /Sofia Marchetti/ }) };
  await app.snap('found', targets);
  wait = 1500;
  await targets.reveal.click();
  await page.mouse.move(700, 790);
  await page.waitForTimeout(150);
  await app.snap('revealing', {}, { settle: false });
  await app.settle(1700);
  const { reveal: _gone, ...left } = targets;
  await app.snap('revealed', left);
  await app.close();
  await photoTable(studio, PAGE, 'finding', { rows: { email: 'Email finding' } });
  await photoTable(studio, PAGE, 'needs', { sizes: { w: { width: 900, height: 1100 }, p: { width: 500, height: 1700 } }, rows: { verify: 'Email verification', sequences: 'Email sequences', crm: 'CRM integrations' } });
}

function direct(kit) {
  const { PHONE, FRAME, prog, track, said, saidEnd, everyFrame, layer, at, box, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // 0:00 Two briefs on the desk, then each in turn.
  const pageFrom = 7.02;
  const open = layer(0, pageFrom);
  const whole = [FRAME.full[2] / 2, FRAME.full[3] / 2, 1];
  const d = desk(kit, open, { camera: track([
    { t: 0, v: whole }, { t: said('1', 'company') - 0.35, v: by([560, 438, 1.42], [504, 330, 1.05]), dur: 0.95 },
    { t: said('1', 'The') - 0.3, v: by([1240, 438, 1.42], [504, 700, 1.05]), dur: 1.05 }, { t: saidEnd('1', 'London') + 0.25, v: whole, dur: 1.1 },
  ]) });
  const head = (n) => `<div style="font:600 ${by(32, 34)}px/1 var(--sans);color:var(--muted)">Brief ${n}</div>`;
  const first = sheet(kit, d.set, { ...by({ x: 80, y: 238, w: 780, h: 400 }, { x: 40, y: 50, w: 928, h: 440 }), pad: by(52, 48), html: `${head(1)}
    <div style="font:600 ${by(50, 52)}px/1.25 var(--head);margin:${by(34, 26)}px 0 ${by(50, 40)}px">Company website</div>
    <div data-k="clue" style="display:flex;align-items:center;gap:24px;height:120px;padding:0 34px;border-radius:60px;border:4px solid var(--border);background:var(--surface);font:500 ${by(40, 48)}px/1 var(--sans)">loomvale.example</div>` });
  const second = sheet(kit, d.set, { ...by({ x: 940, y: 238, w: 780, h: 400 }, { x: 40, y: 540, w: 928, h: 440 }), pad: by(52, 48), html: `${head(2)}
    <div style="font:600 ${by(50, 52)}px/1.25 var(--head);margin:${by(34, 26)}px 0 ${by(50, 40)}px">Who we need</div>
    <div data-k="clue" style="display:flex;align-items:center;height:120px;padding:0 ${by(26, 34)}px;border-radius:22px;border:4px solid var(--border);background:var(--surface);white-space:nowrap;font:500 ${by(40, 48)}px/1 var(--sans)">Marketing directors in London</div>` });
  const lit = [[first, said('1', 'company') - 0.1], [second, said('1', '“Marketing') - 0.15]].map(([s, t]) => [s.querySelector('[data-k="clue"]'), t]);
  everyFrame((t) => lit.forEach(([n, from]) => { const p = prog(t, from, 0.35); n.style.borderColor = p > 0.03 ? `rgba(124,0,186,${p})` : 'var(--border)'; }));

  // 0:07 The row about finding an address, from both sides.
  const appFrom = said('2', 'DataPit') - 0.35;
  const table = (T, from, to, { marks, pointer }) => {
    const node = layer(from, to);
    const f = T.window();
    sourceLabel(kit, node, f.frame, { from: from + 0.1, to: to + 1, text: T === tables[0] ? 'Selected row from the comparison' : undefined });
    appWindow(node, { frame: [{ t: 0, v: f.frame }], states: [{ t: 0, shot: T.shot }], view: [{ t: 0, at: f.at, w: f.w }], marks, pointer });
  };
  const tables = [tableOf(kit, 'finding'), tableOf(kit, 'needs')];
  const [finding, needs] = tables;
  table(finding, pageFrom, appFrom, { pointer: [{ to: finding.beside('email') }], marks: [finding.mark('email.3', said('2', 'domain') - 0.15, appFrom + 1)] });

  // 0:10 The title, the place, then one address.
  const rowsFrom = 20.02;
  const app = layer(appFrom, rowsFrom);
  // The title's own result stands for a good half second before the pointer leaves for the place.
  const titled = said('2', 'title') - 0.24;
  const tick = said('2', 'location') + 0.52;
  const narrow = tick + 0.14;
  const reveal = saidEnd('2', 'credits') + 0.25;
  const r = box('found', 'row');
  const y = r.y + r.h / 2;
  const start = { at: by([440, 555], [335, 575]), w: by(900, 510) };
  const list = { at: by([900, 330], [617, 340]), w: by(1070, 490) };
  const close = { at: by([1084, y + 60], [1206, y + 100]), w: by(770, 500) };
  const toList = said('2', 'narrow') - 0.08; // the ticked place and the shorter list stand still first
  const toButton = said('2', 'reveal') - 0.35;
  const london = at('titled', 'box', 4, 4);
  const idle = by([700, 470], [560, 470]);
  appWindow(app, {
    states: [...typed('t', 18, appFrom + 0.15, titled - 0.15), { t: titled, shot: 'titled' }, { t: narrow, shot: 'found' }, { t: reveal + 0.1, shot: 'revealing' }, { t: reveal + 0.5, shot: 'revealed' }],
    view: [
      { t: 0, ...start }, { t: toList, ...list, dur: 0.8 }, { t: toButton, ...close, dur: 0.9 },
      ...by([], [{ t: reveal + 0.5, at: [box('revealed', 'email').x + 225, y + 100], w: 500, dur: 0.6 }]),
    ],
    pointer: [
      { to: at('t-0', 'title', 60, 60) },
      { t: tick - 0.24, to: london, travel: 0.45 },
      { t: tick, to: london, click: ['titled', 'box'], travel: 0.02 },
      // With the page while it moves, so it never leaves the picture; then to the button.
      { t: toList + 0.8, to: idle, travel: 0.8 },
      { t: toButton + 0.9, to: scrolled(idle, list, close), travel: 0.9 },
      { t: toButton + 1.35, to: at('found', 'reveal', 12, 22), travel: 0.5 },
      { t: reveal, to: at('found', 'reveal', 6, 6), click: ['found', 'reveal'], travel: 0.25 },
    ],
    marks: [{ from: said('2', 'two') - 0.15, to: reveal - 0.05, on: ['found', 'reveal'], pad: [5, 5] }, { from: reveal + 0.55, to: rowsFrom + 1, on: ['revealed', 'email'], pad: [-6, -8] }],
  });

  // 0:20 The rows to read first if these matter.
  const at_ = [said('3', 'email') - 0.15, said('3', 'sequences') - 0.15, said('3', 'CRM') - 0.15];
  const read = said('3', 'read') - 0.15;
  const keys = ['verify', 'sequences', 'crm'];
  table(needs, rowsFrom, 28.5, {
    pointer: [{ to: needs.beside('verify') }, { t: at_[1] + 0.35, to: needs.beside('sequences'), travel: 0.5 }, { t: at_[2] + 0.35, to: needs.beside('crm'), travel: 0.5 }, { t: read + 0.5, to: needs.beside('verify'), travel: 0.7 }],
    marks: [...keys.map((k, i) => needs.mark(k, at_[i], (at_[i + 1] ?? read) + 0.1)), needs.mark('verify', read + 0.15, 29)],
  });
  endCard({ from: 28, action: 'Compare Hunter and DataPit' });
}

export default { id: 'alt-hunter', duration: 30, endCard: 28, rows, shoot, direct };
