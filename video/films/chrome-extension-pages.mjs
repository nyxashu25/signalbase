// Photographs the real Chrome extension (extension/*.js, unmodified) on pages of
// our own: plain, unbranded stand-ins for a profile, an email thread, a calendar
// event and a CRM record. Every request is answered here; nothing reaches the
// internet. Node only: the films import it inside shoot().
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../extension');
const file = (name) => fs.readFileSync(path.join(EXT, name), 'utf8');
const REVEAL = 4; // CREDIT_COSTS.EXTENSION_REVEAL

const PEOPLE = {
  maya: { firstName: 'Maya', lastName: 'Vale', title: 'Marketing lead', seniority: 'Manager', department: 'Marketing', email: 'maya.vale@loomvale.example' },
  theo: { firstName: 'Theo', lastName: 'Brandt', title: 'Marketing manager', seniority: 'Manager', department: 'Marketing', email: 'theo.brandt@loomvale.example' },
};
const LOOMVALE = { id: 'loomvale', name: 'Loomvale', domain: 'loomvale.example' };
const mask = (s) => s[0] + '*'.repeat(Math.max(s.length - 1, 3));

/** What background.js hands back, in the shapes of backend/src/services/extensionService.js. */
function answer(world, user, msg) {
  const purse = world.purses[user.key];
  const contact = (id) => {
    const p = PEOPLE[id];
    const revealed = world.revealed.has(id);
    const [local, domain] = p.email.split('@');
    return { id, ...p, email: revealed ? p.email : `${mask(local)}@${mask(domain.split('.')[0])}.example`, emailVerified: false, phone: null, location: 'London, UK', linkedinUrl: null, company: LOOMVALE, revealed, hasPhone: false };
  };
  const found = (id) => ({ status: 'found', contact: contact(id), cost: world.revealed.has(id) ? 0 : REVEAL });
  const ok = (data) => ({ ok: true, status: 200, data });
  const me = () => ({ user: { name: user.name, email: user.email }, workspace: { name: 'Northpeak Sales', plan: world.plan }, balance: purse.balance, revealCost: REVEAL });
  switch (msg.type) {
    case 'status': return world.connected === false ? { ok: false, error: 'NOT_CONNECTED' } : { ok: true, me: me() };
    case 'saveKey': world.connected = true; return { ok: true, me: me() };
    case 'observe':
    case 'person': return ok({ ...found('maya'), titleChangeReported: false });
    case 'lookupEmails': return ok({ results: msg.emails.map((email) => {
      const id = Object.keys(PEOPLE).find((k) => PEOPLE[k].email === email);
      return id ? { email, ...found(id) } : { email, status: 'not_found' };
    }) });
    case 'reveal': {
      const id = msg.contactId;
      const alreadyRevealed = world.revealed.has(id);
      if (!alreadyRevealed) {
        world.revealed.add(id);
        purse.balance -= REVEAL;
        purse.ledger.unshift({ id: `${user.key}-x${purse.ledger.length}`, reason: 'EXTENSION_REVEAL', delta: -REVEAL, amountCents: null, createdAt: world.tick(), contact: PEOPLE[id] });
      }
      return ok({ email: PEOPLE[id].email, emailVerified: false, phone: null, alreadyRevealed });
    }
    default: throw new Error(`the extension asked for ${msg.type}`);
  }
}

// --- the pages ---------------------------------------------------------------
const CSS = `*{box-sizing:border-box;margin:0}body{background:#f1f1f4;color:#23242b;font:15px/1.5 "Segoe UI",Arial,sans-serif;overflow:hidden}
  .card{background:#fff;border:1px solid #dddee4;border-radius:10px}.dim{color:#6c6e7a}.bar{height:9px;border-radius:5px;background:#e4e5ea}
  .pic{display:flex;align-items:center;justify-content:center;border-radius:50%;background:#d9dcea;color:#474c69;font-weight:600}
  .btn{display:inline-block;padding:6px 18px;border-radius:18px;border:1px solid #9a9cab;font-weight:600;font-size:14px}`;
