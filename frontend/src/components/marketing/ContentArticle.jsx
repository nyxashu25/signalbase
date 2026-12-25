import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../ui/cn.js';
import { Button } from '../ui/Button.jsx';
import { Section } from './Section.jsx';
import { FilmBand } from './FilmBand.jsx';
import { FilmPlayer } from './FilmPlayer.jsx';
import { PageHero } from './PageHero.jsx';
import { CtaBand } from './CtaBand.jsx';
import { TEXT_LINK } from './textLink.js';
import { DATABASE_CLAIM } from '../../data/facts.js';
import { filmForPath } from '../../data/films.js';
import { SECTIONS } from '../../content/schema.js';
import { TOOLS } from '../../content/tools.jsx';

// "August 27, 2026" — fixed to UTC so the server render and the browser agree.
export function formatDay(isoDay) {
  return new Date(`${isoDay}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

// A masked address ("j***.d**@acme.com") comes first: its stars aren't bold marks.
const INLINE = /(\w[\w.]*\*[\w.*]*@[\w.*]+|\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;

/** Renders the two inline marks content text allows: **bold** and [label](href). */
export function InlineText({ text }) {
  const parts = String(text).split(INLINE);
  return parts.map((part, i) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(part);
    if (bold)
      return (
        <strong key={i} className="font-semibold text-text">
          <InlineText text={bold[1]} />
        </strong>
      );
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      return href.startsWith('/') ? (
        <Link key={i} to={href} className={TEXT_LINK}>
          {label}
        </Link>
      ) : (
        <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
          {label}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

const plainText = (text) =>
  String(text)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1');

const slug = (text) =>
  String(text)
    .toLowerCase()
    .replace(/\*\*|\[|\]\([^)]*\)/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/* ---- Shared article pieces, also used by the e-mail format pages ---- */

// Running text is held to about 70 characters a line. Tables, cards and
// panels use the full width of the article (Section width="content").
export const MEASURE = 'max-w-[36rem]';
export const BODY = 'text-pretty text-base leading-[1.7] text-text-muted sm:text-[17px]';
export const ARTICLE_H2 =
  'max-w-[44rem] scroll-mt-4 text-[1.5rem] font-semibold leading-[1.25] tracking-[-0.015em] text-text sm:text-[1.75rem]';

/**
 * The trail above an article's headline, the same one the page's
 * BreadcrumbList structured data lists (seo/site.js). The last item is the
 * page itself, so it isn't a link.
 */
function Breadcrumbs({ trail }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex min-w-0 items-center gap-2 text-sm text-text-muted">
        {trail.map((item, i) => (
          <li
            key={item.name}
            className={cn('flex items-center gap-2', item.to ? 'shrink-0' : 'min-w-0')}
          >
            {i > 0 && (
              <span aria-hidden="true" className="text-text-muted">
                /
              </span>
            )}
            {item.to ? (
              <Link
                to={item.to}
                className="rounded-sm py-1 underline-offset-[3px] transition-colors hover:text-text hover:underline"
              >
                {item.name}
              </Link>
            ) : (
              <span aria-current="page" className="truncate font-medium text-text">
                {item.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** PageHero with the breadcrumb trail over it and the "Last updated" line under it. */
export function ArticleHero({
  trail,
  eyebrow,
  title,
  updated,
  width = 'content',
  className,
  children,
  ...hero
}) {
  const current = trail[trail.length - 1].name;
  return (
    <PageHero
      width={width}
      breadcrumbs={<Breadcrumbs trail={trail} />}
      // On some pages the trail or the headline already is the eyebrow.
      eyebrow={eyebrow === current || eyebrow === title ? undefined : eyebrow}
      title={title}
      note={
        updated && (
          <>
            Last updated <time dateTime={updated}>{formatDay(updated)}</time>
          </>
        )
      }
      className={cn('[&_p]:text-pretty', className)}
      {...hero}
    >
      {children}
    </PageHero>
  );
}

/**
 * The scrolling box around a table: it scrolls sideways inside its own border
 * on narrow screens and is focusable, so the keyboard can scroll it too.
 */
export function TableFrame({ label, children }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-border bg-surface-elevated"
    >
      {children}
    </div>
  );
}

export const TABLE = {
  table: 'w-full border-collapse text-left text-[15px] leading-relaxed text-text',
  headRow: 'border-b border-border bg-surface',
  headCell: 'px-3 py-3 align-bottom text-sm font-semibold text-text-muted sm:px-5',
  row: 'border-b border-border last:border-b-0',
  rowHead: 'px-3 py-3.5 align-top font-semibold text-text sm:px-5',
  cell: 'px-3 py-3.5 align-top sm:px-5',
  // Three or more columns: the first stays put while the rest scroll.
  sticky: 'sticky left-0 z-[1] w-32 border-r border-border sm:w-auto sm:min-w-[8rem] sm:border-r-0',
};

/** A short aside set apart from the running text; `title` says what it is. */
export function Callout({ title, className, children }) {
  return (
    <aside className={cn('rounded-lg bg-surface-tint px-5 py-5 sm:px-6', className)}>
      {title && <p className="mb-1.5 font-heading text-sm font-semibold text-primary">{title}</p>}
      <div className="max-w-[38rem] text-pretty text-base leading-[1.7] text-text sm:text-[17px]">
        {children}
      </div>
    </aside>
  );
}

/** The call to action inside an article: `primary` and `secondary` are `{ to, label }`. */
export function CtaPanel({ title, text, primary, secondary, className }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-5 rounded-lg border border-border bg-surface p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10',
        className,
      )}
    >
      <div className="max-w-xl">
        <p className="text-balance font-heading text-card text-text">{title}</p>
        {text && (
          <p className="mt-1.5 text-pretty text-base leading-relaxed text-text-muted">{text}</p>
        )}
      </div>
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
        <ActionLink action={primary} variant="hero" />
        {secondary && <ActionLink action={secondary} />}
      </div>
    </div>
  );
}

// Internal paths route in the app; anything else opens in a new tab.
function ActionLink({ action, variant = 'secondary' }) {
  const target = action.to.startsWith('/')
    ? { to: action.to }
    : { href: action.to, target: '_blank', rel: 'noopener noreferrer' };
  return (
    <Button {...target} variant={variant} size="xl">
      {action.label}
    </Button>
  );
}

/* ---- Content blocks (src/content/schema.js) ---- */

const TABLE_MIN_WIDTH = { 3: 'min-w-[540px]', 4: 'min-w-[620px]', 5: 'min-w-[700px]' };
// Two things side by side get columns of equal width, whatever their text length.
const SIDE_BY_SIDE = 'sm:table-fixed sm:[&_th:first-child]:w-[22%]';

function ContentTable({ block, className }) {
  const wide = block.head.length > 2;
  // Comparison tables: a tint keeps the eye on DataPit's column across long rows.
  const own = block.head.indexOf('DataPit');
  return (
    <figure className={cn('flex flex-col gap-3', !wide && 'max-w-[42rem]', className)}>
      {block.caption && (
        <figcaption className="text-base font-semibold text-text">{block.caption}</figcaption>
      )}
      <TableFrame label={block.caption ?? plainText(block.head.join(', '))}>
        <table
          className={cn(
            TABLE.table,
            TABLE_MIN_WIDTH[block.head.length],
            own > 0 && block.head.length === 3 && SIDE_BY_SIDE,
          )}
        >
          <thead>
            <tr className={TABLE.headRow}>
              {block.head.map((h, c) => (
                <th
                  key={h}
                  scope="col"
                  className={cn(
                    TABLE.headCell,
                    c === 0 && wide && `${TABLE.sticky} bg-surface`,
                    c === own && 'bg-surface-tint',
                  )}
                >
                  <InlineText text={h} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, r) => (
              <tr key={r} className={TABLE.row}>
                {row.map((cell, c) =>
                  c === 0 ? (
                    <th
                      key={c}
                      scope="row"
                      className={cn(TABLE.rowHead, wide && `${TABLE.sticky} bg-surface-elevated`)}
                    >
                      <InlineText text={cell} />
                    </th>
                  ) : (
                    <td key={c} className={cn(TABLE.cell, c === own && 'bg-surface-tint')}>
                      <InlineText text={cell} />
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </TableFrame>
      {block.note && (
        <p className="max-w-[42rem] text-pretty text-sm leading-relaxed text-text-muted">
          <InlineText text={block.note} />
        </p>
      )}
    </figure>
  );
}

function Steps({ items, className }) {
  return (
    <ol className={cn(MEASURE, className)}>
      {items.map((step, i) => (
        <li
          key={i}
          className="group relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 pb-7 last:pb-0"
        >
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-[1.0625rem] top-9 w-0.5 bg-border group-last:hidden"
          />
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-tint font-heading text-sm font-semibold text-primary"
          >
            {i + 1}
          </span>
          <div className="min-w-0 pt-1">
            <p className="text-[17px] font-semibold leading-snug text-text">
              <InlineText text={step.title} />
            </p>
            <p className={cn(BODY, 'mt-1.5')}>
              <InlineText text={step.text} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Faq({ block, className }) {
  const title = block.title ?? 'Frequently asked questions';
  return (
    <div className={className}>
      <h2 id={slug(title)} className={ARTICLE_H2}>
        {title}
      </h2>
      <div className="mt-6 divide-y divide-border border-y border-border">
        {block.items.map((item) => (
          <div
            key={item.q}
            className="grid gap-x-12 gap-y-2 py-5 sm:py-6 lg:grid-cols-[16rem_minmax(0,1fr)]"
          >
            <h3 className="text-[17px] font-semibold leading-snug text-text sm:text-lg">
              {item.q}
            </h3>
            <p className={cn(BODY, MEASURE)}>
              <InlineText text={item.a} />
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Related({ block, className }) {
  return (
    <nav aria-label={block.title ?? 'Related pages'} className={className}>
      <p className="font-heading text-card text-text">{block.title ?? 'Related'}</p>
      <ul className="mt-4 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
        {block.items.map((item) => (
          <li key={item.to} className="border-t border-border">
            <Link to={item.to} className="group block h-full rounded-sm py-4">
              <span className="font-semibold text-primary underline-offset-[3px] group-hover:underline">
                {item.label}
              </span>
              {item.text && (
                <span className="mt-1 block text-[15px] leading-relaxed text-text-muted">
                  {item.text}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Sources({ block, className }) {
  return (
    <div className={className}>
      <p className="font-heading text-card text-text">Sources</p>
      <ul className="mt-3 flex max-w-[42rem] flex-col gap-2 text-sm leading-relaxed text-text-muted">
        {block.items.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
              {s.label}
            </a>{' '}
            <span>(checked {formatDay(s.checked)})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Block({ block, className }) {
  switch (block.type) {
    case 'h2':
      return (
        <h2 id={slug(block.text)} className={cn(ARTICLE_H2, className)}>
          <InlineText text={block.text} />
        </h2>
      );
    case 'h3':
      return (
        <h3 className={cn('text-card text-text', MEASURE, className)}>
          <InlineText text={block.text} />
        </h3>
      );
    case 'p':
      return (
        <p className={cn(BODY, MEASURE, className)}>
          <InlineText text={block.text} />
        </p>
      );
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag
          className={cn(
            BODY,
            MEASURE,
            'flex flex-col gap-3 pl-5 marker:text-primary',
            block.ordered ? 'list-decimal' : 'list-disc',
            className,
          )}
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1.5">
              <InlineText text={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case 'steps':
      return <Steps items={block.items} className={className} />;
    case 'table':
      return <ContentTable block={block} className={className} />;
    case 'callout':
      return (
        <Callout title={block.title} className={className}>
          <p>
            <InlineText text={block.text} />
          </p>
        </Callout>
      );
    case 'faq':
      return <Faq block={block} className={className} />;
    case 'cta':
      return (
        <CtaPanel
          title={<InlineText text={block.title} />}
          text={block.text && <InlineText text={block.text} />}
          primary={block.primary}
          secondary={block.secondary}
          className={className}
        />
      );
    case 'related':
      return <Related block={block} className={className} />;
    case 'sources':
      return <Sources block={block} className={className} />;
    case 'dataCoverage':
      return (
        <p className={cn(BODY, MEASURE, className)}>
          <InlineText text={DATABASE_CLAIM} />
        </p>
      );
    default:
      return null;
  }
}

// The space above each block. A heading sits close to what it introduces and
// well clear of what came before; anything that isn't running text gets air.
const SPACE_ABOVE = {
  h2: 'mt-14 sm:mt-16',
  h3: 'mt-9',
  p: 'mt-5',
  list: 'mt-5',
  dataCoverage: 'mt-5',
  steps: 'mt-8',
  table: 'mt-8',
  callout: 'mt-7',
  faq: 'mt-14 sm:mt-16',
  cta: 'mt-14 sm:mt-16',
  related: 'mt-14 sm:mt-16',
  sources: 'mt-12',
};
const AFTER_HEADING = {
  p: 'mt-4',
  list: 'mt-4',
  dataCoverage: 'mt-4',
  h3: 'mt-6',
  steps: 'mt-6',
  table: 'mt-6',
  callout: 'mt-5',
};
const SET_APART = new Set(['table', 'steps', 'callout']);

function spaceAbove(block, previous) {
  if (!previous) return undefined;
  if (previous.type === 'h2' || previous.type === 'h3')
    return AFTER_HEADING[block.type] ?? SPACE_ABOVE[block.type];
  if (SET_APART.has(previous.type) && ['p', 'list', 'dataCoverage'].includes(block.type))
    return 'mt-7';
  return SPACE_ABOVE[block.type];
}

// Sections with an index page of their own sit between Home and the page.
const SECTION_INDEX = { blog: '/blog' };

function trailFor(meta) {
  const trail = [{ name: 'Home', to: '/' }];
  const index = SECTION_INDEX[meta.section];
  if (index) trail.push({ name: SECTIONS[meta.section].label, to: index });
  return [...trail, { name: meta.name }];
}

/**
 * The template for every content page (comparisons, features, personas, the
 * extension page, free tools, guides): the headline with the page's
 * answer-first paragraph, then the article built from the page's blocks
 * (src/content/schema.js) in one reading column, and the closing call to
 * action. A free tool's interactive widget sits beside the headline, so it's
 * on the first screen.
 */
export function ContentArticle({ page }) {
  const { meta, hero } = page;
  const Tool = page.tool ? TOOLS[page.tool] : null;
  const film = filmForPath(meta.path);
  // The database size sentence stays out until facts.js has a number for it.
  const blocks = page.blocks.filter((b) => b.type !== 'dataCoverage' || DATABASE_CLAIM);
  const primary = {
    to: hero.primary?.to ?? '/login?mode=register',
    label: hero.primary?.label ?? 'Start free',
  };
  const secondary = {
    to: hero.secondary?.to ?? '/pricing',
    label: hero.secondary?.label ?? 'See pricing',
  };
  return (
    <>
      <ArticleHero
        trail={trailFor(meta)}
        eyebrow={hero.eyebrow}
        title={hero.lines.join(' ')}
        sub={hero.sub}
        updated={meta.updated}
        width={Tool || film ? 'page' : 'content'}
        aside={
          Tool ? (
            <div id="tool" className="flex flex-col gap-4">
              <Tool />
              <div className="flex flex-wrap gap-3">
                <ActionLink action={primary} />
                <ActionLink action={secondary} />
              </div>
            </div>
          ) : (
            film && <FilmPlayer film={film} priority />
          )
        }
        className={Tool ? '[&>div]:items-start' : undefined}
      >
        {!Tool && (
          <>
            <ActionLink action={primary} variant="hero" />
            <ActionLink action={secondary} />
          </>
        )}
      </ArticleHero>

      {Tool && (
        <FilmBand
          film={film}
          title="What the result tells you"
          sub="Three addresses, checked in turn."
        />
      )}

      <Section id="article" width="content" spacing="sm">
        <article>
          {blocks.map((block, i) => (
            <Block key={i} block={block} className={spaceAbove(block, blocks[i - 1])} />
          ))}
        </article>
      </Section>

      <CtaBand title="Start free. Upgrade when you need a team." />
    </>
  );
}
