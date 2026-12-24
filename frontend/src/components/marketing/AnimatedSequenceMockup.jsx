import { cn } from '../ui/cn.js';
import { ProductFrame } from './ProductFrame.jsx';
import {
  PREVIEW_BODY,
  SAMPLE_LIST,
  PreviewCard,
  PreviewHeader,
  PreviewPill,
  tdClass,
  thClass,
  trClass,
} from './previewParts.jsx';

const STEPS = [
  { label: 'Intro email', detail: 'Email · day 1' },
  { label: 'Wait 3 days' },
  { label: 'Follow-up', detail: 'Email · day 4' },
];

const ENROLLMENTS = [
  { name: 'Avery Bennett', company: 'Drift Labs', status: 'Active', tone: 'success', step: 3 },
  { name: 'Casey Novak', company: 'Teasel Labs', status: 'Active', tone: 'success', step: 2 },
  { name: 'Jordan Price', company: 'Beacon Labs', status: 'Paused', tone: 'warning', step: 2 },
];

/** A sequence's own screen: its steps, and who is enrolled in it. */
export function AnimatedSequenceMockup({ className = '' }) {
  return (
    <ProductFrame
      path="/app/sequences"
      label="A sequence with sample data: an intro email, a three-day wait and a follow-up, with the enrolled contacts and the step each one is on."
      decorative
      className={className}
      bodyClassName={PREVIEW_BODY}
    >
      <div className="p-3 [@container_(min-width:560px)]:p-4">
        <PreviewHeader title={SAMPLE_LIST} />
        <p className="mt-0.5 text-[13px] text-text-muted">41 enrolled · Active</p>
        <PreviewCard className="mt-3 p-4">
          <StepTimeline />
        </PreviewCard>
        <p className="mb-2 mt-4 text-sm font-semibold text-text">Enrollments</p>
        <PreviewCard>
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className={thClass}>Contact</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Step</th>
              </tr>
            </thead>
            <tbody>
              {ENROLLMENTS.map((row) => (
                <tr key={row.name} className={trClass}>
                  <td className={cn(tdClass, 'leading-5')}>
                    <span className="block font-medium text-text">{row.name}</span>
                    <span className="block text-[13px] text-text-muted">{row.company}</span>
                  </td>
                  <td className={tdClass}>
                    <PreviewPill tone={row.tone} dot>
                      {row.status}
                    </PreviewPill>
                  </td>
                  <td className={cn(tdClass, 'tabular-nums text-text-muted')}>{row.step}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </PreviewCard>
      </div>
    </ProductFrame>
  );
}

/** The numbered steps of the sample sequence. */
export function StepTimeline() {
  return (
    <div>
      {STEPS.map((step, i) => (
        <div key={step.label} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-semibold tabular-nums text-on-primary">
              {i + 1}
            </span>
            {i < STEPS.length - 1 && <span className="my-1 w-px flex-1 bg-border" />}
          </div>
          <div className={cn('pt-1', i < STEPS.length - 1 && 'min-h-[52px]')}>
            <p className="text-sm font-semibold leading-5 text-text">{step.label}</p>
            {step.detail && <p className="text-[13px] text-text-muted">{step.detail}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
