import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, MoveHorizontal } from 'lucide-react';
import { AnimatedCreditLedgerMockup } from '../../components/marketing/AnimatedCreditLedgerMockup.jsx';
import { CtaBand } from '../../components/marketing/CtaBand.jsx';
import { FaqSection } from '../../components/marketing/FaqSection.jsx';
import { FeatureRow } from '../../components/marketing/FeatureRow.jsx';
import { FilmBand } from '../../components/marketing/FilmBand.jsx';
import { PageHero } from '../../components/marketing/PageHero.jsx';
import { Section, SectionHeading } from '../../components/marketing/Section.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { cn } from '../../components/ui/cn.js';
import {
  PLANS,
  BILLING_INTERVALS,
  FREE_PLAN_MONTHLY_CREDITS,
  FREE_SEAT_MONTHLY_CREDITS,
  PRICING_UPDATED_AT,
  WELCOME_GIFT_CREDITS,
  planTotalForInterval,
  teamCost,
} from '../../data/plans.js';
import { APOLLO, COMPETITOR_PRICES_CHECKED, ZOOMINFO } from '../../data/competitors.js';
import { PRICING_FAQS } from '../../data/faqs.js';
import {
  CREDIT_COSTS,
  MAX_SELF_SERVE_BLOCKS,
  formatCount,
  pricingSummary,
} from '../../data/facts.js';
import { filmById } from '../../data/films.js';
import { TEXT_LINK } from '../../components/marketing/textLink.js';

const CADENCE_LABEL = { MONTH: 'month', QUARTER: 'quarter', YEAR: 'year' };

