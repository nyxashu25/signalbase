// Turns the spoken words and their times into short captions, word for word.
const LONG = 62; // characters in one caption, about two lines

export function captionsFrom(words) {
  const text = (list) => list.map((w) => w.text).join(' ');
  const sentences = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    if (/[.?!:]["”]?$/.test(w.text) || words[i + 1]?.row !== w.row) {
      sentences.push(cur);
      cur = [];
    }
  });
  // A long sentence is cut where it pauses, into parts of about the same length.
  const OPENS = /^[“"]?(and|or|but|so|when|if|who|that|to|for|in|on|at|with|without|from|before|after|then|which|over|into|by|as|because|while|until|between|than)$/i;
  const NUMBER = /^(one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|fifty|hundred|\d+)\b/i;
  // How badly a line may end between these two words: "three / to four" is worse than ", / with wider".
  const pause = (left, right, next) => {
    if (/[,;]["”]?$/.test(left)) return 0;
    if (/^(to|or|and)$/i.test(right) && NUMBER.test(left) && NUMBER.test(next)) return 24;
    return OPENS.test(right) ? 7 : 16;
  };
  const cut = (list) => {
    const whole = text(list).length;
    if (whole <= LONG) return [list];
    const target = whole / Math.ceil(whole / LONG);
    let best = null;
    for (let i = 2; i < list.length - 1; i++) {
      const before = text(list.slice(0, i)).length;
      const cost = Math.abs(before - target) + pause(list[i - 1].text, list[i].text, list[i + 1].text);
      if (!best || cost < best.cost) best = { i, cost };
    }
    return [...cut(list.slice(0, best.i)), ...cut(list.slice(best.i))];
  };
  const parts = [];
  for (const sentence of sentences) {
    const last = parts.at(-1);
    const near = last && last.at(-1).row === sentence[0].row && sentence[0].start - last.at(-1).end < 0.4;
    if (near && text(last).length + text(sentence).length < 40) last.push(...sentence);
    else parts.push(...cut(sentence));
  }
  const out = parts.map((list) => ({ start: list[0].start, end: list.at(-1).end, text: text(list) }));
  // Hold each caption until the next one starts, or a moment past the last word.
  return out.map((c, i) => {
    const next = out[i + 1];
    const start = Math.max(0, c.start - 0.08);
    const end = next && next.start - c.end < 0.7 ? next.start - 0.08 : c.end + 0.45;
    return { start, end, text: c.text };
  });
}

const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
export const toVtt = (cues) => `WEBVTT\n\n${cues.map((c) => `${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}`).join('\n\n')}\n`;
