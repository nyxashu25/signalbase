import { cn } from '../ui/cn.js';

/**
 * The app window every product preview sits in: a thin title bar with the
 * address of the screen it shows, and the screen itself. `label` describes
 * the preview to screen readers; pass `decorative` when the made-up rows
 * inside shouldn't be read out. `action` is a real control for the title bar
 * (a pause button), and stays reachable either way.
 */
export function ProductFrame({
  path = '/app',
  label,
  decorative = false,
  action,
  className,
  bodyClassName,
  children,
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-border bg-surface-elevated text-text shadow-dp-md',
        className,
      )}
    >
      <div className="flex h-10 items-center gap-3 border-b border-border bg-surface pl-4 pr-1.5">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
        </span>
        <span
          aria-hidden="true"
          className="min-w-0 flex-1 truncate font-mono text-xs text-text-muted"
        >
          datapit.io{path}
        </span>
        {action}
      </div>
      <div role={label ? (decorative ? 'img' : 'group') : undefined} aria-label={label}>
        <div aria-hidden={decorative || undefined} className={bodyClassName}>
          {children}
        </div>
      </div>
    </div>
  );
}
