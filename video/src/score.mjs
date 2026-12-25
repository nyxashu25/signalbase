// The quiet music bed and the click sound, synthesised here (no samples,
// nothing to license): soft held chords, a few felt-piano notes, 80 BPM.
const SR = 48000;
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const BAR = 3; // seconds
// Fmaj9, Am7, Dm9, Bbmaj7: warm, never quite finished until the end card.
const CHORDS = [
  { bass: 41, pad: [57, 60, 64, 67], notes: [72, 76, 79, 84] },
  { bass: 45, pad: [55, 60, 64, 67], notes: [71, 76, 79, 83] },
  { bass: 38, pad: [57, 60, 64, 65], notes: [72, 74, 77, 81] },
  { bass: 46, pad: [57, 58, 62, 65], notes: [70, 74, 77, 81] },
];
const HOME = { bass: 41, pad: [57, 60, 65, 69], notes: [72, 77, 81, 84] };
const PATTERN = [[0, 0], [0.75, 2], [1.5, 1], [2.25, 3]]; // [seconds into the bar, which note]

export function score(seconds, endCard) {
  const n = Math.ceil(seconds * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const sendL = new Float32Array(n);
  const sendR = new Float32Array(n);
  const tone = (start, dur, freq, gain, attack, release, pan, partials) => {
    const from = Math.round(start * SR);
    const len = Math.round((dur + release) * SR);
    for (let i = 0; i < len && from + i < n; i++) {
      const t = i / SR;
      const env = Math.min(1, t / attack) * (t > dur ? Math.exp(-(t - dur) * (4 / release)) : 1);
      let v = 0;
      for (const [ratio, amp, decay] of partials) v += Math.sin(2 * Math.PI * freq * ratio * t) * amp * Math.exp(-t * decay);
      v *= env * gain;
      const l = v * Math.cos((pan * Math.PI) / 2);
      const r = v * Math.sin((pan * Math.PI) / 2);
      L[from + i] += l; R[from + i] += r;
      sendL[from + i] += l; sendR[from + i] += r;
    }
  };
  const bars = Math.ceil(seconds / BAR);
  for (let b = 0; b < bars; b++) {
    const t0 = b * BAR;
    const ending = t0 + BAR > endCard;
    const chord = ending ? HOME : CHORDS[b % 4];
    chord.pad.forEach((m, k) => {
      const pan = 0.25 + (k * 0.5) / 3;
      tone(t0, BAR, mtof(m) * 1.0015, 0.05, 0.9, 1.4, pan, [[1, 1, 0], [2, 0.22, 0], [3, 0.06, 0]]);
      tone(t0, BAR, mtof(m) * 0.9985, 0.05, 0.9, 1.4, 1 - pan, [[1, 1, 0], [2, 0.18, 0]]);
    });
    tone(t0, BAR * 0.9, mtof(chord.bass), 0.13, 0.05, 0.8, 0.5, [[1, 1, 0.25], [2, 0.3, 0.8]]);
    if (b > 0 || seconds > 20) {
      PATTERN.forEach(([at, k], i) => {
        if (b === 0 && i < 2) return;
        tone(t0 + at, 0.05, mtof(chord.notes[k]), 0.085 - i * 0.008, 0.006, 2.2, 0.3 + (i % 2) * 0.4, [[1, 1, 1.6], [2, 0.35, 3], [3, 0.12, 5], [4, 0.05, 8]]);
      });
    }
  }
  // A small room, so the notes sit behind the voice.
  for (const [send, out, spread] of [[sendL, L, 0], [sendR, R, 37]]) {
    const combs = [1687, 1801, 1933, 2053].map((d) => ({ buf: new Float32Array(d + spread), i: 0, store: 0 }));
    for (let s = 0; s < n; s++) {
      let acc = 0;
      for (const c of combs) {
        const y = c.buf[c.i];
        c.store = y * 0.55 + c.store * 0.45;
        c.buf[c.i] = send[s] * 0.2 + c.store * 0.82;
        c.i = (c.i + 1) % c.buf.length;
        acc += y;
      }
      out[s] += acc * 0.28;
    }
  }
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const g = Math.min(1, t / 0.8) * Math.min(1, Math.max(0, (seconds - t) / 1.4));
    L[i] *= g; R[i] *= g;
  }
  return { L, R, rate: SR };
}

/** A soft mouse click at each time. */
export function clicks(seconds, times) {
  const n = Math.ceil(seconds * SR);
  const out = new Float32Array(n);
  let seed = 7;
  const noise = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return seed / 2147483648; };
  const tap = (at, gain, pitch) => {
    const from = Math.round(at * SR);
    let lp = 0;
    for (let i = 0; i < SR * 0.05 && from + i < n; i++) {
      const t = i / SR;
      lp += (noise() - lp) * 0.35;
      out[from + i] += (lp * 0.8 * Math.exp(-t * 420) + Math.sin(2 * Math.PI * pitch * t) * 0.5 * Math.exp(-t * 160)) * gain;
    }
  };
  for (const t of times) { tap(t, 0.5, 340); tap(t + 0.085, 0.22, 460); }
  return { L: out, R: out, rate: SR };
}

export function wav({ L, R, rate }) {
  const buf = Buffer.alloc(44 + L.length * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + L.length * 4, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(L.length * 4, 40);
  const s = (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767);
  for (let i = 0; i < L.length; i++) { buf.writeInt16LE(s(L[i]), 44 + i * 4); buf.writeInt16LE(s(R[i]), 46 + i * 4); }
  return buf;
}
