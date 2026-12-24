// /email-format: every company with a published email format, A to Z.
// Prerendered from GET /api/v1/public/email-formats (scripts/prerender.mjs
// embeds the response as page data); client-side navigation fetches it.
import { Link, useLocation } from 'react-router-dom';
import { PageHero } from '../../../components/marketing/PageHero.jsx';
import { Section } from '../../../components/marketing/Section.jsx';
import { BODY, MEASURE } from '../../../components/marketing/ContentArticle.jsx';
import { TEXT_LINK } from '../../../components/marketing/textLink.js';
import { Button } from '../../../components/ui/Button.jsx';
import { cn } from '../../../components/ui/cn.js';
import { usePageData } from '../../../prerender/pageData.js';
import { useGetEmailFormatsQuery } from '../../../api/marketingApi.js';
import { formatCount } from '../../../data/facts.js';
import { MIN_CONTACTS, groupAlphabetically, percent, topPattern } from './formatUtils.js';

const letterId = (letter) => `letter-${letter === '#' ? 'other' : letter}`;

function CompanyRow({ company }) {
  const top = topPattern(company);
  return (
    <Link
      to={`/email-format/${company.domain}`}
      className="group grid min-h-[44px] grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-0.5 rounded-sm py-3 text-[15px] leading-relaxed transition-colors hover:bg-surface-hover sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_8rem] sm:px-3"
    >
      <span className="col-span-2 min-w-0 sm:col-span-1">
        <span className="font-semibold text-text underline-offset-[3px] group-hover:text-primary group-hover:underline">
          {company.name}
        </span>{' '}
        <span className="text-text-muted [overflow-wrap:anywhere]">{company.domain}</span>
      </span>
      <span className="min-w-0 tabular-nums text-text-muted">
        {top && (
          <>
            <span className="font-mono text-sm text-text">{top.pattern}</span> {percent(top.share)}
            <span className="sr-only"> · </span>
          </>
        )}
      </span>{' '}
      <span className="whitespace-nowrap text-right tabular-nums text-text-muted">
        {formatCount(company.sampleSize)} addresses
      </span>
    </Link>
  );
}

function CompanyList({ companies }) {
  const groups = groupAlphabetically(companies);
  return (
    <div className="mt-8 flex flex-col gap-10">
      {groups.length > 1 && (
        <nav aria-label="Companies by letter">
          <ul className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <li key={g.letter}>
                <a
                  href={`#${letterId(g.letter)}`}
                  className="flex h-11 min-w-[44px] items-center justify-center rounded-md border border-border bg-surface-elevated px-3 text-[15px] font-semibold text-text transition-colors hover:border-primary/50 hover:text-primary"
                >
                  {g.letter}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {groups.map((g) => (
        <section
          key={g.letter}
          aria-labelledby={letterId(g.letter)}
          className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-[8rem_minmax(0,1fr)]"
        >
          <h2 id={letterId(g.letter)} className="scroll-mt-4 text-card text-text md:pt-3">
            {g.letter === '#' ? '0–9 and symbols' : g.letter}
          </h2>
          <ul className="divide-y divide-border border-y border-border">
            {g.companies.map((c) => (
              <li key={c.domain}>
                <CompanyRow company={c} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function EmailFormatIndex() {
  const { pathname } = useLocation();
  const pageData = usePageData(pathname);
  const { currentData, isError, refetch } = useGetEmailFormatsQuery(undefined, {
    skip: Boolean(pageData),
  });
  const data = pageData ?? currentData ?? null;
  const companies = data?.companies ?? [];
  const minContacts = data?.minContacts ?? MIN_CONTACTS;
  const state = data ? (companies.length ? 'list' : 'empty') : isError ? 'error' : 'loading';

  const sub =
    state === 'list'
      ? `The email address formats ${formatCount(companies.length)} companies use, measured from the work addresses in DataPit. Each company has at least ${minContacts} addresses behind it.`
      : 'The email address formats companies use, measured from the work addresses in DataPit: first.last, flast, first and more.';

  return (
    <>
      <PageHero eyebrow="Email formats" title="Company email formats" sub={sub} width="content" />
      <Section width="content" spacing="sm" aria-busy={state === 'loading'}>
        {state === 'list' && (
          <>
            <p className={cn(BODY, MEASURE)}>
              Each page shows how a company builds its work addresses, how common each pattern is
              and how many addresses it’s based on. Examples use the placeholder name Jane Doe.
              Guessed an address?{' '}
              <Link to="/tools/email-verifier" className={TEXT_LINK}>
                Check it with the free email verifier
              </Link>
              .
            </p>
            <CompanyList companies={companies} />
          </>
        )}
        {state === 'empty' && (
          <p className={cn(BODY, MEASURE)}>
            Company email formats are coming soon. We publish a company’s format once DataPit has at
            least {minContacts} of its work addresses. Until then,{' '}
            <Link to="/tools/email-verifier" className={TEXT_LINK}>
              check an address with the free email verifier
            </Link>
            .
          </p>
        )}
        {state === 'error' && (
          <div role="alert" className="flex flex-col items-start gap-5">
            <p className={cn(BODY, MEASURE)}>
              We couldn’t load the list of company email formats. Check your internet connection and
              try again.
            </p>
            <Button size="xl" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        )}
        {state === 'loading' && (
          <p role="status" className={BODY}>
            Loading company email formats…
          </p>
        )}
      </Section>
    </>
  );
}
