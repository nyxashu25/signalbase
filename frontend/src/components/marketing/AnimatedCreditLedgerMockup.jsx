import { Coins } from 'lucide-react';
import { CREDIT_COSTS, formatCount } from '../../data/facts.js';
import { FREE_PLAN_MONTHLY_CREDITS } from '../../data/plans.js';
import { cn } from '../ui/cn.js';
import { ProductFrame } from './ProductFrame.jsx';
import {
  PREVIEW_BODY,
  PreviewButton,
  PreviewCard,
  PreviewHeader,
  PreviewPill,
  tdClass,
  thClass,
  trClass,
} from './previewParts.jsx';

const ENTRIES = [
  { type: 'Reveal', delta: -CREDIT_COSTS.REVEAL, contact: 'Jordan Price', date: '3 Jun, 2:40 PM' },
  { type: 'Company view', delta: -CREDIT_COSTS.COMPANY_VIEW, date: '3 Jun, 2:36 PM' },
  {
    type: 'Reveal',
    delta: -CREDIT_COSTS.REVEAL,
    contact: 'Avery Bennett',
    date: '2 Jun, 10:15 AM',
  },
  { type: 'Monthly grant', delta: FREE_PLAN_MONTHLY_CREDITS, date: '1 Jun, 12:00 AM' },
];
const BALANCE = ENTRIES.reduce((sum, entry) => sum + entry.delta, 0);
const USED = FREE_PLAN_MONTHLY_CREDITS - BALANCE;

/** The Billing screen: the balance, and the ledger rows that add up to it. */
export function AnimatedCreditLedgerMockup({ className = '' }) {
  return (
    <ProductFrame
      path="/app/billing"
      label={`The Billing screen with sample data: a balance of ${formatCount(BALANCE)} credits and a transaction history with a monthly grant, two reveals and a company view, each on its own row.`}
      decorative
      className={className}
      bodyClassName={PREVIEW_BODY}
    >
      <div className="p-3 [@container_(min-width:560px)]:p-4">
        <PreviewHeader title="Billing">
          <PreviewButton tone="primary" icon={Coins}>
            Add credits
          </PreviewButton>
        </PreviewHeader>
        <LedgerSummary balance={BALANCE} used={USED} />
        <LedgerTable rows={ENTRIES} />
      </div>
    </ProductFrame>
  );
}

/** Billing's plan card: what the workspace is on, has left and has used. */
export function LedgerSummary({ balance, used }) {
  const usedPct = Math.round((used / (balance + used)) * 100);
  return (
    <PreviewCard className="mt-3 p-3 [@container_(min-width:560px)]:p-4">
      <div className="grid grid-cols-2 gap-3 [@container_(min-width:560px)]:grid-cols-3">
        <Metric label="Your balance" value={`${formatCount(balance)} credits`} />
        <Metric label="Used this cycle" value={formatCount(used)} />
        <Metric
          label="Current plan"
          value="Free"
          className="hidden [@container_(min-width:560px)]:block"
        />
      </div>
      <div className="mt-3 flex items-center justify-between text-[13px] text-text-muted">
        <span>Your credit usage</span>
        <span className="tabular-nums">{usedPct}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
        <div className="h-full min-w-1 rounded-full bg-primary" style={{ width: `${usedPct}%` }} />
      </div>
    </PreviewCard>
  );
}

function Metric({ label, value, className }) {
  return (
    <div className={className}>
      <p className="text-[13px] text-text-muted">{label}</p>
      <p className="mt-0.5 whitespace-nowrap text-xl font-bold tabular-nums text-text">{value}</p>
    </div>
  );
}

/** Billing's transaction history, newest first. */
export function LedgerTable({ rows }) {
  return (
    <>
      <p className="mb-2 mt-4 text-sm font-semibold text-text">Transaction history</p>
      <PreviewCard>
        <table className="w-full text-left">
          <thead>
            <tr>
              <th className={thClass}>Type</th>
              <th className={thClass}>Credits</th>
              <th className={thClass}>Contact</th>
              <th className={cn(thClass, 'hidden [@container_(min-width:560px)]:table-cell')}>
                Date
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.date} className={trClass}>
                <td className={tdClass}>
                  <PreviewPill tone={row.delta > 0 ? 'accent' : 'neutral'}>{row.type}</PreviewPill>
                </td>
                <td className={cn(tdClass, 'font-medium tabular-nums text-text')}>
                  {row.delta > 0 ? '+' : '−'}
                  {formatCount(Math.abs(row.delta))}
                </td>
                <td className={cn(tdClass, 'text-text-muted')}>{row.contact ?? '—'}</td>
                <td
                  className={cn(
                    tdClass,
                    'hidden whitespace-nowrap tabular-nums text-text-muted [@container_(min-width:560px)]:table-cell',
                  )}
                >
                  {row.date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </PreviewCard>
    </>
  );
}
