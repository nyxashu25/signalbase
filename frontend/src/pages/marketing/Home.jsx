import { Building2, Check, ListChecks, ShieldCheck } from 'lucide-react';
import { AnimatedCreditLedgerMockup } from '../../components/marketing/AnimatedCreditLedgerMockup.jsx';
import { AnimatedRevealMockup } from '../../components/marketing/AnimatedRevealMockup.jsx';
import { AnimatedSequenceMockup } from '../../components/marketing/AnimatedSequenceMockup.jsx';
import { CtaBand } from '../../components/marketing/CtaBand.jsx';
import { FeatureRow } from '../../components/marketing/FeatureRow.jsx';
import { HeroDemo } from '../../components/marketing/HeroDemo.jsx';
import { PageHero } from '../../components/marketing/PageHero.jsx';
import { Container, Section, SectionHeading } from '../../components/marketing/Section.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { CREDIT_COSTS, DATAPIT_SUMMARY, LIVE, formatCount } from '../../data/facts.js';
import { FREE_PLAN_MONTHLY_CREDITS } from '../../data/plans.js';

// Answer-first: what DataPit is, in the hero's first paragraph, the passage
// search snippets and AI answers lift.
const HOME_SUB = `${DATAPIT_SUMMARY} Start free with ${formatCount(FREE_PLAN_MONTHLY_CREDITS)} credits a month.`;

// Follows HeroDemo's tour, which shows a sequence only once sending is live.
const WALKTHROUGH_CAPTION = LIVE.sequenceSending
  ? 'Watch one pass through the app: reveal a contact, save it to a list, filter companies, start a sequence and check your credits.'
  : 'Watch one pass through the app: reveal a contact, save it to a list, filter companies and check your credits.';

const INCLUDED = [
  'Work email reveals',
  'Credit ledger',
  LIVE.sequenceSending ? 'Multi-step sequences' : 'Chrome extension',
  'Company search',
  'Saved lists',
  'CSV export',
  'Workspace roles',
];

// Every number here is a price or a plan rule from data/, never a usage claim.
const COSTS = [
  { label: 'Credits per reveal in the app', value: CREDIT_COSTS.REVEAL },
  { label: 'Free credits every month', value: formatCount(FREE_PLAN_MONTHLY_CREDITS) },
  { label: 'To start, no card required', value: '$0' },
];

// What a reveal gives back when a contact has no email on file: a
// first.last@domain guess, checked only when a verifier is configured.
const GUESS_POINT = LIVE.emailVerification
  ? 'No email on file? A guess the verifier rejects costs nothing'
  : 'No email on file? You get a first.last guess, charged like any reveal';

// Features that describe sending email render only once sequence sending is
// live in production (data/facts.js LIVE), so the page never promises
// delivery that is only simulated. Sides and backgrounds alternate by
// position, after the filter.
const FEATURES = [
  {
    eyebrow: 'Search & reveal',
    title: 'Search for free. Reveal the contacts you want.',
    desc: `Search people by job title, seniority, department and company at no cost. Results stay masked until you reveal one for ${CREDIT_COSTS.REVEAL} credits. Once anyone on your team reveals a contact, the whole workspace sees it for free.`,
    points: [
      GUESS_POINT,
      'No double charge when two teammates reveal at once',
      'Workspace-wide reveals, not per seat',
    ],
    visual: <AnimatedRevealMockup />,
  },
  LIVE.sequenceSending && {
    eyebrow: 'Outreach',
    title: 'Sequences that keep working after the first email',
    desc: `Build a sequence of email and wait steps, then enroll contacts from a saved list. Enrollment costs ${formatCount(CREDIT_COSTS.SEQUENCE_ENROLLMENT)} credits per contact, charged up front. Pause or resume a contact without losing their place.`,
    points: [
      'Email and wait steps in any order',
      'Enroll straight from a saved list',
      'Pause or resume each contact',
    ],
    visual: <AnimatedSequenceMockup />,
  },
  {
    eyebrow: 'Credits & billing',
    title: 'See where every credit went',
    desc: 'Your credit history lists each grant, reveal, company view, export and top-up as its own row. Admins on paid plans can see what each teammate spent. Credits are held before a reveal runs, so a burst of reveals can never push your balance below zero.',
    points: [
      'Full transaction history, not just a balance',
      'Top up credits any time from the Billing page',
      'Held credits come back if a reveal fails',
    ],
    visual: <AnimatedCreditLedgerMockup />,
  },
].filter(Boolean);

