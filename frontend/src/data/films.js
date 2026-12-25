import { EXTENSION_STORE_URL } from './facts.js';
import RENDERED from './films.generated.json';

const SIGN_UP = '/login?mode=register';

// The intro video of each public page, and the homepage's product demo.
// `title` names the player, `to` is where the film's closing prompt leads:
// another page, a place on this one, or another site. The scripts are in
// video/SCRIPTS.md; video/src/publish.mjs writes films.generated.json (length,
// closing prompt and file version of each finished film).
const PAGES = {
  home: { path: '/', title: 'DataPit in 45 seconds', to: SIGN_UP },
  demo: { path: null, title: 'The whole product in 72 seconds', to: SIGN_UP },
  product: { path: '/product', title: 'The DataPit product', to: SIGN_UP },
  pricing: { path: '/pricing', title: 'How DataPit pricing works', to: '#plans' },
  solutions: { path: '/solutions', title: 'DataPit for your role', to: '#roles' },
  about: { path: '/about', title: 'Why DataPit exists', to: '/product' },
  contact: { path: '/contact', title: 'How to reach DataPit', to: '#contact-form' },
  press: { path: '/press', title: 'What’s in the press kit', to: '#logos' },
  guides: { path: '/blog', title: 'How to use the guides', to: '#guides' },
  'people-search': { path: '/features/people-search', title: 'People search', to: SIGN_UP },
  'email-finder': { path: '/features/email-finder', title: 'Email finder', to: SIGN_UP },
  'chrome-extension': {
    path: '/chrome-extension',
    title: 'The Chrome extension',
    to: EXTENSION_STORE_URL,
  },
  'email-verifier': {
    path: '/tools/email-verifier',
    title: 'The free email verifier',
    to: '#tool',
  },
  founders: { path: '/solutions/founders', title: 'DataPit for founders', to: SIGN_UP },
  'account-executives': {
    path: '/solutions/account-executives',
    title: 'DataPit for account executives',
    to: SIGN_UP,
  },
  marketers: { path: '/solutions/marketers', title: 'DataPit for marketers', to: SIGN_UP },
  revops: { path: '/solutions/revops', title: 'DataPit for revenue operations', to: '#article' },
  'sales-leaders': {
    path: '/solutions/sales-leaders',
    title: 'DataPit for sales leaders',
    to: '/pricing',
  },
  'alt-apollo': {
    path: '/alternatives/apollo',
    title: 'DataPit or Apollo',
    to: '#how-does-datapit-compare-with-apollo-io',
  },
  'alt-cognism': {
    path: '/alternatives/cognism',
    title: 'DataPit or Cognism',
    to: '#datapit-vs-cognism-at-a-glance',
  },
  'alt-hunter': {
    path: '/alternatives/hunter',
    title: 'DataPit or Hunter',
    to: '#how-do-datapit-and-hunter-io-compare',
  },
  'alt-lusha': {
    path: '/alternatives/lusha',
    title: 'DataPit or Lusha',
    to: '#datapit-vs-lusha-at-a-glance',
  },
  'alt-rocketreach': {
    path: '/alternatives/rocketreach',
    title: 'DataPit or RocketReach',
    to: '#what-does-rocketreach-cost-for-a-team-compared-with-datapit',
  },
  'alt-seamless-ai': {
    path: '/alternatives/seamless-ai',
    title: 'DataPit or Seamless.AI',
    to: '#datapit-vs-seamless-ai-at-a-glance',
  },
  'alt-zoominfo': {
    path: '/alternatives/zoominfo',
    title: 'DataPit or ZoomInfo',
    to: '#how-does-datapit-compare-with-zoominfo',
  },
  'vs-apollo': { path: '/compare/datapit-vs-apollo', title: 'DataPit vs Apollo', to: '#article' },
  'vs-zoominfo': {
    path: '/compare/datapit-vs-zoominfo',
    title: 'DataPit vs ZoomInfo',
    to: '#article',
  },
  'guide-find-email': {
    path: '/blog/how-to-find-someones-email-address',
    title: 'How to find someone’s email address',
    to: '#article',
  },
  'guide-verify-email': {
    path: '/blog/how-to-verify-an-email-address',
    title: 'How to verify an email address',
    to: '#article',
  },
  'guide-prospect-list': {
    path: '/blog/how-to-build-a-b2b-prospect-list',
    title: 'How to build a prospect list',
    to: SIGN_UP,
  },
  'guide-data-provider': {
    path: '/blog/how-to-choose-a-b2b-data-provider',
    title: 'How to choose a data provider',
    to: '#what-should-you-check-before-choosing-a-b2b-data-provider',
  },
  'guide-templates': {
    path: '/blog/cold-email-templates',
    title: 'Cold email templates',
    to: '#what-are-good-b2b-cold-email-templates',
  },
  'guide-follow-ups': {
    path: '/blog/cold-email-follow-ups',
    title: 'Cold email follow-ups',
    to: '#article',
  },
  'guide-deliverability': {
    path: '/blog/cold-email-deliverability',
    title: 'Cold email deliverability',
    to: '#article',
  },
  'guide-bounce-rate': {
    path: '/blog/email-bounce-rate',
    title: 'Email bounce rate',
    to: '#article',
  },
};

/** One film, ready to play, or null while it hasn't been rendered. */
export function filmById(id) {
  const page = PAGES[id];
  const rendered = RENDERED[id];
  if (!page || !rendered) return null;
  return { id, ...page, ...rendered, files: `/assets/films/${id}-${rendered.v}` };
}

const BY_PATH = Object.fromEntries(
  Object.entries(PAGES)
    .filter(([, page]) => page.path)
    .map(([id, page]) => [page.path, id]),
);

/** The intro film of the page at `path`, or null when it has none. */
export const filmForPath = (path) => filmById(BY_PATH[path]);
