// The invented workspace every film is shot in, and a stand-in for the API that
// serves it to the real app. Nothing here reaches a server. People, companies
// and numbers are made up; addresses use the reserved .example domain. Prices
// and rules are the product's own (backend/src/config).
export const NOW = '2027-01-12T10:02:00';
const COST = { REVEAL: 2, EXTENSION_REVEAL: 4, COMPANY_DETAIL_VIEW: 20, CSV_EXPORT: 20, SEQUENCE_ENROLLMENT: 250 };

const COMPANIES = [
  ['loomvale', 'Loomvale', 'Software', 51, 200, 'London, UK'],
  ['orbitwell', 'Orbitwell', 'Software', 201, 500, 'Austin, TX'],
  ['mirrolab', 'Mirrolab', 'Software', 11, 50, 'Berlin, DE'],
  ['pinecove', 'Pinecove Foods', 'Food production', 201, 500, 'Leeds, UK'],
  ['vanteo', 'Vanteo Health', 'Healthcare', 501, 1000, 'Boston, MA'],
  ['harborly', 'Harborly', 'Logistics', 51, 200, 'Rotterdam, NL'],
].map(([id, name, industry, headcountMin, headcountMax, location]) => ({
  id, name, domain: `${id}.example`, industry, headcountMin, headcountMax, location,
  techStack: [], linkedinUrl: null,
}));

const PEOPLE = [
  ['tomas', 'Tomas', 'Berg', 'Finance director', 'Finance', 'Director', 'vanteo'],
  ['maya', 'Maya', 'Vale', 'Marketing lead', 'Marketing', 'Manager', 'loomvale'],
  ['hana', 'Hana', 'Sato', 'Head of sales', 'Sales', 'Director', 'orbitwell'],
  ['oscar', 'Oscar', 'Lind', 'Operations lead', 'Operations', 'Manager', 'loomvale'],
  ['priya', 'Priya', 'Nair', 'Marketing director', 'Marketing', 'Director', 'mirrolab'],
  ['ruth', 'Ruth', 'Adeyemi', 'Marketing manager', 'Marketing', 'Manager', 'pinecove'],
  ['theo', 'Theo', 'Brandt', 'Marketing manager', 'Marketing', 'Manager', 'loomvale'],
  ['jonas', 'Jonas', 'Keller', 'Procurement lead', 'Operations', 'Manager', 'harborly'],
  ['elif', 'Elif', 'Demir', 'Marketing lead', 'Marketing', 'Manager', 'orbitwell'],
  ['nadia', 'Nadia', 'Rahimi', 'Marketing analyst', 'Marketing', 'Entry', 'loomvale'],
  ['felix', 'Felix', 'Moreau', 'Marketing designer', 'Marketing', 'Entry', 'loomvale'],
  ['ines', 'Ines', 'Duarte', 'Content marketing manager', 'Marketing', 'Manager', 'loomvale'],
  ['sam', 'Sam', 'Whitlock', 'Product manager', 'Product', 'Manager', 'loomvale'],
].map(([id, firstName, lastName, title, department, seniority, co]) => ({
  id, firstName, lastName, title, department, seniority, co,
  email: `${firstName}.${lastName}@${co}.example`.toLowerCase(),
}));

export const USERS = {
  iris: { key: 'iris', id: 'u-iris', name: 'Iris Moreno', email: 'iris@northpeak.example' },
  leo: { key: 'leo', id: 'u-leo', name: 'Leo Hart', email: 'leo@northpeak.example' },
};

/**
 * A fresh workspace. Options:
 *   plan      'FREE' (one seat, 800 credits) or 'BASIC' (5 paid + 1 free seat, 900 each)
 *   lists     [{id, name, items: [person ids]}]
 *   saved     [{id, name, filters}] saved people searches
 *   revealed  person ids the workspace has already opened
 *   noEmail   person ids with no address on file: the reveal returns a first.last guess
 *   earlier   {iris: [[reason, credits, person or null, ISO time], ...], leo: [...]}, newest first
 *   verdicts  {'address': response of the public verifier}
 * Credits and history belong to each person, as in the product.
 */
