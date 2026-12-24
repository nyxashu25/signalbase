import { useRef, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Coins,
  Pause,
  Play,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { CREDIT_COSTS, LIVE, formatCount } from '../../data/facts.js';
import { FREE_PLAN_MONTHLY_CREDITS } from '../../data/plans.js';
import { Logo } from '../Logo.jsx';
import { LetterAvatar } from '../ui/LetterAvatar.jsx';
import { cn } from '../ui/cn.js';
import { ProductFrame } from './ProductFrame.jsx';
import { useStepLoop } from './onScreen.js';
import {
  FiltersLabel,
  PREVIEW_BODY,
  SAMPLE_LIST,
  TILE,
  PeopleTable,
  PreviewButton,
  PreviewCard,
  PreviewHeader,
  PreviewPill,
  PreviewSearch,
  PreviewSidebar,
  PreviewToast,
  PreviewTopBar,
  tdClass,
  thClass,
  trClass,
} from './previewParts.jsx';
import { LedgerSummary, LedgerTable } from './AnimatedCreditLedgerMockup.jsx';
import { StepTimeline } from './AnimatedSequenceMockup.jsx';

// A looping, scripted product tour: open People -> reveal a contact -> save it
// to a list -> browse Companies and filter by industry -> that same list
// enrolls into a sequence -> look at the credit ledger -> the DataPit logo ->
// loop. The list name is the same string on the People and Sequences screens
// on purpose, so the tour reads as one workflow.
//
// The Sequences screen shows only once sequence sending is live in
// production (data/facts.js LIVE), so the tour never shows an email
// sequence running while sends are only simulated.
//
// A `to-…` step holds the screen before it; `next` is the sidebar entry
// about to open.
const SEQUENCE_PHASES = LIVE.sequenceSending
  ? [
      { name: 'to-sequences', ms: 400, screen: 'companies', next: 'sequences' },
      { name: 'sequences', ms: 1900, screen: 'sequences' },
    ]
  : [];

const PHASES = [
  { name: 'people', ms: 1300, screen: 'people' },
  { name: 'move-to-reveal', ms: 900, screen: 'people' },
  { name: 'click-reveal', ms: 500, screen: 'people' },
  { name: 'revealed', ms: 1300, screen: 'people' },
  { name: 'move-to-list', ms: 700, screen: 'people' },
  { name: 'click-list', ms: 450, screen: 'people' },
  { name: 'added-to-list', ms: 1600, screen: 'people' },
  { name: 'to-companies', ms: 400, screen: 'people', next: 'companies' },
  { name: 'companies', ms: 1300, screen: 'companies' },
  { name: 'move-to-facet', ms: 800, screen: 'companies' },
  { name: 'click-facet', ms: 450, screen: 'companies' },
  { name: 'filtered', ms: 1700, screen: 'companies' },
  ...SEQUENCE_PHASES,
  {
    name: 'to-credits',
    ms: 400,
    screen: LIVE.sequenceSending ? 'sequences' : 'companies',
    next: 'billing',
  },
  { name: 'credits', ms: 1900, screen: 'billing' },
  { name: 'fade-out', ms: 600, screen: 'billing' },
  { name: 'logo', ms: 2800, screen: 'logo' },
  { name: 'fade-back', ms: 500, screen: 'logo' },
];

const DURATIONS = PHASES.map((p) => p.ms);
const indexOfPhase = (name) => PHASES.findIndex((p) => p.name === name);
const REDUCED_PHASE = indexOfPhase('revealed'); // land here and stay

const PATHS = {
  people: '/app/people',
  companies: '/app/companies',
  sequences: '/app/sequences',
  billing: '/app/billing',
  logo: '',
};

const LABEL = `A walkthrough of the DataPit app with sample data: revealing a contact's work email, saving the contact to a list, filtering companies by industry${
  LIVE.sequenceSending ? ', running a sequence' : ''
} and checking the credit history.`;

const BALANCE = FREE_PLAN_MONTHLY_CREDITS;
const BALANCE_AFTER = BALANCE - CREDIT_COSTS.REVEAL;

const PEOPLE = [
  {
    name: 'Avery Bennett',
    title: 'Head of Marketing',
    company: 'Drift Labs',
    email: 'avery.bennett@example.com',
  },
  {
    name: 'Avery Kowalski',
    title: 'VP of Sales',
    company: 'Yarrow Labs',
    email: 'avery.kowalski@example.com',
  },
  {
    name: 'Casey Novak',
    title: 'Head of Marketing',
    company: 'Teasel Labs',
    email: 'casey.novak@example.com',
  },
  {
    name: 'Casey Moreno',
    title: 'SDR Manager',
    company: 'Medlar Labs',
    email: 'casey.moreno@example.com',
  },
];
const REVEALED_PERSON = PEOPLE[1].name;

const COMPANIES = [
  { name: 'Drift Labs', industry: 'SaaS', employees: '51–200' },
  { name: 'Yarrow Labs', industry: 'SaaS', employees: '201–500' },
  { name: 'Teasel Labs', industry: 'Fintech', employees: '11–50' },
  { name: 'Medlar Labs', industry: 'SaaS', employees: '51–200' },
];

const LEDGER = [
  { type: 'Reveal', delta: -CREDIT_COSTS.REVEAL, contact: REVEALED_PERSON, date: '1 Jun, 9:12 AM' },
  { type: 'Monthly grant', delta: BALANCE, date: '1 Jun, 12:00 AM' },
];

export function HeroDemo({ className = '' }) {
  const rootRef = useRef(null);
  // Plays only while on screen (useStepLoop), resuming where it paused.
  const [paused, setPaused] = useState(false);
  const phaseIndex = useStepLoop(rootRef, DURATIONS, REDUCED_PHASE, paused);
  const { name: phase, screen, next } = PHASES[phaseIndex];

  // From the reveal until the tour starts over.
  const revealed = phaseIndex >= indexOfPhase('revealed');

  return (
    <div ref={rootRef} className={className}>
      <ProductFrame
        path={PATHS[screen]}
        label={LABEL}
        decorative
        bodyClassName={PREVIEW_BODY}
        action={<PauseButton paused={paused} onToggle={() => setPaused((v) => !v)} />}
      >
        {/* Every screen shares one grid cell, so the frame is always as tall
            as the tallest of them and nothing below it moves. */}
        <div className="grid">
          <Layer active={screen !== 'logo'} className="flex">
            <PreviewSidebar active={screen} next={next} />
            <div className="flex min-w-0 flex-1 flex-col">
              <PreviewTopBar
                credits={revealed ? BALANCE_AFTER : BALANCE}
                changed={phase === 'revealed'}
              />
              <div className="relative grid flex-1 p-3 [@container_(min-width:560px)]:p-4">
                <Layer active={screen === 'people'}>
                  <PeopleScreen phase={phase} revealed={revealed} />
                </Layer>
                <Layer active={screen === 'companies'}>
                  <CompaniesScreen phase={phase} />
                </Layer>
                {LIVE.sequenceSending && (
                  <Layer active={screen === 'sequences'}>
                    <PreviewHeader title={SAMPLE_LIST} />
                    <p className="mt-0.5 text-[13px] text-text-muted">41 enrolled · Active</p>
                    <PreviewCard className="mt-4 p-4">
                      <StepTimeline />
                    </PreviewCard>
                  </Layer>
                )}
                <Layer active={screen === 'billing'}>
                  <PreviewHeader title="Billing">
                    <PreviewButton tone="primary" icon={Coins}>
                      Add credits
                    </PreviewButton>
                  </PreviewHeader>
                  <LedgerSummary balance={BALANCE_AFTER} used={CREDIT_COSTS.REVEAL} />
                  <LedgerTable rows={LEDGER} />
                </Layer>
                {phase === 'added-to-list' && (
                  <PreviewToast>Added to &ldquo;{SAMPLE_LIST}&rdquo;</PreviewToast>
                )}
              </div>
            </div>
          </Layer>

          <Layer
            active={screen === 'logo'}
            className="flex flex-col items-center justify-center gap-4 p-4"
          >
            <Logo className="h-9 w-auto" />
            <p className="font-heading text-lg font-semibold text-text">Start For Free</p>
          </Layer>
        </div>
      </ProductFrame>
    </div>
  );
}

// Under reduced motion the tour never plays, so there is nothing to pause.
function PauseButton({ paused, onToggle }) {
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={paused ? 'Play the walkthrough' : 'Pause the walkthrough'}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-hover hover:text-text motion-reduce:hidden"
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

// One screen of the stack: the outgoing one goes at once, the incoming one
// fades in, so two screens never show through each other.
function Layer({ active, className, children }) {
  return (
    <div
      className={cn(
        'col-start-1 row-start-1 min-w-0 transition-opacity duration-200',
        !active && 'invisible opacity-0',
        className,
      )}
    >
      {children}
    </div>
  );
}

function PeopleScreen({ phase, revealed }) {
  const focus = phase !== 'people' && phase !== 'added-to-list' && phase !== 'to-companies';
  const state = revealed ? 'revealed' : phase === 'click-reveal' ? 'revealing' : 'masked';
  const added = phaseIsAfter(phase, 'click-list');
  return (
    <>
      <PreviewHeader title="Find people" subtitle="122 people">
        <SortControl />
      </PreviewHeader>
      <Toolbar placeholder="Search by name or title…" />
      <PeopleTable
        data-testid="hero-people-table"
        rows={PEOPLE.map((person) =>
          person.name === REVEALED_PERSON
            ? { ...person, state, focus, list: added ? 'added' : 'idle' }
            : person,
        )}
      />
    </>
  );
}

const phaseIsAfter = (phase, other) => indexOfPhase(phase) > indexOfPhase(other);

function CompaniesScreen({ phase }) {
  const filtered = phaseIsAfter(phase, 'click-facet');
  const pressed = phase === 'move-to-facet' || phase === 'click-facet';
  return (
    <>
      <PreviewHeader title="Find companies" subtitle={filtered ? '3 companies' : '40 companies'}>
        <SortControl />
      </PreviewHeader>
      <Toolbar placeholder="Search by company name…" filters={filtered ? 1 : 0}>
        <span
          className={cn(
            'flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-[13px] font-semibold transition-colors duration-150',
            filtered
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-control-border/70 bg-surface-elevated text-text',
            pressed && 'bg-surface-hover',
          )}
        >
          {filtered ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          <span>Industry: SaaS</span>
        </span>
      </Toolbar>
      <PreviewCard>
        <table data-testid="hero-companies-table" className="w-full text-left">
          <thead>
            <tr>
              <th className={thClass}>Name</th>
              <th className={thClass}>Industry</th>
              <th className={thClass}>Employees</th>
              <th className={cn(thClass, 'hidden [@container_(min-width:560px)]:table-cell')} />
            </tr>
          </thead>
          <tbody>
            {COMPANIES.map((company) => (
              <CompanyRow
                key={company.name}
                {...company}
                dim={filtered && company.industry !== 'SaaS'}
              />
            ))}
          </tbody>
        </table>
      </PreviewCard>
    </>
  );
}

function CompanyRow({ name, industry, employees, dim }) {
  return (
    <tr
      className={cn(trClass, 'transition-opacity duration-200')}
      style={{ opacity: dim ? 0.3 : 1 }}
    >
      <td className={tdClass}>
        <span className="flex h-9 items-center gap-2.5 font-semibold text-text">
          <span className={TILE}>
            <LetterAvatar name={name} size="md" square />
          </span>
          <span className="whitespace-nowrap">{name}</span>
        </span>
      </td>
      <td className={tdClass}>
        <PreviewPill>{industry}</PreviewPill>
      </td>
      <td className={cn(tdClass, 'whitespace-nowrap tabular-nums text-text-muted')}>{employees}</td>
      <td className={cn(tdClass, 'hidden text-right [@container_(min-width:560px)]:table-cell')}>
        <PreviewButton icon={Plus}>Save</PreviewButton>
      </td>
    </tr>
  );
}

function SortControl() {
  return (
    <PreviewButton icon={ArrowUpDown} className="hidden [@container_(min-width:560px)]:inline-flex">
      Relevance
      <ChevronDown className="h-3.5 w-3.5 text-text-muted" />
    </PreviewButton>
  );
}

function Toolbar({ placeholder, filters = 0, children }) {
  return (
    <div className="my-3 flex items-center gap-2">
      <PreviewButton icon={SlidersHorizontal} size="md">
        <FiltersLabel />
        {filters > 0 && (
          <span className="rounded-full bg-primary px-1.5 tabular-nums leading-5 text-on-primary">
            {formatCount(filters)}
          </span>
        )}
      </PreviewButton>
      {children}
      {/* A narrow frame has room for the filter chip or the search box. */}
      <PreviewSearch
        placeholder={placeholder}
        className={cn('flex-1', children && 'hidden [@container_(min-width:440px)]:flex')}
      />
    </div>
  );
}
