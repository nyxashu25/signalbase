// 22. RocketReach alternative, 30 seconds. Words and timing: video/SCRIPTS.md.
// Counting seats: five reps, then a sixth.
import { photoTable, seat, sourceLabel, tableOf } from './alt-shared.mjs';
import { desk, sheet } from './props.mjs';

const rows = [
  { id: '1', at: 0, until: 5, pauses: { 'six.': 0.6 }, text: 'You’re adding rep number six. What happens to the bill?' },
  { id: '2', at: 5, until: 16, pauses: { 'block.': 0.45 }, text: 'Compare RocketReach’s seat pricing with a DataPit Basic block. Five paid seats and one included seat put all six on a twenty-nine-dollar monthly plan.' },
  { id: '3', at: 16, until: 28, pauses: { 'need.': 0.9, 'day,': 0.6 }, text: 'Then check what the reps need. If phone numbers or CRM sync are part of their day, those rows matter just as much as price.' },
];
const PAGE = '/alternatives/rocketreach';

// DataPit's side is drawn next to this one, so its column is folded away here, like the rows that aren't needed.
const ONLY = `main table{min-width:0!important;table-layout:fixed!important} main table tr>:first-child{width:118px!important;min-width:0!important}
  main table tr>:nth-child(2){display:none!important}`;

async function shoot(studio) {
  await photoTable(studio, PAGE, 'basis', { sizes: { w: { width: 460, height: 1300 }, p: { width: 500, height: 1300 } }, css: ONLY, rows: { model: 'Pricing model', price: 'Lowest paid price', seats: 'How seats are counted' } });
  await photoTable(studio, PAGE, 'needs', { sizes: { w: { width: 900, height: 1100 }, p: { width: 540, height: 1700 } }, rows: { price: 'Lowest paid price', phone: 'Phone numbers', crm: 'CRM integrations' } });
}