const bars = (...w) => w.map((x) => `<div class="bar" style="width:${x}%;margin-top:11px"></div>`).join('');
const doc = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${CSS}</style></head><body>${body}</body></html>`;

/** A person's public profile. */
export const profile = (narrow) => {
  const w = narrow ? 520 : 640;
  const company = narrow ? '' : `<div style="position:absolute;right:62px;top:158px;display:flex;gap:12px;align-items:center"><div class="pic" style="width:40px;height:40px;border-radius:8px;font-size:15px">LO</div><div style="line-height:1.35"><b><a href="/company/loomvale" style="color:inherit;text-decoration:none">Loomvale</a></b><div class="dim" style="font-size:13px">Software</div></div></div>`;
  // On a phone the name sits beside the picture, above where the extension's card opens.
  const who = `<h1 style="font-size:27px;line-height:1.25">Maya Vale</h1><div style="font-size:17px">Marketing lead at Loomvale</div><span class="dim">London, UK</span>`;
  const top = narrow
    ? `<div style="height:56px;background:#dfe2ee"></div><div style="display:flex;gap:16px;padding:0 24px"><div class="pic" style="width:96px;height:96px;margin-top:-32px;border:4px solid #fff;font-size:32px">MV</div><div style="padding-top:4px">${who}</div></div><div style="padding:16px 24px 0"><span class="btn" style="background:#3d4157;border-color:#3d4157;color:#fff">Message</span></div>`
    : `<div style="height:76px;background:#dfe2ee"></div><div class="pic" style="width:104px;height:104px;margin:-56px 0 0 24px;border:4px solid #fff;font-size:34px">MV</div><div style="padding:8px 24px 0">${who}<div style="margin-top:12px;display:flex;gap:10px"><span class="btn" style="background:#3d4157;border-color:#3d4157;color:#fff">Message</span><span class="btn">More</span></div></div>`;
  return doc('Maya Vale', `<main style="position:relative;width:${narrow ? 560 : 1040}px;padding:${narrow ? 12 : 20}px ${narrow ? 20 : 40}px">
    <section class="card" style="position:relative;width:${w}px;overflow:hidden;padding-bottom:18px">${top}${company}</section>
    <section class="card" style="width:${w}px;margin-top:14px;padding:16px 24px 24px;display:flex;justify-content:space-between"><div style="width:${narrow ? 460 : 230}px"><b style="font-size:18px">Experience</b>
      <div style="margin-top:8px;font-weight:600">Loomvale</div><div>Marketing lead</div><div class="dim">2024 to now</div>${narrow ? bars(82, 64) : ''}</div>${narrow ? '' : `<div style="width:330px;padding-top:26px">${bars(100, 88, 94, 60)}</div>`}</section>
    ${narrow ? '' : `<aside style="position:absolute;left:700px;top:20px;width:300px"><div class="card" style="padding:16px 20px 24px">${bars(48, 90, 74)}</div><div class="card" style="margin-top:14px;padding:16px 20px 24px">${bars(56, 86, 68, 78)}</div></aside>`}</main>`);
};

/** An open email thread. Senders carry an email attribute, which is what the extension reads. */
export const thread = (narrow) => doc('Spring launch', `<div style="display:flex;height:100vh">
    <div style="width:${narrow ? 0 : 170}px;overflow:hidden;padding:${narrow ? 0 : '26px 24px'}">${bars(80, 58, 66, 50, 62)}</div>
    <div role="main" class="card" style="flex:1;border-radius:14px 0 0 0;padding:20px 28px"><h2 style="font-size:23px">Spring launch</h2>
      <div style="display:flex;gap:14px;margin-top:16px"><div class="pic" style="width:42px;height:42px">MV</div><div><b email="maya.vale@loomvale.example">Maya Vale</b><div class="dim" style="font-size:13px">to me, <span email="theo.brandt@loomvale.example">Theo Brandt</span></div></div></div>
      <div style="margin:18px 0 0 56px;font-size:16px;width:${narrow ? 420 : 400}px">Hi Iris,<br>Thanks for the notes on the spring launch. Theo is looking after the dates and is copied here.<br>Maya</div></div></div>`);

/** A calendar event, open. */
export const event = (narrow) => {
  const cell = (d, h) => `<div style="border:1px solid #e1e2e8;border-width:0 1px 1px 0;padding:6px 8px;font-size:12px;color:#6c6e7a">${d}${h ? `<div style="margin-top:5px;border-radius:4px;background:#d9dcea;color:#474c69;padding:2px 6px">${h}</div>` : ''}</div>`;
  const days = Array.from({ length: 28 }, (_, i) => cell(i + 1, { 5: 'Team review', 11: 'Spring launch', 18: 'Planning' }[i]));
  return doc('Calendar', `<div style="height:100vh;background:#fff;display:grid;grid-template-columns:repeat(7,1fr);grid-auto-rows:25vh">${days.join('')}</div>
    <div role="dialog" class="card" style="position:fixed;left:${narrow ? 24 : 150}px;top:${narrow ? 24 : 60}px;width:400px;padding:22px 26px 26px;box-shadow:0 14px 40px rgba(30,30,60,.2)"><h2 style="font-size:22px">Spring launch call</h2><div class="dim">Tuesday 12 January, 14:00</div>
      <div style="margin-top:14px;font-weight:600">2 guests</div>${['maya:Maya Vale:MV', 'theo:Theo Brandt:TB'].map((g) => { const [id, name, i] = g.split(':'); return `<div data-email="${PEOPLE[id].email}" style="display:flex;align-items:center;gap:12px;margin-top:10px"><span class="pic" style="width:32px;height:32px;font-size:13px">${i}</span>${name}</div>`; }).join('')}</div>`);
};

/** A contact record in a CRM; flavour b moves things about, so two CRMs don't look like one. */
export const record = (narrow, b) => doc('Maya Vale', `<main style="padding:20px 24px;display:flex;${b ? 'flex-direction:column;' : ''}gap:16px;height:100vh">
    <div class="card" style="${b ? 'padding:18px 24px;display:flex;gap:18px;align-items:center' : `width:${narrow ? 512 : 310}px;padding:22px 24px`}"><div class="pic" style="width:60px;height:60px;font-size:21px;${b ? 'border-radius:12px' : ''}">MV</div>
      <div><h1 style="font-size:23px;margin-top:${b ? 0 : 10}px">Maya Vale</h1><div class="dim">Marketing lead at Loomvale</div></div>
      ${b ? '' : `<div class="dim" style="margin-top:16px;font-size:13px">Email</div><a href="mailto:maya.vale@loomvale.example" style="color:#3d4157">maya.vale@loomvale.example</a><div class="dim" style="margin-top:12px;font-size:13px">Account</div>Loomvale<div class="dim" style="margin-top:12px;font-size:13px">Stage</div>Lead`}</div>
    ${b ? `<div class="card" style="width:${narrow ? 512 : 610}px;padding:16px 24px 22px;display:grid;grid-template-columns:1fr 1fr;gap:14px 24px"><div><div class="dim" style="font-size:13px">Email</div><a href="mailto:maya.vale@loomvale.example" style="color:#3d4157">maya.vale@loomvale.example</a></div><div><div class="dim" style="font-size:13px">Account</div>Loomvale</div><div><div class="dim" style="font-size:13px">Lead status</div>Open</div><div><div class="dim" style="font-size:13px">Owner</div>Iris Moreno</div></div>` : narrow ? '' : `<div style="width:300px"><div class="card" style="padding:14px 22px 24px">${bars(44, 92, 78)}</div><div class="card" style="padding:14px 22px 24px;margin-top:14px">${bars(56, 88, 70)}</div></div>`}</main>`);

export const WHERE = {
  profile: 'https://www.linkedin.com/in/maya-vale',
  thread: 'https://mail.google.com/mail/u/0/#inbox/FMfcgzQXJWDcpkmZlklxcLtrbtwLwXHM',
  event: 'https://calendar.google.com/calendar/u/0/r/month',
  record: 'https://app.hubspot.com/contacts/48213/record/0-1/90133',
  recordB: 'https://northpeak.lightning.force.com/lightning/r/Contact/0035g00000NorthAAA/view',
};

/**
 * Opens one of the pages above in a browser with the extension. narrow: the phone cut's own window.
 * Without html it's the real page of the site at `url`, seen by a visitor, in a window of `size`.
 */
export async function extensionTab(open, { url, html, world, user, narrow = false, size }) {
  const [width, height, scale] = size ?? (narrow ? [560, 520, 3.4] : [1040, 460, 3.4]);
  let slow = 0;
  const app = await open(url, {
    world, user: html ? user : null, width, height,
    async prepare(page) {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
      await page.route('**/*', (route) => {
        const at = new URL(route.request().url());
        if (at.pathname === '/popup.html') return route.fulfill({ contentType: 'text/html', body: file('popup.html') });
        if (at.pathname === '/popup.js') return route.fulfill({ contentType: 'text/javascript', body: file('popup.js') });
        if (!html) return route.fallback();
        return route.request().isNavigationRequest() ? route.fulfill({ contentType: 'text/html', body: html }) : route.abort();
      });
      await page.exposeFunction('dpAnswer', async (msg) => {
        const wait = slow;
        slow = 0;
        if (wait) await new Promise((r) => setTimeout(r, wait));
        return answer(world, user, msg);
      });
      await page.addInitScript((tab) => {
        const attach = Element.prototype.attachShadow;
        Element.prototype.attachShadow = function open_(o) { return attach.call(this, { ...o, mode: 'open' }); };
        window.chrome = {
          runtime: { lastError: null, sendMessage: (msg, done) => { window.dpAnswer(msg).then(done); } },
          tabs: { query: (_q, done) => done([{ url: tab }]) },
        };
      }, url);
    },
  });
  const { page } = app;
  const panel = page.locator('#datapit-panel-host');
  const app_ = url.includes('linkedin') ? 'content.js' : 'apps.js';
  return {
    ...app, panel,
    card: panel.locator('.card'), launcher: panel.locator('.launcher'), pill: panel.locator('.pill').first(),
    reveal: panel.locator('[data-reveal]').first(), value: panel.locator('.value').first(), note: panel.locator('.body .muted').last(),
    slow: (ms) => { slow = ms; },
    /** What Chrome does on a matching page: runs the extension's own scripts. */
    inject: async () => { await page.evaluate(file('ui.js')); await page.evaluate(file(app_)); },
    /** The toolbar popup, over the page where Chrome puts it. Its targets sit in a frame, so they need the frame's offset. */
    async popup() {
      await page.evaluate((x) => {
        const f = document.createElement('iframe');
        f.src = '/popup.html';
        f.id = 'popup';
        f.style.cssText = `position:fixed;top:6px;right:${x}px;width:312px;height:400px;border:0;border-radius:8px;box-shadow:0 10px 34px rgba(30,30,60,.35);z-index:999`;
        document.body.append(f);
      }, narrow ? 14 : 22);
      const frame = page.frameLocator('#popup');
      const fit = async () => {
        await page.waitForTimeout(250);
        const h = await frame.locator('body').evaluate((b) => Math.ceil(b.getBoundingClientRect().height));
        await page.locator('#popup').evaluate((f, px) => { f.style.height = `${px}px`; }, h);
        return h;
      };
      const inFrame = (loc) => ({ first: () => ({ evaluate: async (fn) => {
        const o = await page.locator('#popup').boundingBox();
        const b = await loc.first().evaluate(fn);
        return { ...b, x: b.x + o.x, y: b.y + o.y };
      } }) });
      await fit();
      return { frame, fit, inFrame, box: page.locator('#popup'), key: frame.locator('#key'), save: frame.locator('#save'), status: frame.locator('.status') };
    },
  };
}
