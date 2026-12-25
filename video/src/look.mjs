// A sheet of frames from the finished film, to check it by eye.
// node src/look.mjs <film> <wide|phone> [1.5]          one frame every 1.5 seconds, small
// node src/look.mjs <film> <wide|phone> 3.2,3.4,3.6    exactly these seconds, large
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import ffmpeg from 'ffmpeg-static';

const [id, format = 'wide', when = '1.5'] = process.argv.slice(2);
const dir = `out/films/${id}`;
const { duration, captions } = JSON.parse(fs.readFileSync(`${dir}/data.json`, 'utf8'));
const exact = when.includes(',');
const times = exact
  ? when.split(',').filter(Boolean).map(Number)
  : Array.from({ length: Math.floor((duration - 0.2) / Number(when)) + 1 }, (_, i) => i * Number(when));
const wide = format === 'wide';
const cols = Math.min(times.length, exact ? (wide ? 2 : 4) : wide ? 4 : 7);
const size = exact ? (wide ? '960:540' : '486:608') : wide ? '480:270' : '270:338';
const out = `${dir}/look-${format}${exact ? '-at' : ''}.png`;
const film = `${dir}/${id}-${format}.mp4`;
const tile = `tile=${cols}x${Math.ceil(times.length / cols)}:padding=6:color=gray`;
// Exact seconds are looked up one by one; an even row of frames is read in one pass, which is much faster.
const picture = exact
  ? [
      ...times.flatMap((t) => ['-ss', String(t), '-i', film]),
      '-filter_complex',
      `${times.map((_, i) => `[${i}:v]trim=end_frame=1,scale=${size}:flags=lanczos,setsar=1[f${i}]`).join(';')};` +
        `${times.map((_, i) => `[f${i}]`).join('')}concat=n=${times.length}:v=1,${tile}[o]`,
      '-map',
      '[o]',
    ]
  : ['-i', film, '-vf', `fps=1/${when}:start_time=0:round=near,scale=${size}:flags=lanczos,${tile}`];
execFileSync(ffmpeg, ['-v', 'error', '-y', ...picture, '-frames:v', '1', out]);
console.log(out);
times.forEach((t, i) =>
  console.log(`${i + 1}. ${t.toFixed(1)}s ${captions.find((c) => t >= c.start && t < c.end)?.text ?? '-'}`),
);
