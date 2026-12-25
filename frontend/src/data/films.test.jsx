import { describe, expect, it } from 'vitest';
import { ContentArticle } from '../components/marketing/ContentArticle.jsx';
import { CONTENT_PAGES } from '../content/registry.generated.js';
import { About } from '../pages/marketing/About.jsx';
import { BlogIndex } from '../pages/marketing/BlogIndex.jsx';
import { Contact } from '../pages/marketing/Contact.jsx';
import { Home } from '../pages/marketing/Home.jsx';
import { Press } from '../pages/marketing/Press.jsx';
import { Pricing } from '../pages/marketing/Pricing.jsx';
import { Product } from '../pages/marketing/Product.jsx';
import { Solutions } from '../pages/marketing/Solutions.jsx';
import { SEO_ROUTES } from '../seo/site.js';
import { mockFetchRoutes, renderWithProviders } from '../test/testUtils.jsx';
import { filmForPath } from './films.js';

const BODIES = import.meta.glob('../content/pages/**/*.js', { eager: true });
const SCREENS = {
  '/': Home,
  '/pricing': Pricing,
  '/product': Product,
  '/solutions': Solutions,
  '/about': About,
  '/press': Press,
  '/contact': Contact,
  '/blog': BlogIndex,
};

const published = [...SEO_ROUTES, ...CONTENT_PAGES.filter((page) => page.published)];
const films = published.map((page) => ({ page, film: filmForPath(page.path) }));

describe('the closing prompt of each film', () => {
  it('that names a page leads to one that is published', () => {
    const paths = new Set([...published.map((page) => page.path), '/login?mode=register']);
    const broken = films.filter(({ film }) => film?.to.startsWith('/') && !paths.has(film.to));
    expect(broken.map(({ film }) => `${film.id} -> ${film.to}`)).toEqual([]);
  });

  it.each(
    films
      .filter(({ film }) => film?.to.startsWith('#'))
      .map(({ page, film }) => [`${page.path} ${film.to}`, page, film]),
  )('leads to a place on the same page: %s', (name, page, film) => {
    mockFetchRoutes([]);
    const Screen = SCREENS[page.path];
    const { container } = renderWithProviders(
      Screen ? (
        <Screen />
      ) : (
        <ContentArticle page={BODIES[page.source.replace(/^src/, '..')].default} />
      ),
      { route: page.path },
    );
    expect(container.querySelectorAll(`[id="${film.to.slice(1)}"]`)).toHaveLength(1);
  });
});