function direct(kit) {
  const { PHONE, FRAME, ease, prog, track, said, el, everyFrame, layer, box, appWindow, label, endCard } = kit;
  const by = (wide, phone) => (PHONE ? phone : wide);

  // 0:00 Five reps, one empty place, and a bill with a question on it.
  const bothFrom = 5.02;
  const open = layer(0, bothFrom);
  const whole = [FRAME.full[2] / 2, FRAME.full[3] / 2, 1];
  const d = desk(kit, open, { camera: track([{ t: 0, v: by([550, 420, 1.28], [504, 330, 1.06]) }, { t: said('1', 'What') - 0.35, v: whole, dur: 1.1 }]) });
  const reps = [0, 1, 2, 3, 4, 5].map((i) => seat(kit, d.set, { ...by({ x: 120 + (i % 3) * 330, y: 116 + Math.floor(i / 3) * 350 }, { x: 104 + (i % 3) * 310, y: 60 + Math.floor(i / 3) * 290 }), d: by(200, 180), name: `Rep ${i + 1}`, size: by(42, 38) }));
  const join = said('1', 'six') - 0.05;
  everyFrame((t) => { if (t < bothFrom) reps.forEach((r, i) => { r.fill(i < 5 ? 1 : prog(t, join, 0.45)); if (i === 5) r.name.style.color = t < join ? 'var(--muted)' : 'var(--text)'; }); });
  const bill = sheet(kit, d.set, { ...by({ x: 1130, y: 116, w: 590, h: 610 }, { x: 34, y: 660, w: 940, h: 336 }), pad: by(50, 40), html: `
    <div style="font:600 ${by(52, 46)}px/1 var(--head)">Monthly bill</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:${by(46, 28)}px;padding:${by(34, 18)}px 0;border-top:2px solid var(--border);font:500 ${by(44, 40)}px/1 var(--sans)"><span style="color:var(--muted)">Reps</span><b style="font-weight:600">6</b></div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:${by(44, 16)}px 0 0;border-top:2px solid var(--border);font:500 ${by(44, 40)}px/1 var(--sans)"><span style="color:var(--muted)">Total</span>
      <span data-k="q" style="display:flex;align-items:center;justify-content:center;width:${by(210, 200)}px;height:${by(180, 104)}px;border-radius:20px;border:5px solid var(--border);font:700 ${by(120, 78)}px/1 var(--head)">?</span></div>` });
  const question = bill.querySelector('[data-k="q"]');
  everyFrame((t) => {
    if (t > bothFrom) return;
    const inn = prog(t, said('1', 'What') - 0.3, 0.5);
    bill.style.opacity = inn;
    bill.style.transform = `translateY(${30 * (1 - inn)}px)`;
    const p = prog(t, said('1', 'bill') - 0.2, 0.35);
    question.style.borderColor = p > 0.03 ? `rgba(124,0,186,${p})` : 'var(--border)';
    question.style.color = p > 0.5 ? 'var(--primary)' : 'var(--text)';
  });

  // 0:05 How each one charges: the page's own words for RocketReach, the seats in one Basic block for DataPit.
  const needsFrom = 16.02;
  const both = layer(bothFrom, needsFrom);
  const shot = `basis-${PHONE ? 'p' : 'w'}`;
  const all = box(shot, 'table');
  // The phone cut leaves out the pricing model: the two rows it keeps say the same, and what more seats do to the price.
  const top = box(shot, by('head', 'price')).y - 6;
  const last = box(shot, 'table');
  const vw = all.w + 12;
  const vh = last.y + last.h + 6 - top; // the window ends with the last row
  const left = by([60, 196, 880, (vh * 880) / vw], [36, 134, 1008, 396]);
  const right = by([980, 196, 880, (vh * 880) / vw], [36, 646, 1008, (vh * 1008) / vw]);
  label(both, 'DataPit Basic', { from: 0, to: 99, x: left[0] + 4, y: left[1] - 92 });
  label(both, 'RocketReach', { from: 0, to: 99, x: right[0] + 4, y: right[1] - 92 });
  const toOurs = said('2', 'DataPit') - 0.1;
  const bill29 = said('2', 'twenty-nine-dollar') - 0.15;
  appWindow(both, {
    frame: [{ t: 0, v: right }], states: [{ t: 0, shot }], view: [{ t: 0, at: [all.x + all.w / 2, top + vh / 2], w: vw }],
    marks: [[said('2', 'RocketReach’s') - 0.1, toOurs + 0.1], [bill29 + 0.3, 99]].map(([from, to]) => ({ from, to, on: [shot, 'price'], pad: [-2.5, -2.5] })),
  });
  const card = el(`<div class="abs" style="left:${left[0]}px;top:${left[1]}px;width:${left[2]}px;height:${left[3]}px;background:var(--bg);border-radius:22px;box-shadow:0 0 0 2px var(--border),0 26px 60px rgba(60,0,90,.13)"></div>`, both);
  const seats = [0, 1, 2, 3, 4, 5].map((i) => seat(kit, card, { ...by({ x: 114 + (i % 3) * 260, y: 26 + Math.floor(i / 3) * 226 }, { x: 40 + i * 162, y: 38 }), d: by(132, 118), name: i < 5 ? 'Paid' : 'Included', size: by(34, 30) }));
  if (!PHONE) seats.forEach((s) => { s.name.style.marginTop = '8px'; }); // each word close to its own circle, not to the one below
  const brace = el(`<div class="abs" style="${by('left:90px;top:456px;width:700px;height:34px', 'left:36px;top:218px;width:936px;height:34px')};border:5px solid var(--primary);border-top:0;border-radius:0 0 22px 22px"></div>`, card);
  const sum = el(`<div class="abs" style="top:${by(518, 278)}px;width:100%;text-align:center;font:700 ${by(84, 88)}px/1 var(--head)">$29 a month</div>`, card);
  // The words move from one side to the other, and so does the outline.
  const ours = el(`<div class="abs" style="inset:0;border:5px solid var(--primary);border-radius:22px"></div>`, card);
  const paid = said('2', 'Five') - 0.1;
  const sixth = said('2', 'one') - 0.05;
  everyFrame((t) => {
    if (t < bothFrom - 0.1 || t > needsFrom) return;
    seats.forEach((s, i) => s.fill(i < 5 ? prog(t, paid + i * 0.11, 0.35) : prog(t, sixth, 0.4)));
    const b = prog(t, said('2', 'all') - 0.15, 0.6, ease.inOut);
    brace.style.clipPath = `inset(-6px ${50 - 50 * b}% -6px ${50 - 50 * b}%)`;
    ours.style.opacity = Math.min(prog(t, toOurs, 0.25), 1 - prog(t, paid + 0.5, 0.3));
    const p = prog(t, bill29, 0.4);
    sum.style.opacity = p;
    sum.style.transform = `translateY(${20 * (1 - p)}px)`;
  });

  // 0:16 From the price row down to what the reps need; the columns stay where they are.
  const T = tableOf(kit, 'needs');
  const table = layer(needsFrom, 28.5);
  // On the phone the three rows just fit, a little closer to the captions than usual, so all of them can stay to the end.
  const full = PHONE ? T.window({ area: [36, 134, 1008, 956], gap: 8, end: 6 }) : T.window();
  const scale = full.frame[2] / full.w;
  const y0 = full.at[1] - full.frame[3] / scale / 2;
  const part = (key) => { const h = T.box(key).y + T.box(key).h + 6 - y0; return { v: [full.frame[0], full.frame[1], full.frame[2], h * scale], at: [T.cx, y0 + h / 2], w: full.w }; };
  const [p1, p2] = [part('price'), part('phone')];
  sourceLabel(kit, table, full.frame, { from: needsFrom + 0.1, to: 29 });
  const down = said('3', 'need') + 0.35;
  const phone = said('3', 'phone') - 0.15;
  const crm = said('3', 'CRM') - 0.15;
  const rowsAt = said('3', 'rows') - 0.1;
  const price = said('3', 'price') - 0.2;
  const pour = (t, p, dur) => [{ t, v: p.v, at: p.at, w: p.w, dur }];
  const steps = [...pour(0, p1), ...pour(down, p2, 0.9), ...pour(crm - 0.75, { v: full.frame, at: full.at, w: full.w }, 0.9)];
  appWindow(table, {
    frame: steps.map(({ t, v, dur }) => ({ t, v, dur })), view: steps.map(({ t, at, w, dur }) => ({ t, at, w, dur })), states: [{ t: 0, shot: T.shot }],
    pointer: [{ to: T.beside('price') }, { t: phone + 0.25, to: T.beside('phone'), travel: 0.7 }, { t: crm + 0.4, to: T.beside('crm'), travel: 0.6 }],
    marks: [T.mark('price', needsFrom + 0.25, down + 0.2), T.mark('phone', phone, crm + 0.1), T.mark('crm', crm, rowsAt - 0.1), T.mark('phone', rowsAt, 29), T.mark('crm', rowsAt + 0.1, 29), T.mark('price', price, 29)],
  });
  endCard({ from: 28, action: 'Compare costs for your team' });
}

export default { id: 'alt-rocketreach', duration: 30, endCard: 28, rows, shoot, direct };
