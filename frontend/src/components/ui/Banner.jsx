import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, AlertTriangle, CheckCircle2, XCircle, X } from 'lucide-react';
import { cn } from './cn.js';

const TONES = {
  info: {
    wrap: 'border-primary/25 bg-surface-tint text-text',
    icon: 'text-primary',
    Icon: Info,
  },
  warning: {
    wrap: 'border-warning/40 bg-warning/10 text-text',
    icon: 'text-warning',
    Icon: AlertTriangle,
  },
  success: {
    wrap: 'border-success/40 bg-success/10 text-text',
    icon: 'text-success',
    Icon: CheckCircle2,
  },
  danger: {
    wrap: 'border-danger/40 bg-danger/10 text-text',
    icon: 'text-danger',
    Icon: XCircle,
  },
};

function readDismissed(key) {
  if (!key) return false;
  try {
    return localStorage.getItem(`dp-banner-dismissed:${key}`) === '1';
  } catch {
    return false;
  }
}

/**
 * Inline page-level notice: ⓘ/⚠/✓/✕ icon · title + body · optional
 * right-aligned action (a Link or a button) · optional dismiss ×. Pass
 * `dismissKey` to remember a dismissal across sessions (localStorage);
 * without it the banner just hides for this mount.
 */
export function Banner({
  tone = 'info',
  title,
  children,
  action,
  actionTo,
  onAction,
  dismissible = false,
  dismissKey,
  onDismiss,
  className,
}) {
  const [dismissed, setDismissed] = useState(() => readDismissed(dismissKey));
  if (dismissed) return null;
  const { wrap, icon, Icon } = TONES[tone] ?? TONES.info;

  function dismiss() {
    setDismissed(true);
    if (dismissKey) {
      try {
        localStorage.setItem(`dp-banner-dismissed:${dismissKey}`, '1');
      } catch {
        // storage unavailable — in-memory dismissal is fine for this tab
      }
    }
    onDismiss?.();
  }

  const actionClass =
    'inline-flex min-h-[28px] shrink-0 items-center rounded-sm text-sm font-semibold underline-offset-2 hover:underline sm:-my-1';

  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-md border px-3.5 py-2.5 text-sm',
        wrap,
        className,
      )}
    >
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', icon)} aria-hidden="true" />
      {/* On a phone the action goes under the text instead of squeezing it. */}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 sm:flex-row sm:gap-3">
        <div className="min-w-0 flex-1">
          {title && <p className="font-semibold">{title}</p>}
          {children && <div className={cn(title && 'mt-0.5', 'text-text-muted')}>{children}</div>}
        </div>
        {action &&
          (actionTo ? (
            <Link to={actionTo} className={actionClass}>
              {action}
            </Link>
          ) : (
            <button type="button" onClick={onAction} className={actionClass}>
              {action}
            </button>
          ))}
      </div>
      {dismissible && (
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          className="-mr-1 -mt-0.5 rounded-sm p-1 text-text-muted hover:bg-text/10 hover:text-text"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