export function createWorld(o = {}) {
  let clock = new Date(NOW).getTime();
  const plan = o.plan ?? 'FREE';
  const grant = plan === 'FREE' ? 800 : 900;
  const purse = (who) => {
    const earlier = (o.earlier?.[who] ?? []).map(([reason, delta, person, when], i) => {
      const p = PEOPLE.find((x) => x.id === person);
      return { id: `${who}-e${i}`, reason, delta, amountCents: null, createdAt: when, contact: p ? { firstName: p.firstName, lastName: p.lastName } : null };
    });
    return {
      balance: grant + earlier.reduce((n, t) => n + t.delta, 0),
      ledger: [...earlier, { id: `${who}-0`, reason: 'MONTHLY_GRANT', delta: grant, contact: null, amountCents: null, createdAt: '2027-01-01T00:00:00.000Z' }],
    };
  };
  return {
    plan,
    purses: { iris: purse('iris'), leo: purse('leo') },
    revealed: new Set(o.revealed ?? []),
    lists: (o.lists ?? []).map((l) => ({ type: 'CONTACTS', ...l, items: [...(l.items ?? [])] })),
    saved: [...(o.saved ?? [])],
    noEmail: new Set(o.noEmail ?? []),
    viewed: new Set(o.viewed ?? []),
    verdicts: o.verdicts ?? {},
    delay: 0, // ms before the next answer, so an in-between state can be filmed
    tick: () => new Date((clock += 60_000)).toISOString(),
  };
}

const mask = (s) => s[0] + '*'.repeat(Math.max(s.length - 1, 3));
const maskEmail = (email) => {
  const [local, domain] = email.split('@');
  const i = domain.lastIndexOf('.');
  return `${mask(local)}@${mask(domain.slice(0, i))}${domain.slice(i)}`;
};
const has = (v, q) => !q || v.toLowerCase().includes(q.toLowerCase());
const facet = (rows, get) => {
  const n = new Map();
  for (const r of rows) n.set(get(r), (n.get(get(r)) ?? 0) + 1);
  return [...n].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
};

function contact(world, p) {
  const open = world.revealed.has(p.id);
  const c = COMPANIES.find((x) => x.id === p.co);
  return {
    id: p.id, firstName: p.firstName, lastName: p.lastName, title: p.title, department: p.department,
    seniority: p.seniority, company: { id: c.id, name: c.name }, linkedinUrl: null, phone: null,
    revealed: open, email: open ? p.email : world.noEmail.has(p.id) ? null : maskEmail(p.email), emailVerified: false,
  };
}
const spend = (world, who, reason, delta, p) => {
  const purse = world.purses[who];
  purse.balance += delta;
  purse.ledger.unshift({
    id: `${who}-${purse.ledger.length}`, reason, delta, amountCents: null, createdAt: world.tick(),
    contact: p ? { firstName: p.firstName, lastName: p.lastName } : null,
  });
};