const MORE_FEATURES = [
  {
    title: 'Company search',
    desc: `Filter companies by industry, headcount and location, with facet counts that update as you filter. Opening a company's full profile costs ${CREDIT_COSTS.COMPANY_VIEW} credits the first time your workspace views it.`,
    icon: Building2,
  },
  {
    title: 'Lists',
    desc: `Save contacts and companies into named lists. Export a list to CSV for ${CREDIT_COSTS.CSV_EXPORT} credits a file; contacts you haven't revealed stay masked.`,
    icon: ListChecks,
  },
  {
    title: 'Role-based access',
    desc: 'Invite your team on a paid plan and give each person an Owner, Admin or Member role. Every query is scoped to your own workspace.',
    icon: ShieldCheck,
  },
];

const STEPS = [
  {
    title: 'Find the right people',
    desc: 'Search by role, seniority and company until you have a list worth pursuing. Searching costs nothing.',
  },
  {
    title: 'Reveal what you need',
    desc: `Pay ${CREDIT_COSTS.REVEAL} credits to reveal each contact you want to reach. Your whole team can see it after that.`,
  },
  {
    title: 'Build your list',
    desc: LIVE.sequenceSending
      ? 'Save contacts to named lists, export them to CSV or enroll them in a sequence.'
      : `Save contacts to named lists and export them to CSV for ${CREDIT_COSTS.CSV_EXPORT} credits a file.`,
  },
];

export function Home() {
  return (
    <>
      <PageHero
        size="home"
        eyebrow="B2B contact data"
        title={
          <>
            <span className="block text-wrap lg:text-page">Find work emails.</span>{' '}
            <span className="block text-wrap lg:text-page">Build prospect lists.</span>
          </>
        }
        sub={HOME_SUB}
        aside={
          <figure>
            <HeroDemo />
            <figcaption className="mt-4 text-pretty text-sm leading-relaxed text-text-muted">
              {WALKTHROUGH_CAPTION}
            </figcaption>
          </figure>
        }
      >
        <Button to="/login?mode=register" variant="hero" size="xl">
          Start free
        </Button>
        <Button to="/pricing" size="xl">
          See pricing
        </Button>
      </PageHero>

      <div className="border-b border-border bg-bg">
        <Container>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-3 py-6 text-sm font-medium text-text sm:text-[15px] md:grid-cols-4 xl:flex xl:justify-between">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check
                  className="h-4 w-4 shrink-0 text-primary"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </Container>
      </div>

      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
          <SectionHeading
            eyebrow="Why DataPit"
            title={
              <>
                Searching and filtering cost nothing.{' '}
                <span className="mt-4 block max-w-xl text-wrap font-sans text-lead font-normal tracking-normal text-text-muted">
                  You spend credits when you reveal a contact, open a company or export a list.
                </span>
              </>
            }
          />
          <dl className="divide-y divide-border border-y border-border">
            {COSTS.map((cost) => (
              <div key={cost.label} className="flex items-baseline justify-between gap-6 py-5">
                <dt className="text-base text-text-muted">{cost.label}</dt>
                <dd className="shrink-0 font-heading text-section tabular-nums text-text">
                  {cost.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      {FEATURES.map((feature, i) => (
        <Section key={feature.title} tone={i % 2 === 0 ? 'mist' : 'white'}>
          <FeatureRow {...feature} flip={i % 2 === 1} />
        </Section>
      ))}

      <Section tone="lavender">
        <SectionHeading title="The rest of the prospecting workspace" />
        <div className="mt-10 divide-y divide-border border-y border-border">
          {MORE_FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="grid items-start gap-2 py-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16 lg:py-8"
            >
              <h3 className="flex items-center gap-3 text-card text-text">
                <feature.icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                {feature.title}
              </h3>
              <p className="max-w-[68ch] text-pretty text-base leading-relaxed text-text-muted">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* No bottom padding of its own: CtaBand below is on the same white. */}
      <Section spacing="none" className="pt-14 sm:pt-20 lg:pt-24">
        <SectionHeading title="How it works" />
        <ol className="mt-10 grid gap-8 md:grid-cols-3 lg:gap-12">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-3 border-t border-border pt-5">
              <span aria-hidden="true" className="font-heading text-section text-primary">
                {i + 1}
              </span>
              <h3 className="text-card text-text">{step.title}</h3>
              <p className="text-pretty text-base leading-relaxed text-text-muted">{step.desc}</p>
            </li>
          ))}
        </ol>
      </Section>

      <CtaBand title="Start finding work emails." />
    </>
  );
}
