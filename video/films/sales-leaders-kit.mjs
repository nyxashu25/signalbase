// Shared by sales-leaders, about, solutions, pricing and revops: the app in smaller
// browser windows, so what matters is large, and two seats one above the other.
export const PEOPLE = { width: 1160, height: 1190 };
export const SETTINGS = { width: 840, height: 1190 };
export const SETTINGS_PHONE = { width: 540, height: 1300 }; // the audit table folds to fit
export const SETTINGS_SEATS = { width: 620, height: 1190 }; // just wide enough for a name and their balance
/** Columns for people() that leave no gap between an address and its button, so a phone crop holds both. */
export const NEAR = ['name', 'title', 'company', 'department', 'email'];
/** The phone cut's picture of SETTINGS_SEATS: the seats table alone, with room for labels above it. */
export const SEATS = { frame: [36, 256, 1008, 560], view: { t: 0, at: [310, 380], w: 604 }, labels: 160 };

/** People search with the filters closed and only the name and email columns: a person and their address side by side. */
export async function people({ open }, { world, user, columns = ['name', 'email'] }) {
  const app = await open('/app/people', {
    world, user, ...PEOPLE,
    prepare: (page) => page.addInitScript((c) => localStorage.setItem('dp-people-columns', JSON.stringify(c)), columns),
  });
  const { page } = app;
  await page.getByRole('button', { name: 'Hide filters' }).click();
  const away = () => page.mouse.move(600, 1150);
  await away();
  /** Where everything in one person's row is. */
  const rowOf = (name) => {
    const row = page.getByRole('row', { name: new RegExp(name) });
    return {
      row, name: row.getByText(name, { exact: true }), email: row.getByText(/@/),
      reveal: row.getByRole('button', { name: /Access email/ }), list: row.getByRole('button', { name: 'List', exact: true }),
    };
  };
  return { ...app, away, rowOf, search: page.getByPlaceholder(/Search by name/), credits: page.getByLabel(/Credit balance/) };
}

/** Clicks a reveal and photographs both states: `<name>-revealing` and `<name>-revealed`. */
export async function reveal(app, world, who, name, targets = {}) {
  const { reveal: button, ...rest } = who;
  world.delay = 1500;
  await button.click();
  await app.page.waitForTimeout(150);
  await app.snap(`${name}-revealing`, {}, { settle: false });
  await app.settle(1700);
  await app.away();
  await app.snap(`${name}-revealed`, { ...rest, ...targets });
}

/** Two seats, one above the other: where each label and window goes. */
export function strips(PHONE) {
  return PHONE
    ? { top: { y: 40, frame: [36, 126, 1008, 392] }, bottom: { y: 560, frame: [36, 646, 1008, 392] } }
    : { top: { y: 40, frame: [60, 126, 1800, 336] }, bottom: { y: 498, frame: [60, 584, 1800, 336] } };
}

/** Cameras for a row photographed by people(): the name with the address, the address with the button, the search box. */
export function rowViews(PHONE, { name, email }) {
  const y = name.y + name.h / 2;
  const w = PHONE ? 540 : 740;
  const x = (PHONE ? 136 : 66) + w / 2;
  return {
    pair: { at: [x, y + (PHONE ? 26 : -8)], w },
    act: { at: PHONE ? [880, y + 20] : [760, y + 20], w: PHONE ? 480 : 740 },
    beside: [email.x + email.w + 44, y + 16], // where a pointer can rest without covering the address
  };
}

/** The team page: where each person's balance and audit row are. `audit` is false when only the lower table is wanted. */
export function teamTargets(page, names) {
  const out = { download: page.getByRole('button', { name: 'Download team audit' }) };
  for (const [key, name] of Object.entries(names)) {
    const [seat, spent] = [0, 1].map((n) => page.getByRole('row', { name: new RegExp(name) }).nth(n));
    Object.assign(out, {
      [key]: seat, [`${key}Balance`]: seat.locator('td').nth(3),
      [`${key}Spent`]: spent, [`${key}Who`]: spent.locator('td').first(), [`${key}What`]: spent.locator('td').nth(2).locator('span').first(), [`${key}Cost`]: spent.locator('td').nth(3),
    });
  }
  return out;
}
