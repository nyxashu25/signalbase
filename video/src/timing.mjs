// One clock for picture and sound. The music is 120 BPM in 4/4, so a beat is
// 0.5 s and a bar is 2 s; every scene starts on a bar line, so cuts land on
// the downbeat. Both music.mjs (Node) and stage.js (the browser) import this.

export const BPM = 120;
export const BEAT = 60 / BPM; // 0.5 s
export const BAR = BEAT * 4; // 2 s
export const FPS = 30;

// Scenes per format, in bars. `id` picks the scene builder in stage.js.
const WIDE = [
  ['hook', 2], // "Still guessing emails?"  -> drop on bar 3
  ['brand', 2],
  ['search', 5],
  ['reveal', 4],
  ['lists', 4],
  ['company', 3],
  ['extension', 7],
  ['credits', 4],
  ['plans', 2],
  ['cta', 3],
];

const TALL = [
  ['hook', 2],
  ['brand', 1],
  ['search', 2],
  ['reveal', 3],
  ['extension', 3],
  ['lists', 2],
  ['cta', 2],
];

function layout(list) {
  let bar = 0;
  return list.map(([id, bars]) => {
    const scene = { id, startBar: bar, bars, start: bar * BAR, end: (bar + bars) * BAR };
    bar += bars;
    return scene;
  });
}

export const FORMATS = {
  wide: { width: 1920, height: 1080, scenes: layout(WIDE) },
  tall: { width: 1080, height: 1920, scenes: layout(TALL) },
};
for (const f of Object.values(FORMATS)) f.duration = f.scenes.at(-1).end;

// The hook flashes wrong guesses at an address; each flash gets a tick in the
// music. Times are seconds from the start (same in both formats).
// Every person and company in the video is invented; the domains were checked
// to be unregistered (NXDOMAIN) when this was written.
export const HOOK_GUESSES = [
  { t: 0.5, text: 'jordan@lumacrest.io' },
  { t: 0.875, text: 'j.bennett@lumacrest.io' },
  { t: 1.25, text: 'jbennett@luma-crest.com' },
  { t: 1.625, text: 'jordan.b@lumacrest.co' },
  { t: 2.0, text: 'bennett.j@lumacrest.io' },
  { t: 2.375, text: 'jordanb@lumacrest.io' },
  { t: 2.75, text: 'jordan.bennett@???' },
];

/** Scene boundaries (seconds) after the first, where a transition sits. */
export const cuts = (format) => FORMATS[format].scenes.slice(1).map((s) => s.start);
