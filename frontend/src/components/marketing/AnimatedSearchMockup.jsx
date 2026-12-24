import {
  Award,
  Briefcase,
  Building2,
  ChevronDown,
  Layers,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { cn } from '../ui/cn.js';
import { ProductFrame } from './ProductFrame.jsx';
import {
  PREVIEW_BODY,
  PersonCell,
  PreviewCard,
  PreviewHeader,
  PreviewSearch,
  tdClass,
  thClass,
  trClass,
} from './previewParts.jsx';

const PEOPLE = [
  { name: 'Avery Bennett', title: 'Head of Marketing', company: 'Drift Labs' },
  { name: 'Casey Novak', title: 'Head of Marketing', company: 'Teasel Labs' },
  { name: 'Morgan Hale', title: 'Marketing Manager', company: 'Yarrow Labs' },
  { name: 'Riley Hart', title: 'Marketing Director', company: 'Medlar Labs' },
];

// Facet counts describe the filtered results, so each group adds up to them.
const SENIORITY = [
  { label: 'Head', count: 2 },
  { label: 'Director', count: 1 },
  { label: 'Manager', count: 1 },
];

/** The People screen with its filter rail: one department picked. */
export function AnimatedSearchMockup({ className = '' }) {
  return (
    <ProductFrame
      path="/app/people"
      label="The People screen with sample data: filtering by the Marketing department narrows the results, and each filter shows how many people match."
      decorative
      className={className}
      bodyClassName={PREVIEW_BODY}
    >
      <div className="p-3 [@container_(min-width:560px)]:p-4">
        <PreviewHeader title="Find people" subtitle={`${PEOPLE.length} people`} />
        <PreviewSearch placeholder="Search by name or title…" className="my-3" />
        <div className="grid items-start gap-3 [@container_(min-width:560px)]:grid-cols-[220px_minmax(0,1fr)]">
          <FilterRail />
          <PreviewCard>
            <table className="w-full text-left">
              <thead>
                <tr>
                  <th className={thClass}>Name</th>
                  <th className={thClass}>Company</th>
                </tr>
              </thead>
              <tbody>
                {PEOPLE.map((person) => (
                  <tr key={person.name} className={trClass}>
                    <td className={tdClass}>
                      <PersonCell name={person.name} title={person.title} />
                    </td>
                    <td className={cn(tdClass, 'text-text-muted')}>{person.company}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PreviewCard>
        </div>
      </div>
    </ProductFrame>
  );
}

function FilterRail() {
  return (
    <PreviewCard>
      <p className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-text">
        <SlidersHorizontal className="h-4 w-4 text-text-muted" />
        Filters
        <span className="rounded-full bg-primary px-1.5 text-[13px] leading-5 tabular-nums text-on-primary">
          1
        </span>
        <span className="ml-auto text-[13px] font-normal text-text-muted">
          <span className="font-semibold tabular-nums text-text">{PEOPLE.length}</span> total
        </span>
      </p>
      {/* In a narrow frame the app folds the groups away behind this row. */}
      <div className="hidden [@container_(min-width:560px)]:block">
        <FilterGroup icon={Briefcase} label="Job title" />
        <FilterGroup icon={Award} label="Seniority" open>
          {SENIORITY.map((option) => (
            <FilterOption key={option.label} {...option} />
          ))}
        </FilterGroup>
        <FilterGroup icon={Layers} label="Department" open>
          <span className="mb-1 flex w-fit items-center gap-1 rounded-full bg-primary/10 pl-2.5 pr-1.5 text-[13px] font-semibold leading-6 text-primary">
            Marketing
            <X className="h-3 w-3" />
          </span>
        </FilterGroup>
        <FilterGroup icon={Building2} label="Company" />
      </div>
    </PreviewCard>
  );
}

function FilterGroup({ icon: Icon, label, open = false, children }) {
  return (
    <div className="border-t border-border">
      <p className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-text">
        <Icon className="h-4 w-4 shrink-0 text-text-muted" />
        <span className="flex-1">{label}</span>
        <ChevronDown className={cn('h-4 w-4 text-text-muted', open && 'rotate-180')} />
      </p>
      {open && <div className="px-3 pb-2">{children}</div>}
    </div>
  );
}

function FilterOption({ label, count }) {
  return (
    <p className="flex items-center gap-2 py-0.5 text-[13px] text-text">
      <span className="h-4 w-4 shrink-0 rounded-[4px] border border-control-border" />
      <span className="flex-1">{label}</span>
      <span className="tabular-nums text-text-muted">{count}</span>
    </p>
  );
}
