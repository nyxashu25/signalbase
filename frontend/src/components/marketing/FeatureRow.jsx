import { Check } from 'lucide-react';
import { cn } from '../ui/cn.js';
import { Eyebrow } from './Section.jsx';

/**
 * One feature: what it is and what it costs on one side, the product showing
 * it on the other. `flip` puts the visual first on wide screens; on phones
 * the text always comes first. Put it inside a Section.
 */
export function FeatureRow({
  eyebrow,
  title,
  desc,
  points = [],
  visual,
  flip = false,
  id,
  children,
}) {
  return (
    <div
      id={id}
      className={cn(
        'grid items-center gap-8',
        visual && 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16',
        visual && flip && 'lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]',
      )}
    >
      <div className={cn('flex min-w-0 flex-col gap-4', visual && flip && 'lg:order-2')}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-section text-text">{title}</h2>
        {desc && <p className="max-w-xl text-base leading-relaxed text-text-muted">{desc}</p>}
        {points.length > 0 && <CheckList items={points} className="mt-1" />}
        {children}
      </div>
      {visual && <div className="min-w-0">{visual}</div>}
    </div>
  );
}

/** A list of short points, each with a check mark. */
export function CheckList({ items, className }) {
  return (
    <ul className={cn('flex flex-col gap-2.5', className)}>
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3 text-base leading-relaxed text-text">
          <Check
            className="mt-1 h-4 w-4 shrink-0 text-primary"
            strokeWidth={2.5}
            aria-hidden="true"
          />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}
