// Lists the films whose finished video is older than what it was made from.
// node src/stale.mjs          then: node src/make.mjs <id> for each
import fs from 'node:fs';

const time = (file) => fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0;
// A film's own files: itself and every helper it imports, however deep.
const sources = (file, seen = new Set()) => {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const [, next] of fs.readFileSync(`films/${file}`, 'utf8').matchAll(/from '\.\/([\w-]+\.mjs)'/g)) sources(next, seen);
  return seen;
};
const shared = Math.max(...['src/film.js', 'src/film.html', 'voice/say.py'].map(time));
const stale = [];
for (const file of fs.readdirSync('films')) {
  const id = file.replace('.mjs', '');
  if (!/export default/.test(fs.readFileSync(`films/${file}`, 'utf8'))) continue;
  const made = Math.min(time(`out/films/${id}/${id}-wide.mp4`), time(`out/films/${id}/${id}-phone.mp4`));
  const newest = Math.max(shared, time(`shots/${id}/shots.json`), ...[...sources(file)].map((f) => time(`films/${f}`)));
  if (made < newest) stale.push(id);
}
console.log(stale.join(' '));