// Whole monthly prices stay clean ($29); quarterly/annual discounts can
// land on a fractional dollar (29 * 3 * 0.9 = $78.30) — mirrors the same
// helper in pages/Billing.jsx so the two pages never format a price
// differently for the same plan/interval.
function formatUsd(amount) {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

// "August 27, 2026" — fixed to UTC so the server render and the browser agree.
function formatDay(isoDay) {
  return new Date(`${isoDay}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

const discountPercent = (key) =>
  Math.round(BILLING_INTERVALS.find((i) => i.key === key).discount * 100);

/**
 * Monthly / Quarterly / Annually. The chosen segment is filled and carries a
 * check mark; aria-pressed says which one it is, and the status line reads
 * out the change to anyone who can't see the prices update.
 */
function IntervalSwitch({ value, onChange }) {
  return (
    <>
      <div
        role="group"
        aria-label="Billing interval"
        className="grid w-full grid-cols-3 gap-1 rounded-lg border border-control-border bg-surface-elevated p-1 md:w-auto"
      >
        {BILLING_INTERVALS.map((interval) => {
          const selected = interval.key === value;
          return (
            <button
              key={interval.key}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(interval.key)}
              className={cn(
                'flex min-h-[48px] items-center justify-center gap-1.5 rounded-md px-2 text-sm font-semibold transition-colors duration-150 sm:min-h-[44px] sm:px-4 md:min-w-[164px]',
                selected ? 'bg-primary text-on-primary' : 'text-text hover:bg-surface-hover',
              )}
            >
              {selected && (
                <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              )}
              <span className="flex flex-col items-center leading-tight sm:flex-row sm:gap-1.5">
                {interval.label}
                {interval.discount > 0 && (
                  <span className="text-[13px] font-medium">
                    −{Math.round(interval.discount * 100)}%
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        Prices shown per {CADENCE_LABEL[value]}.
      </p>
    </>
  );
}

/**
 * One plan. The card is a subgrid of the row it sits in, so names, prices,
 * buttons and feature lists line up across the plans whatever each one says.
 */
function PlanCard({ plan, interval }) {
  const price = plan.key === 'FREE' ? 0 : planTotalForInterval(plan.key, interval);
  const { block } = plan;
  return (
    <li
      className={cn(
        'relative row-span-5 grid grid-rows-subgrid rounded-lg border bg-surface-elevated p-5',
        plan.popular ? 'border-primary ring-1 ring-primary' : 'border-border',
      )}
    >
      <div>
        <h3 className="text-card text-text">{plan.name}</h3>
        {plan.popular && (
          <p className="absolute -top-3.5 left-5 rounded-full bg-primary px-3 py-1 text-[13px] font-semibold leading-5 text-on-primary">
            Recommended
          </p>
        )}
        <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{plan.tagline}</p>
      </div>

      <p className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="font-heading text-[2.125rem] font-semibold leading-none tracking-tight text-text">
          {formatUsd(price)}
        </span>
        <span className="text-sm text-text-muted">
          {block ? `/block/${CADENCE_LABEL[interval]}` : 'forever'}
        </span>
      </p>

      <div className="flex flex-col gap-1 border-t border-border pt-4 text-sm font-medium text-text">
        <p>{block ? `${block.paidSeats} paid + ${block.freeSeats} free seats` : '1 seat'}</p>
        <p>{plan.credits}</p>
      </div>

      <Button
        to={plan.key === 'ORGANIZATION' ? '/contact' : '/login?mode=register'}
        variant={plan.popular ? 'hero' : 'secondary'}
        size="xl"
        className="w-full self-start"
      >
        {plan.key === 'ORGANIZATION' ? 'Talk to sales' : 'Start free'}
      </Button>

      <ul className="flex flex-col gap-2.5 text-sm leading-relaxed text-text-muted">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <Check
              className="mt-1 h-4 w-4 shrink-0 text-primary"
              strokeWidth={2.5}
              aria-hidden="true"
            />
            <span className="min-w-0">{feature}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}

const headClass =
  'px-4 py-3 md:px-3 lg:px-4 align-bottom text-[13px] font-semibold leading-snug text-text-muted';
const cellClass = 'whitespace-nowrap px-4 py-3.5 md:px-3 lg:px-4';
// The first column stays put while the rest scrolls under it on phones, so a
// number never loses the plan or team size it belongs to.
const stickyClass = 'sticky left-0 z-[1] border-r border-border md:border-r-0';

/**
 * A comparison table that scrolls inside its own frame. Below `md` the
 * columns don't fit, so a line above the table says that it scrolls.
 */
function ComparisonTable({ labelledBy, columns, children }) {
  return (
    <div className="mt-6">
      <p className="mb-2 flex items-center gap-2 text-sm text-text-muted md:hidden">
        <MoveHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
        Scroll sideways to see every column
      </p>
      <div
        role="region"
        aria-labelledby={labelledBy}
        tabIndex={0}
        className="overflow-x-auto rounded-lg border border-border bg-surface-elevated"
      >
        <table className="w-full min-w-[920px] border-separate border-spacing-0 text-left text-[15px] tabular-nums text-text md:min-w-[700px] [&_tbody_tr:not(:last-child)>*]:border-b [&_tbody_tr>*]:border-border">
          <thead>
            <tr className="[&>th]:border-b [&>th]:border-border">
              {columns.map((column, i) => (
                <th
                  key={column}
                  scope="col"
                  className={cn(headClass, 'bg-surface-tint', i === 0 && stickyClass)}
                >
                  {/* Keep each slash with the word after it when a header wraps. */}
                  {column.replaceAll('/ ', '/\u00a0')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

function RowHeader({ children }) {
  return (
    <th scope="row" className={cn(cellClass, stickyClass, 'bg-surface-elevated font-semibold')}>
      {children}
    </th>
  );
}

/**
 * Every plan's numbers side by side, monthly — the table readers (and answer
 * engines) scan when comparing plans, independent of the interval switch.
 */
function PlanComparison() {
  return (
    <div>
      <SectionHeading
        id="plans-at-a-glance"
        title="Plans at a glance"
        sub={`Monthly prices per seat block. Quarterly billing saves ${discountPercent('QUARTER')}% and annual billing saves ${discountPercent('YEAR')}%.`}
      />
      <ComparisonTable
        labelledBy="plans-at-a-glance"
        columns={[
          'Plan',
          'Price / month',
          'Seats per block',
          'Credits / paid seat / month',
          'Credits / free seat / month',
          'Owner bonus / month',
          'Price per paid seat',
        ]}
      >
        {PLANS.map((plan) => {
          const b = plan.block;
          return (
            <tr key={plan.key}>
              <RowHeader>{plan.name}</RowHeader>
              <td className={cellClass}>{b ? `$${plan.price} per block` : '$0'}</td>
              <td className={cellClass}>
                {b ? `${b.paidSeats} paid + ${b.freeSeats} free` : '1 seat'}
              </td>
              <td className={cellClass}>
                {formatCount(b ? b.paidSeatCredits : FREE_PLAN_MONTHLY_CREDITS)}
              </td>
              <td className={cellClass}>{b ? formatCount(FREE_SEAT_MONTHLY_CREDITS) : '—'}</td>
              <td className={cellClass}>{b && b.ownerBonus ? formatCount(b.ownerBonus) : '—'}</td>
              <td className={cellClass}>
                {b ? formatUsd(Math.round((plan.price / b.paidSeats) * 100) / 100) : '$0'}
              </td>
            </tr>
          );
        })}
      </ComparisonTable>
      <p className="mt-4 text-sm text-text-muted">
        Prices last updated{' '}
        <time dateTime={PRICING_UPDATED_AT}>{formatDay(PRICING_UPDATED_AT)}</time>.
      </p>
    </div>
  );
}

const TEAM_SIZES = [5, 10, 25];
const usd = (n) => `$${formatCount(n)}`;

function BlockCost({ cost }) {
  return (
    <td className={cellClass}>
      {usd(cost.monthly)}{' '}
      <span className="text-text-muted">
        ({cost.blocks} {cost.blocks === 1 ? 'block' : 'blocks'})
      </span>
    </td>
  );
}

/**
 * What a whole team pays per month on DataPit's seat blocks next to
 * per-seat pricing — list prices only, from src/data/competitors.js.
 */
function TeamCosts() {
  return (
    <div className="mt-14 sm:mt-20">
      <SectionHeading
        id="team-costs"
        title="What does a team pay each month?"
        sub="DataPit charges per seat block, not per seat, so the cost grows in steps as your team does."
      />
      <ComparisonTable
        labelledBy="team-costs"
        columns={[
          'Team size',
          'DataPit Basic',
          'DataPit Professional',
          `${APOLLO.name} Basic, billed monthly`,
          `${APOLLO.name} Basic, billed annually`,
          ZOOMINFO.name,
        ]}
      >
        {TEAM_SIZES.map((people) => (
          <tr key={people}>
            <RowHeader>{people} people</RowHeader>
            <BlockCost cost={teamCost('BASIC', people)} />
            <BlockCost cost={teamCost('PROFESSIONAL', people)} />
            <td className={cellClass}>{usd(APOLLO.basicMonthlyBilling * people)}</td>
            <td className={cellClass}>{usd(APOLLO.basicAnnualBilling * people)} a month</td>
            <td className={cellClass}>Quote only</td>
          </tr>
        ))}
      </ComparisonTable>
      <p className="mt-4 max-w-[90ch] text-pretty text-sm leading-relaxed text-text-muted">
        List prices only; the plans don&rsquo;t include the same data or features. {APOLLO.name}{' '}
        Basic is ${APOLLO.basicMonthlyBilling} per seat per month billed monthly, or $
        {APOLLO.basicAnnualBilling} billed annually, per{' '}
        <a href={APOLLO.pricingUrl} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
          {APOLLO.name}&rsquo;s pricing page
        </a>
        . {ZOOMINFO.name} publishes no prices for its paid plans (
        <a
          href={ZOOMINFO.pricingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={TEXT_LINK}
        >
          pricing page
        </a>
        ). Checked{' '}
        <time dateTime={COMPETITOR_PRICES_CHECKED}>{formatDay(COMPETITOR_PRICES_CHECKED)}</time>.
        Compare in detail:{' '}
        <Link to="/alternatives/apollo" className={TEXT_LINK}>
          Apollo alternative
        </Link>
        ,{' '}
        <Link to="/alternatives/zoominfo" className={TEXT_LINK}>
          ZoomInfo alternative
        </Link>
        .
      </p>
    </div>
  );
}

export function Pricing() {
  const [billingIntervalChoice, setBillingIntervalChoice] = useState('MONTH');

  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title={
          <>
            Simple, <span className="whitespace-nowrap">team-based</span> pricing.
          </>
        }
        aside={<p className="text-lead text-text-muted">{pricingSummary()}</p>}
      />

      <Section id="plans" spacing="sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <h2 className="text-section text-text">The plans</h2>
          <IntervalSwitch value={billingIntervalChoice} onChange={setBillingIntervalChoice} />
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((plan) => (
            <PlanCard key={plan.key} plan={plan} interval={billingIntervalChoice} />
          ))}
        </ul>
        <p className="mt-8 max-w-[90ch] text-pretty text-sm leading-relaxed text-text-muted">
          Prices are per seat block. Buy up to {MAX_SELF_SERVE_BLOCKS} blocks at checkout; larger
          teams can talk to sales. Free seats never cost anything and still earn{' '}
          {formatCount(FREE_SEAT_MONTHLY_CREDITS)} credits a month. Every newly covered teammate
          gets a one-time {formatCount(WELCOME_GIFT_CREDITS)}-credit welcome gift. Quarterly billing
          saves {discountPercent('QUARTER')}% and annual billing saves {discountPercent('YEAR')}%.
        </p>
      </Section>

      <FilmBand
        film={filmById('pricing')}
        tone="lavender"
        title="How seats and credits add up"
        sub="A team of six, someone working alone, and two ways to pay less."
      />

      <Section tone="mist">
        <PlanComparison />
        <TeamCosts />
      </Section>

      <Section>
        <FeatureRow
          eyebrow="How billing actually works"
          title="Your plan pays for seats. Credits pay for the data you use."
          desc={
            <>
              Your seat blocks set the monthly price, and each seat earns its own credits. A reveal
              costs {CREDIT_COSTS.REVEAL} credits in the app or {CREDIT_COSTS.EXTENSION_REVEAL} from
              the Chrome extension. Opening a company&rsquo;s profile costs{' '}
              {CREDIT_COSTS.COMPANY_VIEW} the first time your workspace views it. A CSV export costs{' '}
              {CREDIT_COSTS.CSV_EXPORT} per file, and enrolling a contact in a sequence costs{' '}
              {CREDIT_COSTS.SEQUENCE_ENROLLMENT}. Searching is free. Every grant and charge is a row
              in a credit ledger you can see.
            </>
          }
          visual={<AnimatedCreditLedgerMockup />}
        />
      </Section>

      <FaqSection eyebrow="Questions" items={PRICING_FAQS} />

      <CtaBand title="Start free. Upgrade when you need a team." />
    </>
  );
}
