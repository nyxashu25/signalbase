import { cn } from './cn.js';

// Semantic color is reserved for *status* (see docs/UX-ROADMAP.md §1.7) —
// every pill in the app goes through this so success, warning and danger
// look the same everywhere. `info` is a neutral highlight, not a state.
const TONES = {
  neutral: 'bg-surface-sunken text-text-muted',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  info: 'bg-surface-tint text-text',
  accent: 'bg-primary/10 text-primary',
};

export function StatusPill({ tone = 'neutral', dot = false, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold leading-5',
        TONES[tone] ?? TONES.neutral,
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

// Small count badge for tabs/nav ("All tasks  0"). Neutral by default; pass
// tone="accent" for the "this needs you" variant.
export function CountPill({ tone = 'neutral', className, children }) {
  return (
    <span
      className={cn(
        'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums leading-none',
        tone === 'accent' ? 'bg-primary text-on-primary' : 'bg-surface-sunken text-text-muted',
        className,
      )}
    >
      {children}
    </span>
  );
}
