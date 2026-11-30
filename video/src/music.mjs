// Original music bed for the DataPit tour, synthesised from scratch (no
// samples, nothing to license). 120 BPM, A minor (Am–F–C–G), arranged
// around the scene cuts in timing.mjs:
//   hook    filtered pad, a tick on every wrong email guess, a riser
//   drop    impact on bar 3, then kick, bass, pad, hats, arpeggio, claps
//   cuts    a whoosh into every scene, a small hit on the downbeat
//   outro   the last bar holds a C chord and fades
// Writes out/music-wide.wav and out/music-tall.wav (44.1 kHz, 16-bit stereo).
import fs from 'node:fs';
import { BEAT, BAR, FORMATS, HOOK_GUESSES, cuts } from './timing.mjs';

const SR = 44100;
const OUT_DIR = new URL('../out/', import.meta.url);

// --- building blocks -------------------------------------------------------

function noiseGen(seed) {
  // mulberry32: deterministic, so every render sounds the same
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const saw = (ph) => 2 * (ph - Math.floor(ph + 0.5));
const tri = (ph) => 1 - 4 * Math.abs(ph - Math.floor(ph + 0.5));
const sq = (ph) => (ph - Math.floor(ph) < 0.5 ? 1 : -1);

class Bus {
  constructor(n) {
    this.L = new Float32Array(n);
    this.R = new Float32Array(n);
  }
  add(i, l, r = l) {
    if (i >= 0 && i < this.L.length) {
      this.L[i] += l;
      this.R[i] += r;
    }
  }
}

/** Chamberlin state-variable filter; `mode` is 'low' | 'band' | 'high'. */
function svf(buf, cutoffAt, q = 0.7, mode = 'low') {
  let low = 0;
  let band = 0;
  const damp = 1 / q;
  for (let i = 0; i < buf.length; i++) {
    const fc = Math.min(cutoffAt(i / SR), SR / 6.5);
    const f = 2 * Math.sin((Math.PI * fc) / SR);
    low += f * band;
    const high = buf[i] - low - damp * band;
    band += f * high;
    buf[i] = mode === 'low' ? low : mode === 'band' ? band : high;
  }
}

function reverb(inL, inR, n) {
  // Freeverb-style: 4 damped combs + 2 allpasses per side.
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);
  const run = (input, out, spread) => {
    const combs = [1116, 1188, 1277, 1356].map((d) => ({ buf: new Float32Array(d + spread), i: 0, store: 0 }));
    const aps = [556, 441].map((d) => ({ buf: new Float32Array(d + spread), i: 0 }));
    for (let s = 0; s < n; s++) {
      let acc = 0;
      for (const c of combs) {
        const y = c.buf[c.i];
        c.store = y * 0.7 + c.store * 0.3;
        c.buf[c.i] = input[s] * 0.015 + c.store * 0.8;
        c.i = (c.i + 1) % c.buf.length;
        acc += y;
      }
      for (const a of aps) {
        const b = a.buf[a.i];
        a.buf[a.i] = acc + b * 0.5;
        acc = b - acc;
        a.i = (a.i + 1) % a.buf.length;
      }
      out[s] = acc;
    }
  };
  run(inL, outL, 0);
  run(inR, outR, 23);
  return [outL, outR];
}

// --- the song --------------------------------------------------------------

const CHORDS = {
  Am: { pad: [57, 60, 64, 69], bass: 45 },
  F: { pad: [57, 60, 65, 69], bass: 41 },
  C: { pad: [55, 60, 64, 67], bass: 48 },
  G: { pad: [55, 59, 62, 67], bass: 43 },
};
const PROGRESSION = ['Am', 'F', 'C', 'G'];
const ARP = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 3, 1, 2]; // indexes into the chord, one per 16th

