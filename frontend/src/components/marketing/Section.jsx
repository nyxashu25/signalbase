import { cn } from '../ui/cn.js';

const TONES = {
  white: 'bg-bg text-text',
  mist: 'bg-surface text-text',
  lavender: 'bg-surface-tint text-text',
  // The one dark section of a page; re-points the color tokens (index.css).
  plum: 'theme-plum',
};

const WIDTHS = {
  page: 'max-w-page',
  content: 'max-w-[960px]',
  text: 'max-w-[760px]',
};

/** The page's side gutters and maximum width, for anything that isn't a Section. */
export function Container({ width = 'page', className, children }) {
  return (
    <div className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', WIDTHS[width], className)}>
      {children}
    </div>
  );
}

/**
 * A full-width band of a marketing page: a flat background (`tone`), the
 * standard vertical rhythm, and content held to the page grid. Alternate
 * white with mist or lavender; use plum at most once per page (the closing
 * CtaBand already is one).
 */
export function Section({
  tone = 'white',
  width = 'page',
  spacing = 'md',
  className,
  innerClassName,
  children,
  ...rest
}) {
  return (
    <section
      className={cn(
        TONES[tone],
        spacing === 'md' && 'py-14 sm:py-20 lg:py-24',
        spacing === 'sm' && 'py-10 sm:py-14',
        className,
      )}
      {...rest}
    >
      <Container width={width} className={innerClassName}>
        {children}
      </Container>
    </section>
  );
}

/** The short label over a heading. Sentence case, never a chapter number. */
export function Eyebrow({ as: Tag = 'p', className, children }) {
  if (!children) return null;
  return <Tag className={cn('text-sm font-semibold text-primary', className)}>{children}</Tag>;
}

/** A section's heading block: eyebrow, h2, and one supporting paragraph. */
export function SectionHeading({ eyebrow, title, sub, as: Tag = 'h2', id, className }) {
  return (
    <div className={cn('flex max-w-3xl flex-col gap-3', className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Tag id={id} className="text-section text-text">
        {title}
      </Tag>
      {sub && <p className="max-w-2xl text-lead text-text-muted">{sub}</p>}
    </div>
  );
}
