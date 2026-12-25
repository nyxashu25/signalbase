// Photographs the real app for a film. Each film's `shoot(studio)` drives the
// app like a person would and calls snap() at every state it needs; the stage
// (film.js) then puts the pointer, camera and captions over those pictures.
//
// Pictures go to shots/<film>/, with shots.json holding where every named
// target sits, in CSS pixels, so a click lands on the real button.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { NOW, USERS, createWorld, serve } from './world.mjs';

export const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => fs.existsSync(p));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = process.env.APP_URL ?? 'http://localhost:5173';
const SCALE = 2.5; // sharp up to a 2.5x close-up

// Still pictures: no transitions half way through, and no chat button on top of the page.
const STILL = `*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}
  .fixed.bottom-5.right-5.z-40{display:none!important}`;

export async function shootFilm(film) {
  if (!film.shoot) return;
  // The old pictures stay until the new set is complete: a shoot that fails leaves the film as it was.
  const kept = path.resolve(HERE, '../shots', film.id);
  const dir = `${kept}.new`;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const shots = {};
  const browser = await chromium.launch({ executablePath: CHROME });
  const studio = {
    USERS,
    createWorld,
    /** Opens the app signed in as `user`, or a public page as a visitor (user: null). */
    async open(at, { world = createWorld(), user = USERS.iris, width = 1456, height = 819, css = '', prepare } = {}) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: SCALE, colorScheme: 'light', acceptDownloads: true });
      page.setDefaultNavigationTimeout(180000); // a busy computer can need more than half a minute
      page.on('pageerror', (e) => console.error('   page error:', e.message));
      await page.clock.setFixedTime(new Date(NOW));
      await serve(page, world, user);
      await prepare?.(page);
      const settle = async (ms = 260) => {
        await page.waitForLoadState('networkidle').catch(() => {});
        await page.waitForTimeout(ms);
      };
      const goto = async (to) => {
        await page.goto(/^https?:/.test(to) ? to : APP + to, { waitUntil: 'load' });
        await page.addStyleTag({ content: STILL + css });
        await page.evaluate(() => document.fonts.ready.then(() => null));
        await settle(900);
      };
      await goto(at);
      const snap = async (name, targets = {}, { settle: wait = true } = {}) => {
        if (shots[name]) throw new Error(`two shots are called ${name}`);
        if (wait) await settle();
        const boxes = {};
        for (const [key, target] of Object.entries(targets)) {
          boxes[key] = await target.first().evaluate((el) => {
            const r = el.getBoundingClientRect();
            const solid = (e) => { for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; } return '#fff'; };
            return { x: r.x, y: r.y, w: r.width, h: r.height, radius: parseFloat(getComputedStyle(el).borderRadius) || 0, behind: solid(el.parentElement), field: el.matches('input:not([type=checkbox], [type=radio]), textarea, select') };
          });
        }
        await page.screenshot({ path: path.join(dir, `${name}.png`), animations: 'disabled' });
        shots[name] = { w: width, h: height, at: boxes };
        process.stdout.write(`   ${name}\n`);
      };
      /** Types letter by letter, one shot per letter: name-0 (empty) to name-N. */
      const type = async (field, text, name, targets = {}) => {
        await field.click();
        await snap(`${name}-0`, targets);
        for (let i = 1; i <= text.length; i++) {
          await field.press(text[i - 1] === ' ' ? 'Space' : text[i - 1]);
          await snap(`${name}-${i}`, targets);
        }
      };
      return { page, snap, type, goto, settle, close: () => page.close() };
    },
  };
  try {
    await film.shoot(studio);
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(dir, 'shots.json'), JSON.stringify(shots, null, 1));
  fs.rmSync(kept, { recursive: true, force: true });
  fs.renameSync(dir, kept);
}
