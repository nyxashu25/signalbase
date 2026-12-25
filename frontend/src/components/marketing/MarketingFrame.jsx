import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { MarketingFooter } from './MarketingFooter.jsx';
import { MarketingNav } from './MarketingNav.jsx';

// Before the new page paints. The prerender has no layout, and React warns
// about layout effects there.
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * The static frame around every public page. MarketingLayout draws it in the
 * browser and prerender/entry-server.jsx on the server, so the markup a
 * reader first sees and the live page are the same. The sign-in screens draw
 * their own (AuthScreen). Pages provide only their own sections.
 */
export function MarketingFrame({ children }) {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const shownPath = useRef(null);

  // A page opened from a link starts at the top, however far down the link
  // was; Back and Forward keep the position the browser restores.
  useBrowserLayoutEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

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
