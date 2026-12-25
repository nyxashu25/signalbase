import { ArrowDown } from 'lucide-react';
import { AnimatedCreditLedgerMockup } from '../../components/marketing/AnimatedCreditLedgerMockup.jsx';
import { AnimatedRevealMockup } from '../../components/marketing/AnimatedRevealMockup.jsx';
import { AnimatedSearchMockup } from '../../components/marketing/AnimatedSearchMockup.jsx';
import { AnimatedSequenceMockup } from '../../components/marketing/AnimatedSequenceMockup.jsx';
import { CtaBand } from '../../components/marketing/CtaBand.jsx';
import { FaqSection } from '../../components/marketing/FaqSection.jsx';
import { FeatureRow } from '../../components/marketing/FeatureRow.jsx';
import { FilmBand } from '../../components/marketing/FilmBand.jsx';
import { PageHero } from '../../components/marketing/PageHero.jsx';
import { Section } from '../../components/marketing/Section.jsx';
import { CREDIT_COSTS, LIVE, formatCount } from '../../data/facts.js';
import { PRODUCT_FAQS } from '../../data/faqs.js';
import { filmById } from '../../data/films.js';
import { FREE_PLAN_MONTHLY_CREDITS } from '../../data/plans.js';

// What a reveal gives back when a contact has no email on file: a
// first.last@domain guess, checked only when a verifier is configured.
const GUESS_SENTENCE = LIVE.emailVerification
  ? 'When no email is on file, DataPit checks a first.last guess, and a guess the verifier rejects costs nothing.'
  : 'When no email is on file, you get a first.last guess, charged like any reveal.';

// The sequences module renders only once sequence sending is live in
// production (data/facts.js LIVE). The headline's count, the list in the hero,
// the sides and the backgrounds all follow the filtered array.
const MODULES = [
  {
    id: 'search',
    eyebrow: 'Search',
    title: 'Narrow the list before you spend a credit',
    desc: 'Filter people by job title, seniority and department, or companies by industry, headcount and location. Facet counts update as you narrow the query. Searching is free, so you know how big your list is before you reveal anyone.',
    points: [
      'Faceted people and company search',
      'Masked results until you reveal',
      'Facet counts update as you filter',
    ],
    visual: <AnimatedSearchMockup />,
  },
  {
    id: 'reveal',
    eyebrow: 'Reveal',
    title: 'Reveal a contact once for the whole team',
    desc: `A reveal shows the work email DataPit holds for a contact, for ${CREDIT_COSTS.REVEAL} credits in the app or ${CREDIT_COSTS.EXTENSION_REVEAL} from the Chrome extension. ${GUESS_SENTENCE} Reveal once and your whole workspace sees it from then on.`,
    points: [
      'Credits are held first, then charged when the reveal completes',
      'No double charge when two teammates reveal at once',
      'Shared across the workspace, not per seat',
    ],
    visual: <AnimatedRevealMockup />,
  },
  LIVE.sequenceSending && {
    id: 'sequences',
    eyebrow: 'Sequences',
    title: 'Outreach that runs itself between touches',
    desc: `Chain email and wait steps into a sequence, then enroll contacts from a saved list for ${formatCount(CREDIT_COSTS.SEQUENCE_ENROLLMENT)} credits each. The engine sends each step when it's due. Pause and resume a contact without losing their place.`,
    points: [
      'Email and wait steps in any order',
      'Enroll straight from a list',
      'Pause and resume each contact',
    ],
    visual: <AnimatedSequenceMockup />,
  },
  {
    id: 'credits',
    eyebrow: 'Credits & billing',
    title: 'A credit ledger you can see, row by row',
    desc: 'Each monthly grant, reveal, company view, export and top-up is a row in your credit history. Admins on paid plans see spend for each teammate and can export it to CSV. Credits are held before a reveal runs, so concurrent reveals can never push a balance below zero.',
    points: [
      'Full transaction history',
      'Held credits come back if a reveal fails',
      'Buy more credits any time',
    ],
    visual: <AnimatedCreditLedgerMockup />,
  },
].filter(Boolean);

const COUNT_WORDS = { 2: 'two', 3: 'three', 4: 'four', 5: 'five' };

const toneAt = (i) => (i % 2 === 0 ? 'white' : 'mist');

export function Product() {
  return (
    <>
      <PageHero
        eyebrow="Product"
        title={`One workspace, ${COUNT_WORDS[MODULES.length] ?? MODULES.length} things that move pipeline.`}
        sub="DataPit puts prospecting in one workspace. Search people and companies, reveal work email addresses for credits, and save prospects to lists you can export. A ledger you can see tracks your credits. No bundled modules you'll never touch."
        aside={
          <nav aria-label="On this page">
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-elevated">
              {MODULES.map((mod) => (
                <li key={mod.id}>
                  <a
                    href={`#${mod.id}`}
                    className="group flex items-center justify-between gap-6 px-5 py-5 transition-colors duration-150 hover:bg-surface-hover focus-visible:-outline-offset-2 sm:px-6"
                  >
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="text-sm font-semibold text-primary">{mod.eyebrow}</span>
                      <span className="font-heading text-card text-text">{mod.title}</span>
                    </span>
                    <ArrowDown
                      className="h-5 w-5 shrink-0 text-text-muted transition-colors duration-150 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        }
      />

      <FilmBand
        film={filmById('product')}
        title="Two reveals, two results"
        sub="Search for free, reveal two work emails and see what each one cost."
      />

      {MODULES.map((mod, i) => (
        <Section key={mod.id} tone={toneAt(i)}>
          <FeatureRow {...mod} flip={i % 2 === 1} />
        </Section>
      ))}

      <FaqSection eyebrow="Questions" items={PRODUCT_FAQS} tone={toneAt(MODULES.length)} />

      <CtaBand title={`Try it with ${formatCount(FREE_PLAN_MONTHLY_CREDITS)} free credits.`} />
    </>
  );
}
