// A company's email format: /email-format/:domain. Prerendered per company
// from GET /api/v1/public/email-formats (scripts/prerender.mjs), which embeds
// the CompanyFormat as page data; the first render uses that, and client-side
// navigation fetches GET /api/v1/public/email-formats/:domain instead.
import { Link, useLocation } from 'react-router-dom';
import {
  ARTICLE_H2,
  ArticleHero,
  BODY,
  Callout,
  CtaPanel,
  MEASURE,
  TABLE,
  TableFrame,
  formatDay,
} from '../../../components/marketing/ContentArticle.jsx';
import { Section } from '../../../components/marketing/Section.jsx';
import { TEXT_LINK } from '../../../components/marketing/textLink.js';
import { Button } from '../../../components/ui/Button.jsx';
import { cn } from '../../../components/ui/cn.js';
import { usePageData } from '../../../prerender/pageData.js';
import { useGetEmailFormatQuery } from '../../../api/marketingApi.js';
import { FREE_PLAN_MONTHLY_CREDITS } from '../../../data/plans.js';
import { formatCount } from '../../../data/facts.js';
import { MIN_CONTACTS, answerSentence, isOther, percent, sortedPatterns } from './formatUtils.js';

/** "acme.com" from "/email-format/acme.com". */
export function domainFromPath(pathname) {
  return pathname
    .replace(/^\/email-format\/?/, '')
    .replace(/\/+$/, '')
    .toLowerCase();
}

