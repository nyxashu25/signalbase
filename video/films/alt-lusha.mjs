// 21. Lusha alternative, 30 seconds. Words and timing: video/SCRIPTS.md.
// Five minutes before a meeting: call, or email?
import { icon, photoPricing, photoSearch, photoTable, rowViews, scrolled, seat, sourceLabel, tableOf, typed } from './alt-shared.mjs';
import { desk, sheet } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 8, pauses: { 'meeting.': 0.8, 'number': 0.25 }, text: 'A rep has five minutes before a meeting. Would they use a direct number or a work email?' },
  { id: '2', at: 8, until: 19, pauses: { 'job.': 0.35 }, text: 'Lusha is worth a look if phone contacts and CRM integrations are part of the job. DataPit focuses on finding people and revealing their work emails.' },
  { id: '3', at: 19, until: 28, pauses: { 'month.': 0.6 }, text: 'Basic covers up to six teammates for twenty-nine dollars a month. Check the side-by-side prices for the team you have today.' },
];
const PAGE = '/alternatives/lusha';
// Phones: the two monthly columns, which compare like with like, large enough to read. Each plan keeps its own line.
const MONTHLY = `main table{min-width:0!important;table-layout:fixed!important}
  main table tr>:nth-child(1){width:92px!important;min-width:0!important}
  main table tr>:nth-child(2){width:226px!important;padding-right:2px!important}
  main table tr>:nth-child(4){display:none!important}
  main table th,main table td{padding-left:11px!important;padding-right:9px!important}`;

async function shoot(studio) {
  const app = await photoSearch(studio, { world: studio.createWorld(), title: 'head of sales', person: /Hana Sato/ });
  await app.close();
  await photoPricing(studio);
  await photoTable(studio, PAGE, 'needs', { rows: { phone: 'Phone numbers', crm: 'CRM integrations' } });
  await photoTable(studio, PAGE, 'teams', { table: 1, narrow: MONTHLY, sizes: { w: { width: 900, height: 1100 }, p: { width: 500, height: 1700 } }, rows: { five: '5 people', ten: '10 people' } });
}

