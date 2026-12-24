import { MarketingFooter } from './MarketingFooter.jsx';
import { MarketingNav } from './MarketingNav.jsx';

/**
 * The static frame around every public page. MarketingLayout draws it in the
 * browser and prerender/entry-server.jsx on the server, so the markup a
 * reader first sees and the live page are the same. Pages provide only
 * their own sections.
 */
export function MarketingFrame({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <a
        href="#content"
        className="sr-only rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50"
      >
        Skip to content
      </a>
      <MarketingNav />
      <main id="content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
