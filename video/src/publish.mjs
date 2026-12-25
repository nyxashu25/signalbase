// Turns finished films into what the website serves.
//
//   node src/publish.mjs            every film that has been rendered
//   node src/publish.mjs home demo  only these
//
// Writes frontend/public/assets/films/<id>-<version>-{wide,phone}.{mp4,webp} and .vtt,
// and lists them in frontend/src/data/films.generated.json. The version comes from the
// finished film, so a changed film gets a new address and browsers can keep the old one
// for good. The videos aren't in git: they're copied to the server (see STUDIO.md).
// It refuses a film whose video is older than what it was made from.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import { POSTERS } from './posters.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VIDEO = path.join(HERE, '..');
const SITE = path.join(VIDEO, '..', 'frontend');
const DEST = path.join(SITE, 'public', 'assets', 'films');
const INDEX = path.join(SITE, 'src', 'data', 'films.generated.json');
// Shown at most ~960 (wide) and ~480 (phone) CSS pixels across.
const CUTS = { wide: { size: '1280:720', crf: 25 }, phone: { size: '720:900', crf: 25 } };

const SOUND = '128k'; // at 96k the loudest films clip

const run = (...args) => execFileSync(ffmpeg, ['-v', 'error', '-y', ...args]);
const rendered = (id) => ['wide', 'phone'].every((c) => fs.existsSync(path.join(VIDEO, 'out/films', id, `${id}-${c}.mp4`)));

const asked = process.argv.slice(2);
const all = fs.readdirSync(path.join(VIDEO, 'films')).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)).filter(rendered);
const ids = asked.length ? asked : all;
fs.mkdirSync(DEST, { recursive: true });
const index = fs.existsSync(INDEX) ? JSON.parse(fs.readFileSync(INDEX, 'utf8')) : {};
// A film is gone when its script is, not when it just hasn't been rendered on this computer.
for (const id of Object.keys(index)) if (!fs.existsSync(path.join(VIDEO, 'films', `${id}.mjs`))) delete index[id];

const stale = execFileSync(process.execPath, [path.join(HERE, 'stale.mjs')], { cwd: VIDEO, encoding: 'utf8' }).trim().split(' ');
const outdated = ids.filter((id) => stale.includes(id));
if (outdated.length) throw new Error(`make these again first: ${outdated.join(' ')}`);

let total = 0;
for (const id of ids) {
  if (!rendered(id)) throw new Error(`${id} has not been rendered in both sizes`);
  const source = path.join(VIDEO, 'films', `${id}.mjs`);
  const { default: film } = await import(pathToFileURL(source));
  const poster = POSTERS[id];
  if (poster === undefined) throw new Error(`${id}: choose its picture in src/posters.mjs`);
  const action = fs.readFileSync(source, 'utf8').match(/endCard\(\{[^}]*?action:\s*(['"])(.+?)\1/)?.[2] ?? film.action;
  if (!action) throw new Error(`${id}: no end card action found`);

  const master = (cut) => path.join(VIDEO, 'out/films', id, `${id}-${cut}.mp4`);
  const vtt = path.join(VIDEO, 'out/films', id, `${id}.vtt`);
  const hash = crypto.createHash('sha256');
  for (const f of [master('wide'), master('phone'), vtt]) hash.update(fs.readFileSync(f));
  hash.update(JSON.stringify([CUTS, SOUND, poster]));
  const v = hash.digest('hex').slice(0, 8);

  if (index[id]?.v !== v || !fs.existsSync(path.join(DEST, `${id}-${v}-phone.webp`))) {
    for (const [cut, { size, crf }] of Object.entries(CUTS)) {
      const out = path.join(DEST, `${id}-${v}-${cut}`);
      const scale = `scale=${size}:flags=lanczos+accurate_rnd+full_chroma_int`;
      run('-i', master(cut), '-vf', scale, '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-g', '150',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', SOUND, '-movflags', '+faststart', `${out}.mp4`);
      run('-ss', String(poster), '-i', master(cut), '-frames:v', '1', '-vf', scale, '-c:v', 'libwebp', '-quality', '82', `${out}.webp`);
    }
    fs.copyFileSync(vtt, path.join(DEST, `${id}-${v}.vtt`));
  }
  index[id] = { v, seconds: film.duration, cardAt: film.endCard, action };
  const sizes = Object.keys(CUTS).map((c) => fs.statSync(path.join(DEST, `${id}-${v}-${c}.mp4`)).size);
  total += sizes.reduce((a, b) => a + b);
  console.log(`${id.padEnd(24)} ${v}  ${sizes.map((s) => `${(s / 1e6).toFixed(1)} MB`).join(', ')}`);
}
fs.writeFileSync(INDEX, `${JSON.stringify(Object.fromEntries(Object.entries(index).sort(([a], [b]) => a.localeCompare(b))), null, 2)}\n`);
// Only now that the list names the new files: the old versions, and films that no longer exist.
const kept = new Set(Object.entries(index).map(([id, film]) => `${id}-${film.v}`));
for (const f of fs.readdirSync(DEST)) if (!kept.has(f.replace(/(-(wide|phone))?\.\w+$/, ''))) fs.rmSync(path.join(DEST, f));
console.log(`${ids.length} films, ${(total / 1e6).toFixed(0)} MB`);
