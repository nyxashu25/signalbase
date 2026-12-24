// Shared pieces of the free tools (EmailVerifierTool, EmailFinderTool): the
// panel, the labelled input, the submit button, status pills, error wording
// and the sign-up nudge. Everything here renders on the server too — no
// window or document access.
import { Link } from 'react-router-dom';
import { CircleAlert, Clock } from 'lucide-react';
import { Button } from '../../../components/ui/Button.jsx';
import { cn } from '../../../components/ui/cn.js';
import { TEXT_LINK } from '../../../components/marketing/textLink.js';

export const SIGNUP_PATH = '/login?mode=register';

/**
 * The card a tool lives in: its heading, one line about it, then `form` and,
 * once there is something to show, the results (`children`) in a live region.
 */
export function ToolPanel({ id, title, text, form, children }) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-xl border border-border bg-surface-elevated p-5 sm:p-7"
    >
      <h2 id={id} className="text-card text-text">
        {title}
      </h2>
      <p className="mt-1 text-[15px] leading-relaxed text-text-muted">{text}</p>
      <div className="mt-6">{form}</div>
      {/* Always in the page, so what appears in it is announced. */}
      <div aria-live="polite" className="flex flex-col gap-4 [&>:first-child]:mt-6">
        {children}
      </div>
    </section>
  );
}

/** A labelled text input; `error` is announced with the field and marks it invalid. */
export function ToolField({ id, label, error, hint, inputRef, className = '', ...inputProps }) {
  const describedBy =
    [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-text">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'h-11 w-full rounded-md border bg-surface-elevated px-3.5 text-base text-text outline-none placeholder:text-text-muted focus:ring-1',
          error
            ? 'border-danger focus:border-danger focus:ring-danger'
            : 'border-control-border focus:border-focus focus:ring-focus',
        )}
        {...inputProps}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-sm font-medium text-danger">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ busy, busyLabel, children }) {
  return (
    <Button type="submit" variant="hero" size="xl" loading={busy} className="w-full sm:w-auto">
      {busy ? busyLabel : children}
    </Button>
  );
}

const PILL_TONES = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  neutral: 'bg-surface-sunken text-text-muted',
};

/** A result's status: always an icon and a word, never the color alone. */
export function StatusTag({ tone, icon: Icon, children }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-2.5 pr-3 text-sm font-semibold',
        PILL_TONES[tone],
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {children}
    </span>
  );
}

/** "in 42 minutes" / "in about 3 hours" for a Retry-After in seconds; null if unknown. */
export function formatWait(seconds) {
  if (!seconds || !Number.isFinite(seconds)) return null;
  if (seconds < 60) return 'in less than a minute';
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return `in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
  const hours = Math.round(minutes / 60);
  return `in about ${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

/**
 * What went wrong with a free-tool request, in words: the rate limit with
 * the wait and a sign-up link, the server's own validation message, or a
 * network / server problem and what to do about it. Render it inside the
 * tool's aria-live region so it's announced.
 */
export function ToolError({ error, limitTitle }) {
  if (!error) return null;
  if (error.status === 429) {
    const wait = formatWait(error.retryAfter);
    return (
      <div className="flex gap-3 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3.5 text-[15px] leading-relaxed">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold text-text">{limitTitle}</p>
          <p className="mt-0.5 text-text-muted">
            {wait ? `You can try again ${wait}. ` : 'You can try again later. '}
            <Link to={SIGNUP_PATH} className={TEXT_LINK}>
              Sign up free
            </Link>{' '}
            to search and reveal contacts in DataPit without this limit.
          </p>
        </div>
      </div>
    );
  }
  let message;
  if (error.status === 'FETCH_ERROR') {
    message = 'We couldn’t reach DataPit. Check your internet connection and try again.';
  } else if (error.status === 400) {
    // validateBody's 400: { message: 'Validation failed', details: { fieldErrors } }.
    const fieldMessages = Object.values(error.data?.error?.details?.fieldErrors ?? {}).flat();
    message = fieldMessages.length
      ? `${fieldMessages.map((m) => String(m).replace(/\.?$/, '.')).join(' ')} Fix it and try again.`
      : 'Some of the details weren’t accepted. Check them and try again.';
  } else if (typeof error.status === 'number' && error.status >= 500) {
    message = 'Something went wrong on our side. Wait a minute and try again.';
  } else {
    message = error.data?.error?.message || 'The request didn’t go through. Try again in a minute.';
  }
  return (
    <div className="flex gap-3 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3.5 text-[15px] leading-relaxed text-text">
      <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
      <p className="min-w-0">{message}</p>
    </div>
  );
}

/** The short sign-up nudge under a result. */
export function SignupCta({
  title,
  text,
  to = SIGNUP_PATH,
  label = 'Sign up free',
  variant = 'secondary',
}) {
  return (
    <div className="flex flex-col gap-4 rounded-lg bg-surface-tint px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div>
        <p className="text-[15px] font-semibold text-text">{title}</p>
        {text && <p className="mt-1 text-sm leading-relaxed text-text-muted">{text}</p>}
      </div>
      <Button to={to} variant={variant} size="xl">
        {label}
      </Button>
    </div>
  );
}
