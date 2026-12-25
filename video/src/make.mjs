// Makes a film from its script: node src/make.mjs <film> [options]
//
//   --shots              photograph the app again (needs the site running: APP_URL, default localhost:5173)
//   --format wide,phone  which cuts (default both): 1920x1080 and 1080x1350
//   --captions           also draw the captions into the picture (for sharing outside the site)
//   --stills 1,4.5       only save those frames, to out/films/<film>/stills/
//   --voice af_heart     another narrator
//
// Result in out/films/<film>/: <film>-wide.mp4, <film>-phone.mp4, <film>.vtt.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import ffmpegPath from 'ffmpeg-static';
import { CHROME, shootFilm } from './shoot.mjs';
import { captionsFrom, toVtt } from './captions.mjs';
import { clicks, score, wav } from './score.mjs';
import { slot } from './slots.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VIDEO = path.resolve(HERE, '..');
const REPO = path.resolve(VIDEO, '..');
const FPS = 30;
const SIZES = { wide: [1920, 1080], phone: [1080, 1350] };

const args = process.argv.slice(2);
const has = (n) => args.includes(`--${n}`);
const opt = (n, d) => (has(n) ? args[args.indexOf(`--${n}`) + 1] : d);
const id = args[0];
const film = (await import(pathToFileURL(path.join(VIDEO, 'films', `${id}.mjs`)).href)).default;
const OUT = path.join(VIDEO, 'out/films', id);
const VOICE = path.join(OUT, 'voice');
fs.mkdirSync(VOICE, { recursive: true });

// --- 1. pictures of the app ---------------------------------------------------
const shotsFile = path.join(VIDEO, 'shots', id, 'shots.json');
// Several films can be worked on at once; the heavy steps take turns.
const done_ = await slot(has('stills') || has('sound') ? 'draft' : 'render', has('stills') || has('sound') ? 3 : 2);
if (film.shoot && (has('shots') || !fs.existsSync(shotsFile))) {
  console.log('Photographing the app');
  await shootFilm(film);
}

// --- 2. the voice ---------------------------------------------------------------
const job = {
  voice: opt('voice', film.voice ?? 'af_heart'),
  speed: film.speed ?? 1,
  rows: film.rows.map(({ id: rid, text, pauses, speed }) => ({ id: rid, text, pauses, speed })),
};
const engine = fs.readFileSync(path.join(VIDEO, 'voice/say.py'), 'utf8');
const key = crypto.createHash('sha1').update(JSON.stringify(job) + engine).digest('hex');
const keyFile = path.join(VOICE, 'key.txt');
if (!fs.existsSync(keyFile) || fs.readFileSync(keyFile, 'utf8') !== key) {
  fs.writeFileSync(path.join(VOICE, 'job.json'), JSON.stringify(job, null, 1));
  const py = [path.join(VIDEO, 'voice/.venv/Scripts/python.exe'), path.join(VIDEO, 'voice/.venv/bin/python')].find((p) => fs.existsSync(p));
  const r = spawnSync(py, [path.join(VIDEO, 'voice/say.py'), path.join(VOICE, 'job.json'), VOICE], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`the voice failed:\n${r.stderr}`);
  fs.writeFileSync(path.join(VOICE, 'sounds.txt'), r.stdout); // how each row is read, to check names
  fs.writeFileSync(keyFile, key);
}
const spoken = JSON.parse(fs.readFileSync(path.join(VOICE, 'timings.json'), 'utf8'));