function render(format) {
  const { scenes, duration } = FORMATS[format];
  const n = Math.ceil((duration + 0.2) * SR);
  const noise = noiseGen(format === 'wide' ? 7 : 11);
  const totalBars = scenes.at(-1).startBar + scenes.at(-1).bars;
  const hookBars = scenes[0].bars;
  const lastBar = totalBars - 1;
  const sceneAt = (bar) => scenes.find((s) => bar >= s.startBar && bar < s.startBar + s.bars);

  // What plays in each bar.
  const plan = [];
  for (let bar = 0; bar < totalBars; bar++) {
    const scene = sceneAt(bar);
    const hook = bar < hookBars;
    const brand = scene.id === 'brand';
    const outro = bar === lastBar;
    const firstFull = scenes.find((s) => s.id !== 'hook' && s.id !== 'brand').startBar;
    plan.push({
      chord: outro ? 'C' : hook ? 'Am' : PROGRESSION[bar % 4],
      pad: true,
      kick: !hook && !outro,
      bass: !hook && !outro,
      hats: !hook && !brand && !outro,
      arp: !hook && !outro && bar >= firstFull,
      clap: !hook && !outro && bar >= firstFull + 2,
      lift: format === 'wide' && scene.id === 'extension' && bar >= scene.startBar + 3,
    });
  }

  const padBus = new Bus(n);
  const bassBus = new Bus(n);
  const arpBus = new Bus(n);
  const drumBus = new Bus(n);
  const fxBus = new Bus(n);
  const verbSend = new Bus(n);
  const kickTimes = [];

  // Pad: two detuned saws per chord note, spread left/right.
  plan.forEach((p, bar) => {
    const start = bar * BAR;
    const len = p === plan.at(-1) ? BAR + 1.2 : BAR + 0.35;
    const attack = bar < hookBars ? 0.6 : 0.04;
    for (const note of CHORDS[p.chord].pad) {
      for (const [detune, pan] of [[-0.09, 0.8], [0.09, 0.2]]) {
        const f = mtof(note + detune);
        let ph = Math.random();
        for (let s = 0; s < len * SR; s++) {
          const t = s / SR;
          const env = Math.min(1, t / attack) * (t > len - 0.35 ? Math.max(0, (len - t) / 0.35) : 1);
          ph += f / SR;
          const v = saw(ph) * env * 0.05;
          const i = Math.round(start * SR) + s;
          padBus.add(i, v * (1 - pan) * 2, v * pan * 2);
        }
      }
    }
  });
  const padCut = (t) => {
    if (t < hookBars * BAR) return 380 + (t / (hookBars * BAR)) ** 2 * 900; // opens into the drop
    if (t > (totalBars - 1) * BAR) return 2600;
    return 1500 + 500 * Math.sin(t * 0.7);
  };
  svf(padBus.L, padCut, 0.9);
  svf(padBus.R, padCut, 0.9);

  // Bass: 8th-note pulse on the root, octave jump on the "and" of 2 and 4.
  plan.forEach((p, bar) => {
    if (!p.bass) return;
    const root = CHORDS[p.chord].bass;
    for (let k = 0; k < 8; k++) {
      const note = k === 3 || k === 7 ? root + 12 : root;
      const f = mtof(note);
      const start = bar * BAR + k * (BEAT / 2);
      let ph = 0;
      let sub = 0;
      for (let s = 0; s < 0.24 * SR; s++) {
        const t = s / SR;
        const env = Math.min(1, t / 0.004) * Math.exp(-t / 0.09);
        ph += f / SR;
        sub += f / 2 / SR;
        const v = (saw(ph) * 0.6 + Math.sin(2 * Math.PI * sub) * 0.7) * env * 0.32;
        bassBus.add(Math.round(start * SR) + s, v);
      }
    }
  });
  svf(bassBus.L, () => 700, 1.1);
  svf(bassBus.R, () => 700, 1.1);

  // Arpeggio: 16th-note plucks over the chord, an octave up (two in the lift).
  plan.forEach((p, bar) => {
    if (!p.arp) return;
    const notes = CHORDS[p.chord].pad;
    for (let k = 0; k < 16; k++) {
      const note = notes[ARP[k]] + (p.lift ? 24 : 12);
      const f = mtof(note);
      const start = bar * BAR + k * (BEAT / 4);
      const accent = k % 4 === 0 ? 1 : 0.65;
      const pan = 0.5 + 0.35 * Math.sin(k * 1.7);
      let ph = 0;
      for (let s = 0; s < 0.2 * SR; s++) {
        const t = s / SR;
        const env = Math.min(1, t / 0.002) * Math.exp(-t / 0.055);
        ph += f / SR;
        const v = (tri(ph) * 0.7 + sq(ph) * 0.18) * env * 0.11 * accent;
        arpBus.add(Math.round(start * SR) + s, v * (1 - pan) * 2, v * pan * 2);
      }
    }
  });
  svf(arpBus.L, () => 3800, 0.8);
  svf(arpBus.R, () => 3800, 0.8);
  // Ping-pong delay, dotted 8th.
  {
    const d = Math.round(BEAT * 0.75 * SR);
    for (let i = d; i < n; i++) {
      arpBus.L[i] += arpBus.R[i - d] * 0.33;
      arpBus.R[i] += arpBus.L[i - d] * 0.33;
    }
  }

  // Drums.
  plan.forEach((p, bar) => {
    for (let b = 0; b < 4; b++) {
      const beatT = bar * BAR + b * BEAT;
      if (p.kick) {
        kickTimes.push(beatT);
        let ph = 0;
        for (let s = 0; s < 0.32 * SR; s++) {
          const t = s / SR;
          const f = 46 + 110 * Math.exp(-t / 0.035);
          ph += f / SR;
          const click = s < 90 ? noise() * 0.25 * (1 - s / 90) : 0;
          drumBus.add(Math.round(beatT * SR) + s, (Math.sin(2 * Math.PI * ph) * Math.exp(-t / 0.2) + click) * 0.85);
        }
      }
      if (p.clap && (b === 1 || b === 3)) {
        const buf = new Float32Array(Math.round(0.25 * SR));
        for (let s = 0; s < buf.length; s++) {
          const t = s / SR;
          const bursts = [0, 0.011, 0.022].reduce((a, o) => a + (t >= o ? Math.exp(-(t - o) / (o === 0.022 ? 0.09 : 0.008)) : 0), 0);
          buf[s] = noise() * bursts * 0.3;
        }
        svf(buf, () => 1600, 1.4, 'band');
        for (let s = 0; s < buf.length; s++) {
          drumBus.add(Math.round(beatT * SR) + s, buf[s] * 1.6);
          verbSend.add(Math.round(beatT * SR) + s, buf[s] * 1.2);
        }
      }
      if (p.hats) {
        for (const [off, gain, decay] of [[0.5, 0.11, 0.05], [0.25, 0.035, 0.02], [0.75, 0.035, 0.02]]) {
          const ht = beatT + off * BEAT;
          let prevX = 0;
          let hp = 0;
          const pan = off === 0.5 ? 0.62 : 0.4;
          for (let s = 0; s < 0.08 * SR; s++) {
            const x = noise();
            hp = 0.85 * (hp + x - prevX);
            prevX = x;
            const v = hp * Math.exp(-(s / SR) / decay) * gain;
            drumBus.add(Math.round(ht * SR) + s, v * (1 - pan) * 2, v * pan * 2);
          }
        }
      }
    }
  });

  // Hook ticks: a bright blip on every wrong guess, a low one on the last.
  HOOK_GUESSES.forEach(({ t: at }, k) => {
    const last = k === HOOK_GUESSES.length - 1;
    const f = last ? 620 : 1900 + (k % 2) * 380;
    const pan = k % 2 ? 0.3 : 0.7;
    for (let s = 0; s < 0.06 * SR; s++) {
      const t = s / SR;
      const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t / (last ? 0.03 : 0.012)) * 0.22;
      fxBus.add(Math.round(at * SR) + s, v * (1 - pan) * 2, v * pan * 2);
      verbSend.add(Math.round(at * SR) + s, v * 0.6);
    }
  });

  // Riser into the drop, whooshes into every later cut, hits on the downbeats.
  const sweep = (from, to, dur, gain, loF, hiF) => {
    const len = Math.round(dur * SR);
    const buf = new Float32Array(len);
    for (let s = 0; s < len; s++) buf[s] = noise() * (s / len) ** 2 * gain;
    svf(buf, (t) => loF * (hiF / loF) ** (t / dur), 2.2, 'band');
    const start = Math.round(from * SR);
    for (let s = 0; s < len; s++) {
      const pan = s / len;
      fxBus.add(start + s, buf[s] * (1 - pan) * 2, buf[s] * pan * 2);
      verbSend.add(start + s, buf[s] * 0.5);
    }
    void to;
  };
  const hit = (at, gain) => {
    let ph = 0;
    for (let s = 0; s < 1.4 * SR; s++) {
      const t = s / SR;
      ph += (42 + 30 * Math.exp(-t / 0.08)) / SR;
      const boom = Math.sin(2 * Math.PI * ph) * Math.exp(-t / 0.45);
      const crack = t < 0.12 ? noise() * Math.exp(-t / 0.03) * 0.5 : 0;
      fxBus.add(Math.round(at * SR) + s, (boom + crack) * gain);
      verbSend.add(Math.round(at * SR) + s, crack * gain * 1.5);
    }
  };
  const drop = hookBars * BAR;
  sweep(drop - 2, drop, 2, 0.5, 250, 7000);
  hit(drop, 0.9);
  for (const c of cuts(format).slice(1)) {
    sweep(c - 0.5, c, 0.5, 0.35, 600, 6000);
    hit(c, 0.28);
  }
  hit(lastBar * BAR, 0.7);

  // Sidechain: pad, bass and arp duck under every kick.
  const duck = new Float32Array(n).fill(1);
  for (const k of kickTimes) {
    const i0 = Math.round(k * SR);
    for (let s = 0; s < 0.3 * SR && i0 + s < n; s++) duck[i0 + s] = Math.min(duck[i0 + s], 1 - 0.55 * Math.exp(-(s / SR) / 0.09));
  }

  // Sends to reverb.
  for (let i = 0; i < n; i++) {
    verbSend.L[i] += padBus.L[i] * 0.25 + arpBus.L[i] * 0.35;
    verbSend.R[i] += padBus.R[i] * 0.25 + arpBus.R[i] * 0.35;
  }
  const [vL, vR] = reverb(verbSend.L, verbSend.R, n);

  // Mix, soft-clip, set the level, fade the ends.
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const d = duck[i];
    const l = (padBus.L[i] + bassBus.L[i] + arpBus.L[i]) * d + drumBus.L[i] + fxBus.L[i] + vL[i] * 0.9;
    const r = (padBus.R[i] + bassBus.R[i] + arpBus.R[i]) * d + drumBus.R[i] + fxBus.R[i] + vR[i] * 0.9;
    L[i] = Math.tanh(l * 1.1);
    R[i] = Math.tanh(r * 1.1);
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  // peak at about -4.4 dBFS, which puts the mix near -15 LUFS: a bed under
  // the picture, below the -14 LUFS that YouTube and LinkedIn normalise to
  const gain = 0.6 / peak;
  const fadeIn = 0.02 * SR;
  const fadeOutStart = (duration - 1.6) * SR;
  for (let i = 0; i < n; i++) {
    let g = gain * Math.min(1, i / fadeIn);
    if (i > fadeOutStart) g *= Math.max(0, 1 - (i - fadeOutStart) / (1.6 * SR)) ** 1.5;
    L[i] *= g;
    R[i] *= g;
  }
  return { L, R, n: Math.round(duration * SR) };
}

function writeWav(file, { L, R, n }) {
  const data = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), i * 4);
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), i * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 4, 28);
  h.writeUInt16LE(4, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const only = process.argv[2];
for (const format of Object.keys(FORMATS)) {
  if (only && only !== format) continue;
  const t0 = Date.now();
  const file = new URL(`music-${format}.wav`, OUT_DIR);
  writeWav(file, render(format));
  console.log(`music-${format}.wav  ${FORMATS[format].duration}s  (${((Date.now() - t0) / 1000).toFixed(1)}s to render)`);
}