function PatternTable({ company }) {
  const patterns = sortedPatterns(company);
  const n = formatCount(company.sampleSize);
  const caption = `Email formats at ${company.name}, from ${n} addresses`;
  return (
    <figure className="mt-6 flex flex-col gap-3">
      <figcaption className="text-base font-semibold text-text">{caption}</figcaption>
      <TableFrame label={caption}>
        <table className={TABLE.table}>
          <thead>
            <tr className={TABLE.headRow}>
              <th scope="col" className={cn(TABLE.headCell, 'w-[30%] sm:w-[22%]')}>
                Pattern
              </th>
              <th scope="col" className={TABLE.headCell}>
                Example
              </th>
              <th scope="col" className={TABLE.headCell}>
                Share
              </th>
            </tr>
          </thead>
          <tbody>
            {patterns.map((p) => {
              const width = Math.max(0, Math.min(100, Math.round((Number(p.share) || 0) * 100)));
              return (
                <tr key={p.pattern} className={TABLE.row}>
                  <th scope="row" className={TABLE.rowHead}>
                    {isOther(p) ? 'Other formats' : <span className="font-mono">{p.pattern}</span>}
                  </th>
                  <td
                    className={cn(
                      TABLE.cell,
                      'font-mono text-[13px] leading-6 text-text-muted sm:text-sm',
                    )}
                  >
                    {isOther(p) || !p.example ? (
                      <span>
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">No single example</span>
                      </span>
                    ) : (
                      <span className="break-all">{p.example}</span>
                    )}
                  </td>
                  <td className={cn(TABLE.cell, 'tabular-nums sm:w-[38%]')}>
                    <div className="flex items-center gap-3">
                      <span className="w-11 shrink-0 font-semibold">{percent(p.share)}</span>
                      <span
                        aria-hidden="true"
                        className="hidden h-2 flex-1 overflow-hidden rounded-full bg-surface-sunken sm:block"
                      >
                        <span
                          className="block h-full rounded-full bg-primary"
                          style={{ width: `${width}%` }}
                        />
                      </span>
                    </div>
                    <span className="mt-0.5 block text-sm text-text-muted">
                      {formatCount(p.count)} of {n}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableFrame>
      <p className="text-sm leading-relaxed text-text-muted">
        Examples use the placeholder name Jane Doe, not a real person’s address.
      </p>
    </figure>
  );
}

function CompanyFacts({ company }) {
  const facts = [
    ['Domain', company.domain],
    ['Industry', company.industry],
    ['Company size', company.size],
    ['Location', company.location],
  ].filter(([, v]) => v);
  return (
    <dl className="mt-10 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
      {facts.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4 border-t border-border py-3.5 text-[15px] leading-relaxed"
        >
          <dt className="text-text-muted">{label}</dt>
          <dd className="break-words font-medium text-text">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function CompanyBody({ company }) {
  const n = formatCount(company.sampleSize);
  return (
    <>
      <h2 className={ARTICLE_H2}>Which email patterns does {company.name} use?</h2>
      <PatternTable company={company} />
      <CompanyFacts company={company} />

      <h2 className={cn(ARTICLE_H2, 'mt-14 sm:mt-16')}>How is this measured?</h2>
      <p className={cn(BODY, MEASURE, 'mt-4')}>
        We compare each {company.name} work address in DataPit with the name of the person it
        belongs to. Each address is sorted into one pattern, like first.last or flast. Addresses
        that fit no standard pattern count as other formats.
      </p>
      <p className={cn(BODY, MEASURE, 'mt-5')}>
        This page counts {n} addresses at @{company.domain}. We only count addresses on the
        company’s own domain, and leave out people who asked to be removed. We publish a company’s
        format once DataPit has at least {MIN_CONTACTS} of its addresses. The counts were last
        updated <time dateTime={company.updated}>{formatDay(company.updated)}</time>.
      </p>

      <Callout title="Before you send" className="mt-10">
        <p>
          A pattern tells you the likely address, not a confirmed one.{' '}
          <Link to="/tools/email-verifier" className={TEXT_LINK}>
            Check it with the free email verifier
          </Link>{' '}
          to confirm the domain takes email and to catch role and disposable addresses.
        </p>
      </Callout>

      <CtaPanel
        title={`Find ${company.name} contacts in DataPit`}
        text={`Search people at ${company.name} by role and reveal their work email. The Free plan includes ${formatCount(FREE_PLAN_MONTHLY_CREDITS)} credits a month.`}
        primary={{ to: '/login?mode=register', label: 'Start free' }}
        secondary={{ to: '/email-format', label: 'All company email formats' }}
        className="mt-14 sm:mt-16"
      />
    </>
  );
}

function NotFoundBody({ domain }) {
  return (
    <>
      <h2 className={cn(ARTICLE_H2, 'break-words')}>No email format for {domain} yet</h2>
      <p className={cn(BODY, MEASURE, 'mt-4 break-words')}>
        We publish a company’s email format once DataPit has at least {MIN_CONTACTS} of its work
        addresses. {domain} doesn’t have enough yet, or the domain in the URL is misspelled.
      </p>
      <ul className={cn(BODY, 'mt-5 flex list-disc flex-col gap-3 pl-5 marker:text-primary')}>
        <li className="pl-1.5">
          <Link to="/email-format" className={TEXT_LINK}>
            Browse all company email formats
          </Link>
        </li>
        <li className="pl-1.5">
          <Link to="/tools/email-verifier" className={TEXT_LINK}>
            Check an address with the free email verifier
          </Link>
        </li>
      </ul>
    </>
  );
}

export function EmailFormatPage() {
  const { pathname } = useLocation();
  const domain = domainFromPath(pathname);
  const pageData = usePageData(pathname);
  // currentData, not data: navigating between companies must never show the
  // previous company's numbers while the next one loads.
  const { currentData, error, isError, refetch } = useGetEmailFormatQuery(domain, {
    skip: Boolean(pageData) || !domain,
  });
  const company = pageData ?? currentData ?? null;
  const notFound = !company && isError && error?.status === 404;
  const failed = !company && isError && !notFound;
  const state = company ? 'ready' : notFound ? 'missing' : failed ? 'error' : 'loading';

  const title = notFound ? `${domain} not found` : `${company?.name ?? domain} email format`;
  let sub;
  if (company) sub = answerSentence(company);
  else if (notFound) sub = `We don’t have an email format for ${domain} yet.`;
  else if (failed) sub = 'This page didn’t load.';
  else sub = `Loading the email format for ${domain}.`;

  return (
    <>
      <ArticleHero
        trail={[
          { name: 'Home', to: '/' },
          { name: 'Email formats', to: '/email-format' },
          { name: `${company?.name ?? domain} email format` },
        ]}
        eyebrow="Email format"
        title={title}
        sub={sub}
        updated={company?.updated}
      />
      <Section width="content" spacing="sm" aria-busy={state === 'loading'}>
        <article>
          {state === 'ready' && <CompanyBody company={company} />}
          {state === 'missing' && <NotFoundBody domain={domain} />}
          {state === 'error' && (
            <div role="alert" className="flex flex-col items-start gap-5">
              <p className={cn(BODY, MEASURE, 'break-words')}>
                We couldn’t load the email format for {domain}. Check your internet connection and
                try again.
              </p>
              <Button size="xl" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          )}
          {state === 'loading' && (
            <p role="status" className={BODY}>
              Loading the email format for {domain}…
            </p>
          )}
        </article>
      </Section>
    </>
  );
}
