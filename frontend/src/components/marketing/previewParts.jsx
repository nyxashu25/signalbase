import { Coins, Mail, Menu, Search } from 'lucide-react';
import { CREDIT_COSTS, formatCount } from '../../data/facts.js';
import { LetterAvatar } from '../ui/LetterAvatar.jsx';
import { cn } from '../ui/cn.js';

// The pieces the product previews are drawn with: still pictures of the app's
// own controls, with its labels and column names. Everything is a <span> or
// <div>, never a real button or input, because the previews sit inside a
// ProductFrame that hides its contents from assistive tech, where nothing may
// take focus.
//
// The previews are placed in columns of very different widths, so they adapt
// to the frame, not the window: PREVIEW_BODY makes the frame's body a size
// container, and `[@container_(min-width:…)]:` classes query it. 560px is
// where tables get their columns (620px for people, whose e-mails are long),
// 840px where the app drops its menu button.

/** `bodyClassName` for a ProductFrame: the app's own palette and radii. */
export const PREVIEW_BODY = 'app-shell bg-bg [container-type:inline-size]';

/** The list a sequence is built from. */
export const SAMPLE_LIST = 'Q3 outbound — Marketing leaders';

const BUTTON_TONES = {
  primary: 'bg-primary text-on-primary',
  secondary: 'border border-control-border/70 bg-surface-elevated text-text',
};

const BUTTON_SIZES = { sm: 'h-8', md: 'h-9', lg: 'h-10' };

export function PreviewButton({ tone = 'secondary', size = 'sm', icon: Icon, children }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[13px] font-semibold',
        BUTTON_SIZES[size],
        BUTTON_TONES[tone],
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      {children}
    </span>
  );
}

const PILL_TONES = {
  neutral: 'bg-surface-sunken text-text-muted',
  accent: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
};

export function PreviewPill({ tone = 'neutral', dot = false, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[13px] font-medium leading-6',
        PILL_TONES[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/** The filter button says less where the app's own does: below its rail. */
export function FiltersLabel() {
  return (
    <span>
      <span className="hidden [@container_(min-width:560px)]:inline">Show filters</span>
      <span className="[@container_(min-width:560px)]:hidden">Filters</span>
    </span>
  );
}

export function PreviewSearch({ placeholder, className }) {
  return (
    <span
      className={cn(
        'flex h-9 min-w-0 items-center gap-2 rounded-md border border-control-border/70 bg-surface-elevated px-2.5 text-[13px] text-text-muted',
        className,
      )}
    >
      <Search className="h-4 w-4 shrink-0" />
      <span className="truncate">{placeholder}</span>
    </span>
  );
}

/** A screen's title line: `Find people  122 people  ……  [actions]`. */
export function PreviewHeader({ title, subtitle, children }) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-3">
      <p className="flex min-w-0 items-baseline gap-2.5">
        <span className="font-heading text-lg font-bold leading-7 text-text">{title}</span>
        {subtitle && (
          <span className="shrink-0 text-[13px] tabular-nums text-text-muted">{subtitle}</span>
        )}
      </p>
      {children}
    </div>
  );
}

/** The app's top bar. */
export function PreviewTopBar({ credits }) {
  return (
    <div className="flex h-12 items-center gap-3 border-b border-border bg-surface-elevated px-3 [@container_(min-width:560px)]:px-4">
      <Menu className="h-5 w-5 shrink-0 text-text-muted [@container_(min-width:840px)]:hidden" />
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text">
        Sample workspace
      </span>
      <span className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-2.5 text-[13px] font-semibold text-text">
        <Coins className="h-3.5 w-3.5 text-primary" />
        <span className="tabular-nums">{formatCount(credits)} credits</span>
      </span>
    </div>
  );
}

export function PreviewCard({ className, children }) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-border bg-surface-elevated',
        className,
      )}
    >
      {children}
    </div>
  );
}

const CELL = 'px-2.5 [@container_(min-width:440px)]:px-3';
export const thClass = cn(
  CELL,
  'whitespace-nowrap py-2.5 text-[13px] font-semibold text-text-muted',
);
export const tdClass = cn(CELL, 'py-2.5 text-sm');
export const trClass = 'border-t border-border';

