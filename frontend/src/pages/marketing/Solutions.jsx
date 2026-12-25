import { ArrowDown } from 'lucide-react';
import { AnimatedCreditLedgerMockup } from '../../components/marketing/AnimatedCreditLedgerMockup.jsx';
import { AnimatedRevealMockup } from '../../components/marketing/AnimatedRevealMockup.jsx';
import { AnimatedSearchMockup } from '../../components/marketing/AnimatedSearchMockup.jsx';
import { CtaBand } from '../../components/marketing/CtaBand.jsx';
import { FilmBand } from '../../components/marketing/FilmBand.jsx';
import { CheckList } from '../../components/marketing/FeatureRow.jsx';
import { PageHero } from '../../components/marketing/PageHero.jsx';
import { Section } from '../../components/marketing/Section.jsx';
import { cn } from '../../components/ui/cn.js';
import { CREDIT_COSTS, LIVE, formatCount } from '../../data/facts.js';
import { filmById } from '../../data/films.js';
import { BILLING_INTERVALS, FREE_PLAN_MONTHLY_CREDITS } from '../../data/plans.js';

const ANNUAL_DISCOUNT = Math.round(BILLING_INTERVALS.find((i) => i.key === 'YEAR').discount * 100);

// Two roles to a band, next to the screen those two use most. `fact` is a
// price or a rule from data/, never usage or results.
const GROUPS = [
  {
    visual: <AnimatedCreditLedgerMockup />,
    roles: [
      {
        id: 'sales-leaders',
        title: 'Sales leaders',
        desc: 'Sales leaders get one workspace and one bill for the whole team. On paid plans, admins see what each teammate spent credits on and can export it to CSV.',
        fact: 'Credit spend by teammate',
      },
      {
        id: 'revenue-operations',
        title: 'Revenue operations',
        desc: 'RevOps gets a credit ledger with a row for each grant and charge, so reconciling is a read, not a project. Owner, Admin and Member roles keep access in check.',
        fact: '3 workspace roles',
      },
    ],
  },
  {
    visual: <AnimatedRevealMockup />,
    roles: [
      {
        id: 'account-executives',
        title: 'Account executives',
        desc: `Account executives can find the right contact without losing an afternoon. Search by title and seniority, then reveal only the people worth a real conversation${
          LIVE.sequenceSending
            ? ' and drop them straight into a sequence'
            : ' and save them to a list'
        }.`,
        fact: `${CREDIT_COSTS.REVEAL} credits per reveal in the app`,
      },
      {
        id: 'sales-development',
        title: 'Sales development',
        desc: LIVE.sequenceSending
          ? `SDRs can build a list, enroll it in a sequence and let wait steps handle the timing between touches. Enrollment costs ${formatCount(CREDIT_COSTS.SEQUENCE_ENROLLMENT)} credits per contact.`
          : 'SDRs can build prospect lists quickly: filter people, reveal the ones you want and save them to a named list. A contact one teammate reveals is free for the rest.',
        fact: '100% of teammates can see a reveal',
      },
    ],
  },
  {
    visual: <AnimatedSearchMockup />,
    roles: [
      {
        id: 'marketers',
        title: 'Marketers',
        desc: `Marketers can see how big a list is before spending a credit. Filter companies by industry, headcount and location, then export the list for ${CREDIT_COSTS.CSV_EXPORT} credits a file.`,
        fact: `${CREDIT_COSTS.CSV_EXPORT} credits per CSV export`,
      },
      {
        id: 'founders',
        title: 'Founders',
        desc: `Founders can start on the free plan with ${formatCount(FREE_PLAN_MONTHLY_CREDITS)} credits a month and reveal their first prospects the same day. Upgrade once you need a team, not before.`,
        fact: `${ANNUAL_DISCOUNT}% off with annual billing`,
      },
    ],
  },
];

export function Solutions() {
  return (
    <>
      <PageHero
        eyebrow="Solutions"
        title="Built for whoever's chasing the number."
        sub="Here is how each role uses the same DataPit workspace to find people and reveal work emails. Same search, same credits, a different reason to open it."
        aside={<RoleIndex />}
      />

      <FilmBand
        film={filmById('solutions')}
        title="What each role comes for"
        sub="A founder, a rep, a marketer, a sales lead and RevOps, all in the same workspace."
      />

      {GROUPS.map(({ visual, roles }, i) => {
        const flip = i % 2 === 1;
        const last = i === GROUPS.length - 1;
        return (
          // The last band leaves its bottom padding to CtaBand, on the same white.
          <Section
            key={roles[0].id}
            tone={flip ? 'mist' : 'white'}
            spacing={last ? 'none' : 'md'}
            className={last && 'pt-14 sm:pt-20 lg:pt-24'}
          >
            <div
              className={cn(
                'grid items-center gap-10 lg:gap-16',
                flip
                  ? 'lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]'
                  : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]',
              )}
            >
              <div className={cn('flex min-w-0 flex-col gap-10 lg:gap-12', flip && 'lg:order-2')}>
                {roles.map((role) => (
                  <div key={role.id} id={role.id} className="flex flex-col gap-3">
                    <h2 className="text-section text-text">{role.title}</h2>
                    <p className="max-w-xl text-pretty text-base leading-relaxed text-text-muted">
                      {role.desc}
                    </p>
                    <CheckList items={[role.fact]} className="mt-1" />
                  </div>
                ))}
              </div>
              <div className="min-w-0">{visual}</div>
            </div>
          </Section>
        );
      })}

      <CtaBand title="Find out what it looks like for your role." />
    </>
  );
}

/** Every role on the page, linked to its section. */
function RoleIndex() {
  return (
    <nav
      aria-labelledby="role-index-title"
      id="roles"
      className="rounded-lg border border-border bg-surface-elevated p-5 sm:p-6"
    >
      <p id="role-index-title" className="text-sm font-semibold text-primary">
        Who it&apos;s for
      </p>
      <ul className="mt-2 grid sm:grid-cols-2 sm:gap-x-8">
        {GROUPS.flatMap((group) => group.roles).map((role) => (
          <li
            key={role.id}
            className="border-b border-border last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
          >
            <a
              href={`#${role.id}`}
              className="group flex min-h-[56px] items-center justify-between gap-4 py-3 font-heading text-base font-semibold text-text transition-colors duration-150 hover:text-primary"
            >
              {role.title}
              <ArrowDown
                className="h-4 w-4 shrink-0 text-text-muted transition-colors duration-150 group-hover:text-primary"
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
