// 25. DataPit vs Apollo, 30 seconds. Words and timing: video/SCRIPTS.md.
// One prospect goes down the page's own tables, row by row.
import { photoTable, sourceLabel, tableOf } from './alt-shared.mjs';

const rows = [
  { id: '1', at: 0, until: 4, lead: 0.1, text: 'Both plans include credits. What does a credit actually buy?' },
  { id: '2', at: 4, until: 16, lead: 0.1, pauses: { 'credits.': 0.2 }, text: 'Follow one prospect down the table. In DataPit, searching is free and an in-app work email reveal costs two credits. Read Apollo’s allowance alongside the action it covers.' },
  { id: '3', at: 16, until: 28, pauses: { 'step.': 0.5, 'sequence,': 0.35, 'record?': 0.6 }, text: 'Then follow the next step. Does your rep need to send a sequence, make a call or sync a CRM record? Compare those rows too.' },
];
const PAGE = '/compare/datapit-vs-apollo';

async function shoot(studio) {
  // The phone cut scrolls the plan table sideways, as a phone does: the plan names stay put.
  await photoTable(studio, PAGE, 'plans', { table: 0, scrollRight: true, narrow: '', rows: { datapit: 'DataPit Basic', apollo: 'Apollo.io Basic' } });
  const beside = { w: { width: 700, height: 1100 }, p: { width: 600, height: 1700 } };
  await photoTable(studio, PAGE, 'reveal', { table: 3, sizes: beside, rows: { search: 'People and company search', email: 'Work emails' } });
  await photoTable(studio, PAGE, 'allowance', { table: 2, sizes: beside, rows: { datapit: 'DataPit Basic, paid seat', apollo: 'Apollo.io Basic seat' } });
  await photoTable(studio, PAGE, 'next', { table: 3, sizes: { w: { width: 900, height: 1100 }, p: { width: 540, height: 1700 } }, rows: { sequences: 'Email sequences', dialer: 'Dialer', crm: 'CRM integrations' } });
}

