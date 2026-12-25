// Things outside the app in revops and solutions: the message from finance, the opened
// audit file (the columns and wording the product really writes) and two saved files.
import { desk } from './props.mjs';

/** A short message from finance, close up, then the whole of it. */
export function financeMail(kit, parent, { text, to = 'Iris Moreno', zoom, frame = kit.FRAME.full }) {
  const { PHONE, el, track, ease } = kit;
  const at = PHONE ? { x: 44, y: 120, w: 920, h: 790 } : { x: 320, y: 88, w: 1160, h: 700 };
  const near = PHONE ? [500, 420, 1.08] : [900, 330, 1.42];
  const set = desk(kit, parent, { camera: (t) => camera(t), frame });
  const far = frame === kit.FRAME.full ? set.whole : [at.x + at.w / 2, at.y + at.h / 2, 0.92];
  const camera = track([{ t: 0, v: near }, { t: zoom, v: far, dur: 1.1, ease: ease.inOut }]);
  const size = PHONE ? 58 : 58;
  el(`<div class="abs" style="left:${at.x}px;top:${at.y}px;width:${at.w}px;height:${at.h}px;background:var(--bg);border:2px solid var(--border);border-radius:22px;box-shadow:0 26px 60px rgba(60,0,90,.12);overflow:hidden">
    <div style="height:150px;display:flex;align-items:center;gap:26px;padding:0 48px;background:var(--surface);border-bottom:2px solid var(--border)">
      <span style="width:84px;height:84px;border-radius:50%;background:#d9eadf;color:var(--success);display:flex;align-items:center;justify-content:center;font:700 38px/1 var(--head)">F</span>
      <span style="font:600 40px/1.25 var(--sans)">Finance<br><span style="font-weight:400;font-size:32px;color:var(--muted)">to ${to}</span></span></div>
    <div style="padding:52px 48px;font:500 ${size}px/1.35 var(--sans);letter-spacing:-.01em">${text}</div>
  </div>`, set.set);
}

const SPENT = [ // newest first, as the file is written: [ISO date, who, reason, credits, person's id]
  ['2027-01-08T08:12:00.000Z', 'leo', 'EMAIL_REVEAL', 2, 'priya'],
  ['2027-01-07T11:20:00.000Z', 'iris', 'CSV_EXPORT', 20, null],
  ['2027-01-07T11:06:00.000Z', 'iris', 'EMAIL_REVEAL', 2, 'hana'],
  ['2027-01-07T09:41:00.000Z', 'leo', 'EMAIL_REVEAL', 2, 'ruth'],
  ['2027-01-05T14:03:00.000Z', 'leo', 'EMAIL_REVEAL', 2, 'elif'],
  ['2027-01-05T10:52:00.000Z', 'iris', 'EMAIL_REVEAL', 2, 'jonas'],
  ['2027-01-04T13:58:00.000Z', 'iris', 'CSV_EXPORT', 20, null],
];
/** The same history for createWorld, so the app's totals and the file agree. */
export const EARLIER = Object.fromEntries(['iris', 'leo'].map((who) => [who, SPENT.filter((s) => s[1] === who).map(([when, , reason, n, person]) => [reason, -n, person, when])]));
const ACTION = { EMAIL_REVEAL: 'Email reveal', CSV_EXPORT: 'CSV export' };
const NAME = { iris: 'Iris Moreno', leo: 'Leo Hart', priya: 'Priya Nair', hana: 'Hana Sato', ruth: 'Ruth Adeyemi', jonas: 'Jonas Keller', elif: 'Elif Demir' };

/**
 * The downloaded audit, opened as a plain spreadsheet. `day` outlines that day's rows from `mark` on.
 * On a phone the date column is pulled in to the day and the e-mail column is hidden, as its letters
 * (A, B, D...) show, so the rest can be read.
 */