/** Around a letter tile: phones give its room to the name instead. */
const TILE = 'hidden shrink-0 [@container_(min-width:440px)]:inline-flex';

/** Name over job title, beside the initials tile the app gives everyone. */
export function PersonCell({ name, title, titleClassName }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className={TILE}>
        <LetterAvatar name={name} size="md" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-5 text-text">{name}</span>
        <span
          className={cn('block truncate text-[13px] leading-5 text-text-muted', titleClassName)}
        >
          {title}
        </span>
      </span>
    </span>
  );
}

// What the app shows for an e-mail nobody has paid for yet: the first letter
// of each side, a star per hidden character (maskingService.maskEmail).
function maskEmail(email) {
  const [local, domain] = email.split('@');
  const dot = domain.lastIndexOf('.');
  const stars = (part) => part[0] + '*'.repeat(part.length - 1);
  return `${stars(local)}@${stars(domain.slice(0, dot))}${domain.slice(dot)}`;
}

/**
 * The people table. Each row: `{ name, title, company, email, revealed }`.
 * In a narrow frame the e-mail moves to a line of its own under the name; in
 * a middling one the name column takes what the others leave and truncates.
 */
export function PeopleTable({ rows }) {
  return (
    <PreviewCard>
      <table className="block w-full text-left [@container_(min-width:620px)]:table">
        <thead className="hidden [@container_(min-width:620px)]:table-header-group">
          <tr>
            <th className={thClass}>Name</th>
            <th className={cn(thClass, 'hidden [@container_(min-width:1080px)]:table-cell')}>
              Job title
            </th>
            <th className={cn(thClass, 'hidden [@container_(min-width:1080px)]:table-cell')}>
              Company
            </th>
            <th className={thClass}>Email</th>
            <th className={thClass} />
          </tr>
        </thead>
        <tbody className="block [@container_(min-width:620px)]:table-row-group">
          {rows.map((row) => (
            <PersonRow key={row.name} {...row} />
          ))}
        </tbody>
      </table>
    </PreviewCard>
  );
}

function PersonRow({ name, title, company, email, revealed = false }) {
  return (
    <tr
      className={cn(
        trClass,
        'grid grid-cols-[minmax(0,1fr)_auto] items-center [@container_(max-width:619.98px)]:first:border-t-0 [@container_(min-width:620px)]:table-row',
      )}
    >
      <td
        className={cn(
          tdClass,
          'min-w-0 pb-1 [@container_(min-width:620px)]:pb-2.5 [@container_(min-width:620px)_and_(max-width:1079.98px)]:w-full [@container_(min-width:620px)_and_(max-width:1079.98px)]:max-w-0',
        )}
      >
        <PersonCell
          name={name}
          title={title}
          titleClassName="[@container_(min-width:1080px)]:hidden"
        />
      </td>
      <td
        className={cn(tdClass, 'hidden text-text-muted [@container_(min-width:1080px)]:table-cell')}
      >
        {title}
      </td>
      <td
        className={cn(tdClass, 'hidden text-text-muted [@container_(min-width:1080px)]:table-cell')}
      >
        {company}
      </td>
      <td
        className={cn(
          tdClass,
          'order-last col-span-2 whitespace-nowrap pt-0 font-mono text-[13px] [@container_(min-width:620px)]:pt-2.5',
          revealed ? 'text-text' : 'text-text-muted',
        )}
      >
        {/* Lines up with the name above it, past the letter tile. */}
        <span className="[@container_(min-width:440px)_and_(max-width:619.98px)]:ml-[42px]">
          {revealed ? email : maskEmail(email)}
        </span>
      </td>
      <td
        className={cn(
          tdClass,
          'whitespace-nowrap pb-1 pl-0 text-right [@container_(min-width:620px)]:pb-2.5',
        )}
      >
        {revealed ? <PreviewButton>+ List</PreviewButton> : <RevealButton />}
      </td>
    </tr>
  );
}

function RevealButton() {
  return (
    <PreviewButton tone="primary">
      <Mail className="hidden h-3.5 w-3.5 [@container_(min-width:340px)]:block" />
      Access email
      <span className="font-medium tabular-nums">{CREDIT_COSTS.REVEAL} cr</span>
    </PreviewButton>
  );
}