/** Answers the site's API calls on `page` from `world`, signed in as `user` (null: a visitor). */
export async function serve(page, world, user = USERS.iris) {
  const who = user?.key ?? 'iris';
  const purse = world.purses[who];
  const team = (world.plan === 'FREE' ? ['iris'] : ['iris', 'leo']).map((k) => USERS[k]);
  const me = { ...user, emailVerified: true, marketingOptOut: false, hasPassword: true, googleLinked: false, tutorialCompletedAt: NOW, createdAt: NOW };
  const workspace = { id: 'ws-northpeak', name: 'Northpeak Sales', plan: world.plan };
  const listView = (l) => ({ id: l.id, name: l.name, type: l.type, _count: { items: l.items.length }, createdAt: NOW });

  const routes = [
    ['POST', /^\/auth\/refresh$/, () => (user ? { accessToken: 'film' } : null)],
    ['GET', /^\/auth\/me$/, () => ({ user: me, workspace, role: 'OWNER' })],
    ['GET', /^\/auth\/workspaces$/, () => ({ workspaces: [{ ...workspace, role: 'OWNER', current: true }] })],
    ['GET', /^\/billing\/summary$/, () => ({
      balance: purse.balance, plan: world.plan, blocks: world.plan === 'FREE' ? 0 : 1,
      capacity: world.plan === 'FREE' ? { paid: 1, free: 0 } : { paid: 5, free: 1 },
      assigned: { paid: world.plan === 'FREE' ? 1 : 2, free: 0, pending: 0 }, memberCount: world.plan === 'FREE' ? 1 : 2,
      suggestedBlocks: 1, monthlyCreditGrant: 800, billingInterval: 'MONTH',
      creditsUsed: -purse.ledger.filter((t) => t.delta < 0).reduce((n, t) => n + t.delta, 0), seats: 1,
    })],
    ['GET', /^\/billing\/credit-costs$/, () => ({ costs: COST })],
    ['GET', /^\/billing\/transactions/, () => ({ results: purse.ledger, total: purse.ledger.length, page: 1, pageSize: 25 })],
    ['GET', /^\/search\/people\?/, (u) => {
      const get = (k) => u.searchParams.get(k) ?? '';
      // Whole values only: a location has a comma of its own ("London, UK").
      const any = (k, v) => { const w = u.searchParams.getAll(k).filter(Boolean); return !w.length || w.some((x) => `,${x},`.includes(`,${v},`)); };
      const co = (p) => COMPANIES.find((c) => c.id === p.co);
      const rows = PEOPLE.filter((p) =>
        (has(`${p.firstName} ${p.lastName}`, get('q')) || has(p.title, get('q'))) && has(p.title, get('title')) &&
        has(co(p).name, get('company')) && any('department', p.department) && any('seniority', p.seniority) &&
        any('industry', co(p).industry) && any('location', co(p).location));
      return {
        results: rows.map((p) => contact(world, p)), total: rows.length, page: 1, pageSize: 25,
        facets: { seniority: facet(rows, (p) => p.seniority), department: facet(rows, (p) => p.department), industry: facet(rows, (p) => co(p).industry), location: facet(rows, (p) => co(p).location), emailStatus: [] },
      };
    }],
    ['GET', /^\/search\/saved/, () => ({ savedSearches: world.saved })],
    ['POST', /^\/search\/saved$/, (u, m, body) => { const x = { id: `s${world.saved.length + 1}`, name: body.name, filters: body.filters }; world.saved.push(x); return { savedSearch: x }; }],
    ['GET', /^\/search\/companies\?/, (u) => { const rows = COMPANIES.filter((c) => has(c.name, u.searchParams.get('q') ?? '') && (!u.searchParams.get('industry') || u.searchParams.getAll('industry').join().includes(c.industry)) && (!u.searchParams.get('location') || u.searchParams.getAll('location').join().includes(c.location))); return ({ results: rows, total: rows.length, page: 1, pageSize: 25, facets: { industry: facet(rows, (c) => c.industry), location: facet(rows, (c) => c.location), techStack: [], headcount: [] } }); }],
    ['GET', /^\/search\/companies\/([\w-]+)$/, (u, m) => {
      const c = COMPANIES.find((x) => x.id === m[1]);
      const viewCost = world.viewed.has(c.id) ? 0 : COST.COMPANY_DETAIL_VIEW;
      if (viewCost) { world.viewed.add(c.id); spend(world, who, 'COMPANY_VIEW', -viewCost); }
      return { company: { ...c, viewCost, contacts: PEOPLE.filter((p) => p.co === c.id).map((p) => contact(world, p)) } };
    }],
    ['POST', /^\/contacts\/([\w-]+)\/reveal$/, (u, m) => {
      const p = PEOPLE.find((x) => x.id === m[1]);
      if (!world.revealed.has(p.id)) { world.revealed.add(p.id); spend(world, who, 'EMAIL_REVEAL', -COST.REVEAL, p); }
      return { email: p.email, emailVerified: false, phone: null };
    }],
    ['GET', /^\/lists$/, () => ({ lists: world.lists.map(listView) })],
    ['POST', /^\/lists$/, (u, m, body) => { const l = { id: `l${world.lists.length + 1}`, name: body.name, type: body.type, items: [] }; world.lists.push(l); return { list: listView(l) }; }],
    ['POST', /^\/lists\/([\w-]+)\/items$/, (u, m, body) => { const l = world.lists.find((x) => x.id === m[1]); if (!l.items.includes(body.contactId)) l.items.push(body.contactId); return { item: { id: body.contactId } }; }],
    ['GET', /^\/lists\/([\w-]+)$/, (u, m) => { const l = world.lists.find((x) => x.id === m[1]); return { list: { ...listView(l), items: l.items.map((id) => ({ id: `i-${id}`, contactId: id, contact: contact(world, PEOPLE.find((p) => p.id === id)) })) } }; }],
    ['GET', /^\/dashboard\/onboarding$/, () => ({ groups: [], completedCount: 7, totalCount: 7, percent: 100, creditsEarned: 0, creditsAvailable: 0, nextTask: null, justRewarded: [] })],
    ['GET', /^\/dashboard\/stats$/, () => ({ revealsThisMonth: 0, creditsUsedThisMonth: 0, activeSequences: 0, lists: world.lists.length, savedContacts: 0 })],
    ['GET', /^\/tickets/, () => ({ results: [], total: 0, page: 1, pageSize: 25, counts: {} })],
    ['GET', /^\/workspace\/members$/, () => ({
      members: team.map((x, i) => ({ id: `m${i}`, user: x, role: i ? 'MEMBER' : 'OWNER', seatType: 'PAID', balance: world.purses[x.key].balance, joinedAt: '2027-01-01T09:00:00Z' })),
      seats: { plan: world.plan, total: world.plan === 'FREE' ? 1 : 6, members: team.length, pendingInvites: 0 },
    })],
    ['GET', /^\/workspace\/invites$/, () => ({ invites: [] })],
    ['GET', /^\/workspace\/audit$/, () => {
      const members = team.map((x) => {
        const spent = world.purses[x.key].ledger.filter((t) => t.delta < 0);
        const byReason = {};
        for (const t of spent) byReason[t.reason] = (byReason[t.reason] ?? 0) - t.delta;
        return { userId: x.id, name: x.name, email: x.email, actionCount: spent.length, byReason, totalSpent: spent.reduce((n, t) => n - t.delta, 0) };
      }).sort((x, y) => y.totalSpent - x.totalSpent);
      return { members, unattributed: { totalSpent: 0, actionCount: 0 }, totalSpent: members.reduce((n, x) => n + x.totalSpent, 0) };
    }],
    ['GET', /^\/api-keys$/, () => ({ keys: [] })],
    ['POST', /^\/contact$/, () => ({})],
    ['GET', /^\/public\/email-formats/, () => ({ formats: [] })],
    ['POST', /^\/public\/tools\/verify-email$/, (u, m, body) => world.verdicts[body.email] ?? {
      email: body.email, verdict: 'valid', reason: 'ok', mxHosts: [`mx1.${body.email.split('@')[1]}`],
      checks: { syntax: true, domainExists: true, mxRecords: true, disposable: false, roleAccount: false, freeProvider: false },
    }],
    ['GET', /^\/workspace$/, () => ({ workspace: { ...workspace, motto: null, logoUrl: null } })],
  ];

  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace(/^\/api\/v1/, '');
    if (world.delay) { const d = world.delay; world.delay = 0; await new Promise((r) => setTimeout(r, d)); }
    if (req.method() === 'GET' && path === '/workspace/audit/export') {
      return route.fulfill({ status: 200, headers: { 'content-type': 'text/csv', 'content-disposition': 'attachment; filename="team-credit-audit.csv"' }, body: 'Date,Teammate,Action,Credits\n' });
    }
    if (req.method() === 'GET' && /^\/(lists\/[\w-]+|search\/people)\/export/.test(path)) {
      spend(world, who, 'CSV_EXPORT', -COST.CSV_EXPORT);
      return route.fulfill({ status: 200, headers: { 'content-type': 'text/csv', 'content-disposition': 'attachment; filename="list.csv"' }, body: 'First name,Last name,Email\n' });
    }
    for (const [method, re, answer] of routes) {
      const target = re.source.includes('\\?') ? path + url.search : path;
      const m = req.method() === method && target.match(re);
      if (m) {
        const body = answer(url, m, req.postDataJSON?.() ?? null);
        return body ? route.fulfill({ json: body }) : route.fulfill({ status: 401, json: { error: { message: 'No session' } } });
      }
    }
    console.log(`   no answer for ${req.method()} ${path}`);
    return route.fulfill({ status: 404, json: { error: { message: 'not in this film' } } });
  });
  await page.addInitScript(() => {
    localStorage.setItem('dp:nag:lastShown', String(Date.now() + 1e10));
    localStorage.setItem('dp-nav-rail', 'true');
    localStorage.setItem('dp-people-columns', JSON.stringify(['name', 'title', 'company', 'email']));
  });
}