// --- 3. one timeline for voice, picture and captions ------------------------------
let fits = true;
const rows = film.rows.map((r) => {
  const start = r.at + (r.lead ?? 0.15);
  const { duration, words } = spoken[r.id];
  const spare = r.until - (start + duration);
  if (spare < 0) fits = false;
  console.log(`${r.id.padEnd(4)} ${r.at.toFixed(1).padStart(5)}-${r.until.toFixed(1).padEnd(5)} speaks ${duration.toFixed(2)}s, ${spare.toFixed(2)}s to spare${spare < 0 ? '   TOO LONG' : ''}`);
  return { id: r.id, start: r.at, voiceAt: start, words: words.map((w) => ({ ...w, row: r.id, start: w.start + start, end: w.end + start })) };
});
if (!fits) throw new Error('a line runs past its slot');
const caps = captionsFrom(rows.flatMap((r) => r.words));
// The captions must say exactly what the script says.
const squash = (s) => s.replace(/\s+/g, ' ').trim();
if (squash(caps.map((c) => c.text).join(' ')) !== squash(film.rows.map((r) => r.text).join(' '))) throw new Error('the captions differ from the script');
fs.writeFileSync(path.join(OUT, `${id}.vtt`), toVtt(caps));
const shots = fs.existsSync(shotsFile) ? JSON.parse(fs.readFileSync(shotsFile, 'utf8')) : {};
fs.writeFileSync(path.join(OUT, 'data.json'), JSON.stringify({ duration: film.duration, rows, captions: caps, shots }));

// --- 4. the picture -----------------------------------------------------------
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const ALLOWED = ['/video/src/', '/video/films/', `/video/shots/${id}/`, `/video/out/films/${id}/data.json`, '/frontend/public/logos/',
  '/frontend/node_modules/@fontsource-variable/montserrat/files/', '/frontend/node_modules/@fontsource-variable/inter/files/'];
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(REPO, url);
  if (!ALLOWED.some((a) => url.startsWith(a)) || !file.startsWith(REPO) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'max-age=3600' });
  return fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: CHROME, args: ['--force-color-profile=srgb', '--disable-lcd-text', '--font-render-hinting=none'] });

