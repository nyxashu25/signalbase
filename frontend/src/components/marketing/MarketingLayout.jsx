import { Suspense } from 'react';
import { useOutlet } from 'react-router-dom';
import { MarketingFrame } from './MarketingFrame.jsx';

function PageFallback() {
  // Deliberately blank: a page chunk usually arrives before a spinner would
  // have finished appearing.
  return <div className="min-h-screen" role="status" aria-label="Loading" />;
}

/** The shell every public page renders inside: nav, the page, footer. */
export function MarketingLayout() {
  const outlet = useOutlet();

  return (
    <MarketingFrame>
      <Suspense fallback={<PageFallback />}>{outlet}</Suspense>
    </MarketingFrame>
  );
}
