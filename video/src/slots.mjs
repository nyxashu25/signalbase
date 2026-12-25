// Lets several film makers share one computer: at most `max` of each kind of
// heavy step run at a time, the rest wait. A slot is a folder holding its owner's pid.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.join(os.tmpdir(), 'datapit-film-slots');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };

export async function slot(kind, max) {
  fs.mkdirSync(ROOT, { recursive: true });
  for (let waited = 0; ; waited += 1) {
    for (let i = 0; i < max; i++) {
      const dir = path.join(ROOT, `${kind}-${i}`);
      const owner = path.join(dir, 'pid');
      try {
        fs.mkdirSync(dir);
        fs.writeFileSync(owner, String(process.pid));
        const free = () => fs.rmSync(dir, { recursive: true, force: true });
        process.once('exit', free);
        return free;
      } catch {
        // Taken. If its owner has gone, clear it for the next try.
        let pid = 0;
        try { pid = Number(fs.readFileSync(owner, 'utf8')); } catch { /* being created */ }
        if (pid && !alive(pid)) fs.rmSync(dir, { recursive: true, force: true });
      }
    }
    if (waited === 5) console.log(`waiting for a free ${kind} slot...`);
    await new Promise((r) => setTimeout(r, 1000));
  }
}
