import { cn } from '../ui/cn.js';
import { Container, Eyebrow } from './Section.jsx';

/**
 * The top of every marketing page: eyebrow, the page's one h1, the
 * answer-first paragraph, and the calls to action (`children`). `aside` puts
 * something real beside the text on wide screens (a product preview, a form);
 * without it the text runs on its own. `breadcrumbs` is a trail to show above. `size="home"` is the homepage's larger
 * headline.
 */
export function PageHero({
  eyebrow,
  title,
  sub,
  children,
  note,
  aside,
  breadcrumbs,
  size = 'page',
  tone = 'lavender',
  width = 'page',
  className,
}) {
  return (
    <section
      className={cn(
        tone === 'lavender' ? 'bg-surface-tint' : 'bg-bg',
        'border-b border-border text-text',
        className,
      )}
    >
      {breadcrumbs && (
        <Container width={width} className="pt-5 sm:pt-6">
          {breadcrumbs}
        </Container>
      )}
      <Container
        width={width}
        className={cn(
          breadcrumbs ? 'pb-12 pt-7 sm:pb-16 sm:pt-9 lg:pb-20' : 'py-12 sm:py-16 lg:py-20',
          aside && 'grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14',
        )}
      >
        <div className={cn('flex min-w-0 flex-col gap-5', !aside && 'max-w-3xl')}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className={cn(size === 'home' ? 'text-hero' : 'text-page', 'break-words text-text')}>
            {title}
          </h1>
          {sub && <p className="max-w-2xl text-lead text-text-muted">{sub}</p>}
          {children && (
            <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {children}
            </div>
          )}
          {note && <p className="text-sm text-text-muted">{note}</p>}
        </div>
        {aside && <div className="min-w-0">{aside}</div>}
      </Container>
    </section>
  );
}
