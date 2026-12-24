import { Suspense, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom';
import { MarketingFrame } from './MarketingFrame.jsx';

function PageFallback() {
  // Deliberately blank: a page chunk usually arrives before a spinner would
  // have finished appearing.
  return <div className="min-h-screen" role="status" aria-label="Loading" />;
}

/** The shell every public page renders inside: nav, the page, footer. */
export function MarketingLayout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const outlet = useOutlet();
  const shownPath = useRef(pathname);

  // A page opened from a link starts at the top; Back and Forward keep the
  // position the browser restores.
  useLayoutEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <MarketingFrame>
      <Suspense fallback={<PageFallback />}>{outlet}</Suspense>
    </MarketingFrame>
  );
}
