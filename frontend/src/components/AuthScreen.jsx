import { CircleAlert } from 'lucide-react';
import { MarketingFrame } from './marketing/MarketingFrame.jsx';
import { cn } from './ui/cn.js';

/** An inline link or text button on a sign-in screen, tall enough to tap. */
export const authLinkClass =
  'inline-flex min-h-[44px] items-center rounded-sm text-left text-sm font-medium text-primary underline-offset-4 hover:underline disabled:opacity-50';

/**
 * The screens around a session that isn't there yet (sign in, reset a
 * password, accept an invite, unsubscribe): the public site's nav and footer
 * with one card between them. `title` is the page's h1; `failed` marks it as
 * the thing that went wrong and announces it.
 */
export function AuthScreen({ title, failed = false, children }) {
  return (
    <MarketingFrame>
      <section className="flex min-h-[calc(100svh-4rem)] items-center justify-center bg-surface-tint px-4 py-10 sm:px-6 sm:py-16 lg:min-h-[calc(100svh-72px)]">
        <div className="w-full max-w-md rounded-lg border border-border bg-surface-elevated p-6 sm:p-8">
          <div role={failed ? 'alert' : undefined} className="flex items-start gap-2.5">
            {failed && (
              <CircleAlert className="mt-1 h-6 w-6 shrink-0 text-danger" aria-hidden="true" />
            )}
            <h1 className="min-w-0 break-words text-2xl font-bold leading-snug text-text">
              {title}
            </h1>
          </div>
          {children}
        </div>
      </section>
    </MarketingFrame>
  );
}

export function AuthField({ label, className, ...props }) {
  return (
    <label className={cn('flex flex-col gap-1.5 text-sm font-medium text-text', className)}>
      {label}
      <input
        {...props}
        className="h-11 w-full rounded-md border border-control-border bg-surface-elevated px-3.5 text-base font-normal text-text outline-none placeholder:text-text-muted focus:border-focus focus:ring-1 focus:ring-focus"
      />
    </label>
  );
}

export function AuthError({ children }) {
  return (
    <p role="alert" className="flex items-start gap-2 text-sm text-danger">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}
