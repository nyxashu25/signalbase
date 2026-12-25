// First step of the build: every film in src/data/films.js must be finished,
// and its files must be here and whole. They aren't in git (see RUNBOOK.md), so
// a server that wasn't given them would otherwise publish pages without their
// film, or with half of one, which browsers would keep for a year. Stopping
// here leaves the site that's live untouched.
import fs from 'node:fs';

const at = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => fs.readFileSync(at(path), 'utf8');

// The keys of PAGES. Node can't import films.js itself: it imports the JSON the way Vite does.
const ids = [...read('src/data/films.js').matchAll(/^ {2}'?([\w-]+)'?: \{/gm)].map((m) => m[1]);
const rendered = JSON.parse(read('src/data/films.generated.json'));

// A copy that broke off has the right name, but not the length it says it has.
function isWhole(file) {
  const data = fs.readFileSync(file);
  if (file.pathname.endsWith('.vtt')) return data.toString().startsWith('WEBVTT');
  if (data.length < 8) return false;
  if (file.pathname.endsWith('.webp')) return data.readUInt32LE(4) + 8 === data.length;
  // An MP4 is a row of boxes, each starting with its size.
  let end = 0;
  while (end + 8 <= data.length) {
    const size = data.readUInt32BE(end);
    if (size < 8) return false;
    end += size;
  }
  return end === data.length;
}

const problems = ids.flatMap((id) => {
  if (!rendered[id]) return [`${id}: not in src/data/films.generated.json`];
  return ['-wide.mp4', '-phone.mp4', '-wide.webp', '-phone.webp', '.vtt'].flatMap((end) => {
    const name = `${id}-${rendered[id].v}${end}`;
    const file = at(`public/assets/films/${name}`);
    if (!fs.existsSync(file)) return [`${name}: missing`];
    return isWhole(file) ? [] : [`${name}: incomplete, copy it again`];
  });
});
if (ids.length === 0) problems.push('no films found in src/data/films.js');

if (problems.length) {
  console.error('The build stopped: films are missing (see "Production server" in RUNBOOK.md).');
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`films: ${ids.length} complete`);