export function auditFile(kit, parent, { from, day, mark, frame }) {
  const { PHONE, el, everyFrame, prog, move } = kit;
  const [x, y, w, h] = frame;
  const size = 32;
  const bar = PHONE ? 84 : 92;
  const letters = PHONE ? 46 : 0;
  const line = Math.floor((h - bar - letters) / (SPENT.length + 1));
  const cols = PHONE ? [204, 212, 0, 214, 138, 240] : [470, 212, 420, 240, 144, 314];
  const node = el(`<div class="frame" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:var(--bg)">
    <div style="height:${bar}px;display:flex;align-items:center;padding:0 30px;background:var(--sunken);border-bottom:2px solid var(--border);font:600 ${size + 3}px/1 var(--sans)">team-credit-audit.csv</div></div>`, parent);
  const cells = [['Date', 'Member', 'Email', 'Action', 'Credits', 'Detail'],
    ...SPENT.map(([when, who, reason, n, person]) => [PHONE ? when.slice(0, 10) : when, NAME[who], `${who}@northpeak.example`, ACTION[reason], n, person ? NAME[person] : ''])];
  if (letters) {
    const strip = el(`<div style="display:flex;height:${letters}px;border-bottom:2px solid var(--border);background:var(--surface);color:var(--muted);font:500 24px/${letters - 2}px var(--sans);text-align:center"></div>`, node);
    cols.forEach((width, c) => { if (width) el(`<div style="width:${width}px;flex:none;border-right:2px solid var(--border)">${'ABCDEF'[c]}</div>`, strip); });
  }
  cells.forEach((row, r) => {
    const tr = el(`<div style="display:flex;height:${line}px;border-bottom:2px solid var(--border);${r ? '' : 'background:var(--surface);'}font:${r ? 400 : 700} ${size}px/${line - 2}px var(--sans)"></div>`, node);
    row.forEach((text, c) => {
      if (!cols[c]) return;
      el(`<div style="width:${cols[c]}px;flex:none;border-right:2px solid var(--border);padding:0 ${PHONE ? 10 : 18}px 0 ${PHONE ? (c ? 10 : 18) : 18}px;white-space:nowrap;overflow:hidden;${c === 4 && r ? 'text-align:right;' : ''}"></div>`, tr).textContent = text;
    });
  });
  const first = SPENT.findIndex((s) => s[0].startsWith(day));
  const n = SPENT.filter((s) => s[0].startsWith(day)).length;
  const box = el(`<div class="abs" style="left:5px;top:${bar + letters + line * (first + 1) - 1}px;width:${w - 10}px;height:${line * n}px;border-radius:12px;box-shadow:inset 0 0 0 6px var(--primary)"></div>`, node);
  everyFrame((t) => {
    const p = prog(t, from, 0.45);
    move(node, { y: 46 * (1 - p), o: p });
    box.style.opacity = prog(t, mark, 0.25);
  });
}

/** A saved file, as a card: its name and who it's for. */
export function fileCard({ el, everyFrame, prog, move }, parent, { x, y, w, name, whose, from, at }) {
  const node = el(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:270px;background:var(--bg);border:2px solid var(--border);border-radius:26px;display:flex;align-items:center;gap:36px;padding:0 44px">
    <svg width="112" height="140" viewBox="0 0 56 70" style="flex:none"><path d="M6 2h30l16 16v46a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#f0e8f5" stroke="#8b7795" stroke-width="2.4" stroke-linejoin="round"/><path d="M36 2v16h16" fill="none" stroke="#8b7795" stroke-width="2.4" stroke-linejoin="round"/><text x="27" y="50" text-anchor="middle" font-family="Inter Variable" font-weight="700" font-size="14" fill="#7c00ba">CSV</text></svg>
    <div><div style="font:600 42px/1.25 var(--sans);white-space:nowrap">${name}</div><div style="margin-top:12px;font:600 38px/1.2 var(--sans);color:var(--primary)">${whose}</div></div></div>`, parent);
  everyFrame((t) => { const p = prog(t, at ?? from, 0.4); move(node, { y: 26 * (1 - p), o: p }); });
  return node;
}
