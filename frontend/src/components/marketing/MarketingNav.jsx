import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Menu, X } from 'lucide-react';
import { Logo } from '../Logo.jsx';
import { ThemeToggle } from '../ThemeToggle.jsx';
import { Button } from '../ui/Button.jsx';
import { cn } from '../ui/cn.js';

const LINKS = [
  { to: '/product', label: 'Product' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
];

// Warm a page's lazy chunk the moment its link is hovered or focused, so the
// click shows the page rather than a blank screen. These are the same module
// specifiers App.jsx lazy-loads, so Vite dedupes them into the same chunks.
const PREFETCH = {
  '/': () => import('../../pages/marketing/Home.jsx'),
  '/product': () => import('../../pages/marketing/Product.jsx'),
  '/solutions': () => import('../../pages/marketing/Solutions.jsx'),
  '/pricing': () => import('../../pages/marketing/Pricing.jsx'),
  '/about': () => import('../../pages/marketing/About.jsx'),
  '/contact': () => import('../../pages/marketing/Contact.jsx'),
};
const prefetched = new Set();
function prefetch(to) {
  if (prefetched.has(to) || !PREFETCH[to]) return;
  prefetched.add(to);
  PREFETCH[to]().catch(() => prefetched.delete(to));
}

const MENU_ID = 'site-menu';
const MENU_LINK =
  'flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-text transition-colors hover:bg-surface-hover';

export function MarketingNav() {
  const status = useSelector((s) => s.auth.status);
  const isAuthenticated = status === 'authenticated';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const { pathname } = useLocation();
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function onKeyDown(e) {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          onMouseEnter={() => prefetch('/')}
          className="flex shrink-0 items-center rounded-md"
        >
          <Logo className="h-8 w-auto min-[360px]:h-10 lg:h-12" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex lg:gap-2">
          {LINKS.map((link) => {
            const active = pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onMouseEnter={() => prefetch(link.to)}
                onFocus={() => prefetch(link.to)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-[44px] items-center rounded-md px-2 text-[15px] font-medium underline-offset-[10px] lg:px-3 transition-colors hover:text-primary',
                  active ? 'text-primary underline decoration-2' : 'text-text',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle className="hidden sm:flex sm:h-11 sm:w-11" />
          {isAuthenticated ? (
            <Button to="/app" variant="hero" size="xl" className="px-3 min-[360px]:px-4 lg:px-5">
              Go to dashboard
            </Button>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden min-h-[44px] items-center rounded-md px-2 text-[15px] font-medium text-text transition-colors hover:text-primary sm:flex lg:px-3"
              >
                Log in
              </Link>
              <Button
                to="/login?mode=register"
                variant="hero"
                size="xl"
                className="px-3 min-[360px]:px-4 lg:px-5"
              >
                Start free
              </Button>
            </>
          )}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls={MENU_ID}
            className="flex h-11 w-11 items-center justify-center rounded-md text-text transition-colors hover:bg-surface-hover md:hidden"
          >
            {menuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id={MENU_ID}
          aria-label="Main"
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border bg-bg px-2 py-3 shadow-dp-md md:hidden"
        >
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={closeMenu}
              aria-current={pathname === link.to ? 'page' : undefined}
              className={cn(MENU_LINK, pathname === link.to && 'bg-surface-tint text-primary')}
            >
              {link.label}
            </Link>
          ))}
          <Link to="/contact" onClick={closeMenu} className={MENU_LINK}>
            Contact
          </Link>
          {!isAuthenticated && (
            <Link to="/login" onClick={closeMenu} className={MENU_LINK}>
              Log in
            </Link>
          )}
          <div className="mt-2 flex items-center justify-between border-t border-border px-3 pt-2 text-base text-text-muted sm:hidden">
            Theme
            <ThemeToggle className="h-11 w-11" />
          </div>
        </nav>
      )}
    </header>
  );
}
