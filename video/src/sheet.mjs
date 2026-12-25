// Puts a film's stills on contact sheets: node src/sheet.mjs <film> <wide|phone> [columns]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';

const [film, format, cols = '3'] = process.argv.slice(2);
const dir = path.resolve('out/films', film, 'stills');
const files = fs.readdirSync(dir).filter((f) => f.startsWith(`${format}-`) && f.endsWith('.png')).sort();
const w = format === 'wide' ? 800 : 420;
const rows = Math.ceil(files.length / cols);
const inputs = files.flatMap((f) => ['-i', path.join(dir, f)]);
const h = format === 'wide' ? 450 : 525;
const layout = files.map((_, i) => `${(i % cols) * (w + 8)}_${Math.floor(i / cols) * (h + 8)}`).join('|');
const out = path.join(dir, `sheet-${format}.png`);
const r = spawnSync(ffmpegPath, ['-v', 'error', '-y', ...inputs, '-filter_complex',
  `${files.map((_, i) => `[${i}]scale=${w}:${h}[s${i}]`).join(';')};${files.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=0x888888`, '-frames:v', '1', out], { encoding: 'utf8' });
console.log(r.stderr || `${out}  ${files.length} frames, ${rows} rows: ${files.map((f) => f.slice(format.length + 1, -4)).join(' ')}`);