function direct(kit) {
  const { PHONE, FRAME, track, said, saidEnd, el, move, everyFrame, layer, appWindow, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // 0:00 From the one word they share, back to both products.
  const down = 4.05;
  const plans = tableOf(kit, 'plans');
  const open = layer(0, down);
  const credits = plans.box('head.5');
  // On the phone the table is wider than its box: the window holds the box.
  const boxW = by(plans.w, 484);
  const s0 = FRAME.label[2] / boxW;
  const top = plans.box('head').y - 14;
  const height = plans.box('apollo').y + plans.box('apollo').h + 14 - top;
  const h0 = Math.min(FRAME.label[3], height * s0);
  const frame0 = [FRAME.label[0], FRAME.label[1] + (FRAME.label[3] - h0) / 2, FRAME.label[2], h0];
  const all = { at: [by(plans.cx, 250), top + h0 / s0 / 2], w: boxW };
  const pair = said('1', 'does');
  sourceLabel(kit, open, frame0, { from: 1.2, to: down });
  appWindow(open, {
    frame: [{ t: 0, v: frame0 }],
    states: [{ t: 0, shot: plans.shot }],
    // It opens on the Credits column alone, down to the end of its first line.
    view: [{ t: 0, at: [credits.x + by(117, 107), credits.y + by(54, 38)], w: by(228, 210) }, { t: said('1', 'include') - 0.35, ...all, dur: 1.2 }],
    pointer: [{ to: [credits.x + by(92, 86), credits.y + 24] }, { t: pair + 0.7, to: [credits.x + credits.w - 22, plans.box('datapit').y + plans.box('datapit').h - 30], travel: 0.8 }],
    marks: [plans.mark('datapit.5', pair, 5), plans.mark('apollo.5', pair, 5)],
  });

  // 0:04 One prospect, one row at a time. Her card stands next to the row being read; on the phone her initials leave the card and do.
  const AREA = by([500, 136, 1360, 788], [64, 330, 980, 736]);
  const read = said('2', 'Read') - 0.2;
  const nextFrom = 16.02;
  const frames = (T) => T.window({ area: AREA });
  const reveal = tableOf(kit, 'reveal');
  const allowance = tableOf(kit, 'allowance');
  const [f1, f2] = [frames(reveal), frames(allowance)];
  const middle = (T, f, key) => { const b = T.box(key); return f.frame[1] + (b.y + b.h / 2 - (f.at[1] - (f.frame[3] * f.w) / f.frame[2] / 2)) * (f.frame[2] / f.w); };
  const person = (parent, from, stops) => {
    const h = by(246, 156);
    const node = el(`<div class="abs" style="${by(`width:408px;height:${h}px;padding:30px 32px`, `width:640px;height:${h}px;padding:0 34px;display:flex;align-items:center;gap:26px`)};background:var(--bg);border:3px solid var(--primary);border-radius:20px;box-shadow:0 16px 34px rgba(60,0,90,.14)">
      <div style="width:${by(76, 88)}px;height:${by(76, 88)}px;border-radius:50%;background:${by('var(--sunken);color:#5b0a8c', 'var(--primary);color:#fff')};display:flex;align-items:center;justify-content:center;font:600 34px/1 var(--sans)">NR</div>
      <div><div style="font:600 ${by(40, 42)}px/1.1 var(--sans);margin-top:${by(16, 0)}px;white-space:nowrap">Nadia Rahimi</div><div style="font:400 ${by(30, 33)}px/1.2 var(--sans);color:var(--muted);margin-top:8px;white-space:nowrap">Marketing analyst</div></div></div>`, parent);
    const d = 72;
    const mark = PHONE && el(`<div class="abs" style="width:${d}px;height:${d}px;border-radius:50%;background:var(--primary);color:#fff;display:flex;align-items:center;justify-content:center;font:600 29px/1 var(--sans);box-shadow:0 0 0 5px var(--bg),0 10px 22px rgba(60,0,90,.28)">NR</div>`, parent);
    // [x, y, size]: over the initials on the card, then on the left edge of a row.
    const way = track(stops.map(([t, v, home]) => ({ t, v: home && PHONE ? [117, 122, 88 / d] : [50, v, 1], dur: by(0.75, 0.9) })));
    everyFrame((t) => {
      if (t < from - 1 || t > nextFrom + 1) return;
      const [x, y, s] = way(t);
      move(node, by({ x: 60, y: y - h / 2 }, { x: 36, y: 44 }));
      if (mark) move(mark, { x: x - d / 2, y: y - d / 2, s });
    });
  };
  const scene = (T, f, from, to, stops, pointer, marks) => {
    const node = layer(from, to);
    sourceLabel(kit, node, f.frame, { from: from - 1, to: nextFrom + 1, text: by('Selected rows from the comparison', 'Selected rows') });
    appWindow(node, { frame: [{ t: 0, v: f.frame }], states: [{ t: 0, shot: T.shot }], view: [{ t: 0, at: f.at, w: f.w }], pointer, marks });
    person(node, from, stops);
  };
  const free = said('2', 'searching') - 0.15;
  const work = said('2', 'in-app') - 0.2;
  scene(reveal, f1, down, read,
    [[0, f1.frame[1] + 60, true], [said('2', 'down') - 0.3, middle(reveal, f1, 'search')], [work - 0.2, middle(reveal, f1, 'email')]],
    [{ to: reveal.beside('search') }, { t: work + 0.5, to: reveal.beside('email'), travel: 0.7 }],
    [reveal.mark('search.2', free, work), reveal.mark('email.2', work, read + 1)]);
  const action = said('2', 'action') - 0.35;
  scene(allowance, f2, read, nextFrom,
    [[0, middle(allowance, f2, 'datapit')], [read + 0.15, middle(allowance, f2, 'apollo')]],
    [{ to: allowance.beside('datapit') }, { t: said('2', 'allowance') - 0.1, to: allowance.beside('apollo'), travel: 0.6 }],
    [allowance.mark('apollo.2', said('2', 'allowance') - 0.2, 17), allowance.mark('apollo.3', action, 17)]);

  // 0:16 What comes after the address: the rows where the two differ most.
  const next = tableOf(kit, 'next');
  const last = layer(nextFrom, 28.5);
  const f3 = next.window();
  sourceLabel(kit, last, f3.frame, { from: nextFrom - 1, to: 28.5 });
  const [q1, q2, q3, q4] = [said('3', 'send') - 0.15, said('3', 'make') - 0.15, said('3', 'sync') - 0.15, said('3', 'Compare') - 0.1];
  const turn = 0.55;
  appWindow(last, {
    frame: [{ t: 0, v: f3.frame }],
    states: [{ t: 0, shot: next.shot }],
    view: [{ t: 0, at: f3.at, w: f3.w }, ...(f3.tall > 1 ? [{ t: q3 - 0.2, ...next.bottom('crm', f3.frame), dur: 0.8 }] : [])],
    pointer: [{ to: next.beside('sequences') }, { t: q2 + 0.35, to: next.beside('dialer'), travel: 0.5 }, { t: q3 + 0.35, to: next.beside('crm'), travel: 0.5 }],
    marks: [next.mark('sequences', q1, q2 + 0.1), next.mark('dialer', q2, q3 + 0.1), next.mark('crm', q3, q4 + 0.2), ...['sequences', 'dialer', 'crm'].map((k, i) => next.mark(k, q4 + 0.15 + i * turn, 29))],
  });
  void saidEnd;
  endCard({ from: 28, action: 'Read the Apollo comparison' });
}

export default { id: 'vs-apollo', duration: 30, endCard: 28, rows, shoot, direct };
