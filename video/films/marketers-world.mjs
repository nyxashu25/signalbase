// Company size, for the films that filter by it. The invented workspace (src/world.mjs) sends no size counts and
// ignores the size filter, so this adds both the way the product's backend does: every size group is listed, with
// its count (backend/src/services/searchService.js). The companies are still the workspace's own.
import { USERS, serve } from '../src/world.mjs';

const SIZES = [['1-10', 1, 10], ['11-50', 11, 50], ['51-200', 51, 200], ['201-500', 201, 500], ['501-1000', 501, 1000], ['1001-5000', 1001, 5000], ['5001+', 5001, Infinity]];
const sizeOf = (c) => SIZES.find(([, from, to]) => c.headcountMin >= from && c.headcountMin <= to)[0];
const counts = (rows, get) => {
  const n = new Map();
  for (const r of rows) n.set(get(r), (n.get(get(r)) ?? 0) + 1);
  return [...n].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
};

/** Pass as `prepare` to studio.open: prepare: companySizes(world). */
export const companySizes = (world, user = USERS.iris) => async (page) => {
  let answer;
  await serve({ route: (_, handler) => { answer = handler; }, addInitScript: () => {} }, world, user);
  await page.route(/\/api\/v1\/search\/companies\?/, async (route) => {
    const found = await new Promise((ok, no) => {
      answer({ request: () => route.request(), fulfill: (r) => ok(r.json) }).catch(no);
    });
    const sizes = new URL(route.request().url()).searchParams.getAll('headcount');
    const results = found.results.filter((c) => !sizes.length || sizes.includes(sizeOf(c)));
    return route.fulfill({ json: { ...found, results, total: results.length, facets: {
      ...found.facets, industry: counts(results, (c) => c.industry), location: counts(results, (c) => c.location),
      headcount: SIZES.map(([value]) => ({ value, count: results.filter((c) => sizeOf(c) === value).length })),
    } } });
  });
};

/** A target for snap() that fits what is written in a table cell, not the whole cell, so its outline stays in the picture on a phone. */
export const contentOf = (cell) => ({
  first: () => ({
    evaluate: () => cell.first().evaluate((el) => {
      const boxes = [...el.querySelectorAll('*')].filter((n) => !n.children.length && !/, 0\)$|transparent/.test(getComputedStyle(n).backgroundColor)).map((n) => n.getBoundingClientRect());
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const range = document.createRange();
        range.selectNodeContents(walk.currentNode);
        boxes.push(range.getBoundingClientRect());
      }
      const seen = boxes.filter((b) => b.width && b.height);
      const [x, y] = [Math.min(...seen.map((b) => b.left)), Math.min(...seen.map((b) => b.top))];
      return { x, y, w: Math.max(...seen.map((b) => b.right)) - x, h: Math.max(...seen.map((b) => b.bottom)) - y, radius: 0, behind: '#fff' };
    }),
  }),
});