function direct(kit) {
  const { PHONE, FRAME, prog, track, said, everyFrame, layer, at, box, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // 0:00 The reminder counts down; two ways to use the five minutes.
  const tableFrom = 8.02;
  const open = layer(0, tableFrom);
  const whole = [FRAME.full[2] / 2, FRAME.full[3] / 2, 1];
  const ask = said('1', 'Would') - 0.35;
  const d = desk(kit, open, { camera: track([{ t: 0, v: by([520, 438, 1.26], [504, 285, 1.05]) }, { t: ask, v: whole, dur: 1.1 }]) });
  const note = sheet(kit, d.set, { ...by({ x: 80, y: 128, w: 880, h: 620 }, { x: 34, y: 34, w: 940, h: 500 }), pad: by(56, 46), html: `
    <div style="display:flex;align-items:center;gap:20px;font:600 ${by(38, 38)}px/1 var(--sans);color:var(--muted)">${icon.bell(52)}Reminder</div>
    <div style="font:600 ${by(58, 56)}px/1.2 var(--head);margin-top:${by(40, 28)}px">Meeting with Hana Sato</div>
    <div style="font:500 ${by(40, 38)}px/1.3 var(--sans);color:var(--muted);margin-top:12px">Head of sales, Orbitwell</div>
    <div style="display:flex;align-items:baseline;gap:30px;margin-top:${by(66, 34)}px"><span style="font:500 ${by(44, 42)}px/1 var(--sans)">Starts in</span><span data-k="clock" style="font:700 ${by(150, 128)}px/1 var(--head);font-variant-numeric:tabular-nums;color:var(--primary)">5:00</span></div>` });
  const clock = note.querySelector('[data-k="clock"]');
  const choice = (i, name, art, from) => {
    const node = sheet(kit, d.set, { ...by({ x: 1010, y: 128 + i * 325, w: 710, h: 295 }, { x: 34 + i * 484, y: 570, w: 456, h: 426 }), pad: 0, html: `
      <div style="height:100%;display:flex;flex-direction:${by('row', 'column')};align-items:center;justify-content:center;gap:${by(44, 34)}px">${art}<span style="font:600 ${by(72, 64)}px/1 var(--head)">${name}</span></div>` });
    everyFrame((t) => {
      if (t > tableFrom) return;
      const inn = prog(t, ask + 0.25, 0.5);
      node.style.opacity = inn;
      node.style.transform = `translateY(${26 * (1 - inn)}px)`;
      const p = prog(t, from, 0.3);
      node.style.borderColor = p > 0.03 ? `rgba(124,0,186,${p})` : 'var(--border)';
      node.style.boxShadow = `0 0 0 ${3 * p}px var(--primary), 0 26px 60px rgba(60,0,90,.12)`;
    });
  };
  choice(0, 'Call', icon.phone(by(130, 140)), said('1', 'direct') - 0.1);
  choice(1, 'Email', icon.mail(by(130, 140)), said('1', 'work') - 0.1);
  everyFrame((t) => { const s = 300 - Math.floor(t); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; });

  // 0:08 The two rows, on the page.
  const appFrom = said('2', 'DataPit') - 0.3;
  const needs = tableOf(kit, 'needs');
  const first = layer(tableFrom, appFrom);
  const f = needs.window();
  sourceLabel(kit, first, f.frame, { from: tableFrom + 0.1, to: appFrom + 1 });
  const crm = said('2', 'CRM') - 0.15;
  appWindow(first, {
    frame: [{ t: 0, v: f.frame }], states: [{ t: 0, shot: needs.shot }], view: [{ t: 0, at: f.at, w: f.w }],
    pointer: [{ to: needs.beside('phone') }, { t: crm + 0.3, to: needs.beside('crm'), travel: 0.6 }],
    marks: [needs.mark('phone', said('2', 'phone') - 0.15, appFrom + 1), needs.mark('crm', crm, appFrom + 1)],
  });

  // 0:14 The person from the reminder, and their work address.
  const priceFrom = 19.02;
  const app = layer(appFrom, priceFrom);
  const v = rowViews(kit);
  // The row stands still first; then the page moves, with the pointer; then the pointer goes to the button, rests and presses.
  const found = said('2', 'finding') - 0.4;
  const reveal = said('2', 'revealing') + 0.5;
  const typing = { at: by([420, 380], [300, 400]), w: by(800, 480) };
  const row = { at: v.wide.at, w: by(1070, 490) };
  const toRow = found + 0.1;
  const toButton = said('2', 'people') + 0.14;
  const rest = at('t-0', 'title', 60, 60);
  const button = at('found', 'reveal', 6, 6);
  appWindow(app, {
    states: [...typed('t', 13, appFrom + 0.15, found - 0.15), { t: found, shot: 'found' }, { t: reveal + 0.1, shot: 'revealing' }, { t: reveal + 0.42, shot: 'revealed' }],
    view: [{ t: 0, ...typing }, { t: toRow, ...row, dur: 0.6 }, { t: toButton, ...v.close, dur: 0.65 }],
    pointer: [
      { to: rest },
      { t: toRow + 0.6, to: scrolled(rest, typing, row), travel: 0.6 },
      { t: toButton + 0.65, to: scrolled(scrolled(rest, typing, row), row, v.close), travel: 0.65 },
      { t: reveal - 0.28, to: button, travel: 0.4 },
      { t: reveal, to: button, click: ['found', 'reveal'], travel: 0.05 },
    ],
    marks: [{ from: reveal + 0.5, to: priceFrom + 1, on: ['revealed', 'email'], pad: [-6, -8] }],
  });

  // 0:19 Six people under one published price.
  const teamsFrom = said('3', 'Check') - 0.3;
  const six = layer(priceFrom, teamsFrom);
  const b = box('pricing', 'Basic');
  // Just inside the card's own border, so there is one frame, down to a little under the credits line.
  const [top, tall] = [b.y + 6, 246];
  const card = by([645, 40, 630, 0], [255, 36, 570, 0]);
  card[3] = (tall * card[2]) / 280;
  appWindow(six, {
    frame: [{ t: 0, v: card }], states: [{ t: 0, shot: 'pricing' }],
    view: [{ t: 0, at: [b.x + b.w / 2, top + tall / 2], w: 280 }],
    marks: [{ from: said('3', 'twenty-nine') - 0.15, to: teamsFrom + 1, on: ['pricing', 'Basic.price'], pad: [8, 7] }],
  });
  const dia = by(170, 160);
  const seats = [0, 1, 2, 3, 4, 5].map((i) => seat(kit, six, { ...by({ x: 225 + i * 260, y: 652 }, { x: 130 + (i % 3) * 330, y: 586 + Math.floor(i / 3) * 250 }), d: dia, name: i < 5 ? 'Paid' : 'Free', size: by(38, 36) }));
  everyFrame((t) => { if (t > priceFrom - 0.1 && t < teamsFrom) seats.forEach((s, i) => s.fill(prog(t, said('3', 'six') - 0.3 + i * 0.09, 0.35))); });

  // 0:23 The page's prices by team size, both products side by side.
  const teams = tableOf(kit, 'teams');
  const last = layer(teamsFrom, 28.5);
  const w = teams.window({ gap: 8 });
  sourceLabel(kit, last, w.frame, { from: teamsFrom + 0.15, to: 29, text: by('Selected rows from the page. Prices only: the plans differ.', 'Selected monthly prices. The plans differ.') });
  const pick = said('3', 'team') - 0.15;
  appWindow(last, {
    frame: [{ t: 0, v: w.frame }], states: [{ t: 0, shot: teams.shot }], view: [{ t: 0, at: w.at, w: w.w }],
    pointer: [{ to: teams.beside('ten') }, { t: pick + 0.3, to: teams.beside('five'), travel: 0.8 }],
    marks: [teams.mark('five', pick, 29)],
  });
  endCard({ from: 28, action: 'Compare Lusha and DataPit' });
}

export default { id: 'alt-lusha', duration: 30, endCard: 28, rows, shoot, direct };
