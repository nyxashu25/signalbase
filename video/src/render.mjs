// Render the tour: headless Chrome draws each frame (stage.html, seek(t)),
// ffmpeg encodes them and adds the music.
//
//   node src/render.mjs                      both formats -> out/datapit-tour-{wide,tall}.mp4
//   node src/render.mjs wide                 one format
//   node src/render.mjs wide --stills 1,4.5  PNG frames at those seconds -> out/stills/
//
// Frames are rendered by several pages in parallel, each into its own video
// segment, then joined losslessly and muxed with out/music-<format>.wav.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import ffmpegPath from 'ffmpeg-static';
import { FORMATS, FPS } from './timing.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const OUT = path.resolve(HERE, '../out');
const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => fs.existsSync(p));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.css': 'text/css' };
function serve() {
  // Only the stage's own files are reachable: the video source, the logos and the font.
  const allowed = ['/video/src/', '/frontend/public/logos/', '/frontend/node_modules/@fontsource-variable/montserrat/files/'];
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(REPO, url);
    if (!allowed.some((a) => url.startsWith(a)) || !file.startsWith(REPO) || !fs.existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function openStage(browser, port, format) {
  const { width, height } = FORMATS[format];
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto(`http://127.0.0.1:${port}/video/src/stage.html?format=${format}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
  return page;
}

function run(args, input) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, args, { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}: ${err.slice(-800)}`))));
    if (input) input(p.stdin);
  });
}

async function renderSegment(page, format, from, to, file, onFrame) {
  await run(
    ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', // Chrome's JPEGs are full-range BT.601; deliver limited-range BT.709, tagged.
     '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
     '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-g', String(FPS * 2),
     '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-r', String(FPS), file],
    async (stdin) => {
      for (let f = from; f < to; f++) {
        await page.evaluate((t) => window.seek(t), f / FPS);
        const jpg = await page.screenshot({ type: 'jpeg', quality: 94 });
        if (!stdin.write(jpg)) await new Promise((r) => stdin.once('drain', r));
        onFrame();
      }
      stdin.end();
    },
  );
}

async function renderVideo(browser, port, format) {
  const { duration } = FORMATS[format];
  const frames = Math.round(duration * FPS);
  const workers = Math.max(2, Math.min(6, os.cpus().length - 1));
  const chunk = Math.ceil(frames / workers);
  const tmp = path.join(OUT, `tmp-${format}`);
  fs.mkdirSync(tmp, { recursive: true });
  let done = 0;
  const t0 = Date.now();
  const tick = () => {
    done += 1;
    if (done % 60 === 0 || done === frames) {
      const rate = done / ((Date.now() - t0) / 1000);
      process.stdout.write(`\r${format}: ${done}/${frames} frames  ${rate.toFixed(1)} fps  ~${Math.round((frames - done) / rate)}s left   `);
    }
  };
  const segments = [];
  await Promise.all(
    Array.from({ length: workers }, async (_, w) => {
      const from = w * chunk;
      const to = Math.min(frames, from + chunk);
      if (from >= to) return;
      const page = await openStage(browser, port, format);
      const file = path.join(tmp, `seg-${String(w).padStart(2, '0')}.mp4`);
      segments[w] = file;
      await renderSegment(page, format, from, to, file, tick);
      await page.close();
    }),
  );
  process.stdout.write('\n');
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, segments.filter(Boolean).map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
  const music = path.join(OUT, `music-${format}.wav`);
  const out = path.join(OUT, `datapit-tour-${format}.mp4`);
  await run(['-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', music, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
    // AAC overshoots on the synth's sharp transients; a 15 kHz low-pass and a soft
    // limiter keep decoded peaks near -4 dBFS without changing the loudness (~-15 LUFS)
    '-af', 'lowpass=f=15000:poles=2,alimiter=limit=0.5:attack=1:release=60:level=false', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out]);
  fs.rmSync(tmp, { recursive: true, force: true });
  const mb = (fs.statSync(out).size / 1e6).toFixed(1);
  console.log(`${path.relative(process.cwd(), out)}  ${duration}s  ${mb} MB  (${Math.round((Date.now() - t0) / 1000)}s)`);
}

async function renderStills(browser, port, format, times) {
  const dir = path.join(OUT, 'stills');
  fs.mkdirSync(dir, { recursive: true });
  const page = await openStage(browser, port, format);
  for (const t of times) {
    await page.evaluate((x) => window.seek(x), t);
    const file = path.join(dir, `${format}-${String(t.toFixed(2)).padStart(6, '0')}.png`);
    await page.screenshot({ path: file });
    console.log(file);
  }
  await page.close();
}

const args = process.argv.slice(2);
const formats = args.filter((a) => FORMATS[a]);
const stillsAt = args.includes('--stills') ? args[args.indexOf('--stills') + 1].split(',').map(Number) : null;
if (!CHROME) throw new Error('No Chrome or Edge found to render with.');
fs.mkdirSync(OUT, { recursive: true });
const server = await serve();
const browser = await chromium.launch({ executablePath: CHROME, args: ['--force-color-profile=srgb', '--disable-lcd-text', '--font-render-hinting=none'] });
try {
  for (const format of formats.length ? formats : Object.keys(FORMATS)) {
    if (stillsAt) await renderStills(browser, server.address().port, format, stillsAt);
    else {
      if (!fs.existsSync(path.join(OUT, `music-${format}.wav`))) throw new Error(`Run "npm run music" first (out/music-${format}.wav missing).`);
      await renderVideo(browser, server.address().port, format);
    }
  }
} finally {
  await browser.close();
  server.close();
}
