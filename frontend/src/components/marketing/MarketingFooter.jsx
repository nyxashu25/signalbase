import { Link } from 'react-router-dom';
import { Container } from './Section.jsx';
import { LIVE } from '../../data/facts.js';

// "Outreach" only once sequence emails are really delivered (LIVE in facts.js).
const TAGLINE = LIVE.sequenceSending
  ? 'The B2B contact data platform: search, reveal and outreach on one credit ledger.'
  : 'The B2B contact data platform: search, reveal and build lists on one credit ledger.';

const COLUMNS = [
  {
    heading: 'Product',
    links: [
      { label: 'Product', to: '/product' },
      { label: 'Solutions', to: '/solutions' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Chrome extension', to: '/chrome-extension' },
    ],
  },
  {
    heading: 'Compare',
    links: [
      { label: 'Apollo alternative', to: '/alternatives/apollo' },
      { label: 'ZoomInfo alternative', to: '/alternatives/zoominfo' },
      { label: 'Lusha alternative', to: '/alternatives/lusha' },
      { label: 'DataPit vs Apollo', to: '/compare/datapit-vs-apollo' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Guides', to: '/blog' },
      { label: 'Free email verifier', to: '/tools/email-verifier' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Press', to: '/press' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
    ],
  },
];

const LINK = 'rounded-sm text-text-muted transition-colors hover:text-text hover:underline';

/** The deep-plum footer under every public page. */
export function MarketingFooter() {
  return (
    <footer className="theme-plum">
      <Container className="py-12 sm:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-[minmax(0,2fr)_repeat(5,minmax(0,1fr))]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <img
              src="/logos/datapit-logo-dark.svg"
              alt="DataPit"
              width="560"
              height="150"
              className="h-12 w-auto"
            />
            <p className="mt-4 max-w-[260px] text-sm leading-relaxed text-text-muted">{TAGLINE}</p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <p className="font-heading text-sm font-semibold text-text">{col.heading}</p>
              <ul className="mt-3 flex flex-col">
                {col.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={`${LINK} inline-block py-1.5 text-sm`}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-sm text-text-muted sm:flex-row sm:items-center">
          <span>&copy; {new Date().getFullYear()} DataPit. All rights reserved.</span>
          <Link to="/login" className={`${LINK} inline-block py-1.5`}>
            Log in
          </Link>
        </div>
      </Container>
    </footer>
  );
}