async function openStage(format, withCaptions) {
  const [width, height] = SIZES[format];
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  let failed = null;
  page.on('pageerror', (e) => { failed = e; });
  await page.goto(`http://127.0.0.1:${server.address().port}/video/src/film.html?film=${id}&format=${format}${withCaptions ? '&captions=1' : ''}`);
  for (let i = 0; i < 600; i++) {
    if (failed) throw failed;
    if (await page.evaluate(() => window.__ready === true)) return page;
    await page.waitForTimeout(100);
  }
  throw new Error('the stage never got ready');
}
const ffmpeg = (a, input) => new Promise((resolve, reject) => {
  const p = spawn(ffmpegPath, a, { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => (err += d));
  p.on('close', (code) => (code === 0 ? resolve(err) : reject(new Error(`ffmpeg exited ${code}: ${err.slice(-900)}`))));
  if (input) input(p.stdin);
});

async function picture(format, withCaptions, file) {
  const frames = Math.round(film.duration * FPS);
  const workers = Math.max(2, Math.min(6, Math.floor(os.cpus().length / 2)));
  const chunk = Math.ceil(frames / workers);
  const tmp = path.join(OUT, `tmp-${format}${withCaptions ? '-c' : ''}`);
  fs.mkdirSync(tmp, { recursive: true });
  let done = 0;
  const t0 = Date.now();
  const parts = await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const from = w * chunk;
    const to = Math.min(frames, from + chunk);
    if (from >= to) return null;
    const page = await openStage(format, withCaptions);
    const part = path.join(tmp, `${w}.mp4`);
    await ffmpeg(['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      // Chrome's JPEGs are full-range BT.601; deliver limited-range BT.709, tagged.
      '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-tune', 'animation', '-g', String(FPS * 2),
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-r', String(FPS), part],
    async (stdin) => {
      for (let f = from; f < to; f++) {
        await page.evaluate((t) => window.seek(t), f / FPS);
        const jpg = await page.screenshot({ type: 'jpeg', quality: 95, timeout: 180000 }); // outlasts a computer that dozes off
        if (!stdin.write(jpg)) await new Promise((r) => stdin.once('drain', r));
        done += 1;
        if (done % 300 === 0) console.log(`   ${format}: ${done}/${frames} frames, ${(done / ((Date.now() - t0) / 1000)).toFixed(1)} a second`);
      }
      stdin.end();
    });
    await page.close();
    return part;
  }));
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, parts.filter(Boolean).map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
  const sound = await soundtrack();
  await ffmpeg(['-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', sound, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-t', String(film.duration), '-movflags', '+faststart', file]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${path.relative(VIDEO, file)}  ${film.duration}s  ${(fs.statSync(file).size / 1e6).toFixed(1)} MB  (${Math.round((Date.now() - t0) / 1000)}s to make)`);
}

// --- 5. the sound ---------------------------------------------------------------
let soundFile = null;
async function soundtrack() {
  if (soundFile) return soundFile;
  const page = await openStage('wide', false);
  const times = await page.evaluate(() => window.__clicks);
  await page.close();
  fs.writeFileSync(path.join(OUT, 'bed.wav'), wav(score(film.duration, film.endCard ?? film.duration - 3)));
  fs.writeFileSync(path.join(OUT, 'clicks.wav'), wav(clicks(film.duration, times)));
  const inputs = rows.flatMap((r) => ['-i', path.join(VOICE, `${r.id}.wav`)]);
  const delayed = rows.map((r, i) => `[${i}]aresample=48000,adelay=${Math.round(r.voiceAt * 1000)}[r${i}]`).join(';');
  const voice = path.join(OUT, 'voice.wav');
  await ffmpeg(['-y', ...inputs, '-filter_complex',
    `${delayed};${rows.map((_, i) => `[r${i}]`).join('')}amix=inputs=${rows.length}:normalize=0,highpass=f=75,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=140:makeup=1,apad=whole_dur=${film.duration}[v]`,
    '-map', '[v]', '-t', String(film.duration), voice]);
  const loud = Number((await ffmpeg(['-hide_banner', '-i', voice, '-af', 'ebur128', '-f', 'null', '-'])).match(/I:\s+(-?[\d.]+) LUFS\s*(?![\s\S]*I:\s)/)?.[1]);
  const gain = (-16 - loud).toFixed(2);
  soundFile = path.join(OUT, 'sound.wav');
  // The bed drops about 6 dB while the narrator speaks.
  await ffmpeg(['-y', '-i', voice, '-i', path.join(OUT, 'bed.wav'), '-i', path.join(OUT, 'clicks.wav'), '-filter_complex',
    `[0]volume=${gain}dB,asplit=2[v][key];[1]volume=${film.bed ?? -11}dB[b];[b][key]sidechaincompress=threshold=0.02:ratio=2.5:attack=60:release=500[bd];[2]volume=-9dB[c];[v]aformat=channel_layouts=stereo[vs];[vs][bd][c]amix=inputs=3:normalize=0,alimiter=limit=0.84:level=false[a]`,
    '-map', '[a]', '-ar', '48000', soundFile]);
  const mix = await ffmpeg(['-hide_banner', '-i', soundFile, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  console.log(`sound: voice raised ${gain} dB; mix ${mix.match(/I:\s+(-?[\d.]+) LUFS\s*(?![\s\S]*I:\s)/)?.[1]} LUFS, peak ${mix.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]} dBFS, ${times.length} clicks`);
  return soundFile;
}

try {
  const formats = opt('format', 'wide,phone').split(',');
  if (has('stills')) {
    const dir = path.join(OUT, 'stills');
    fs.mkdirSync(dir, { recursive: true });
    for (const format of formats) {
      const page = await openStage(format, true);
      for (const t of opt('stills').split(',').map(Number)) {
        await page.evaluate((x) => window.seek(x), t);
        await page.screenshot({ path: path.join(dir, `${format}-${t.toFixed(2).padStart(5, '0')}.png`) });
      }
      await page.close();
    }
  } else if (has('sound')) await soundtrack();
  else {
    for (const format of formats) {
      await picture(format, false, path.join(OUT, `${id}-${format}.mp4`));
      if (has('captions')) await picture(format, true, path.join(OUT, `${id}-${format}-captions.mp4`));
    }
  }
} finally {
  await browser.close();
  server.close();
  done_();
}
