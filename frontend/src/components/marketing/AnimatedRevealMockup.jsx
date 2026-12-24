import { SlidersHorizontal } from 'lucide-react';
import { CREDIT_COSTS } from '../../data/facts.js';
import { FREE_PLAN_MONTHLY_CREDITS } from '../../data/plans.js';
import { ProductFrame } from './ProductFrame.jsx';
import {
  FiltersLabel,
  PREVIEW_BODY,
  PeopleTable,
  PreviewButton,
  PreviewHeader,
  PreviewSearch,
  PreviewTopBar,
} from './previewParts.jsx';

const PEOPLE = [
  {
    name: 'Jordan Price',
    title: 'Director of RevOps',
    company: 'Beacon Labs',
    email: 'jordan.price@example.com',
    state: 'revealed',
  },
  {
    name: 'Avery Bennett',
    title: 'Head of Marketing',
    company: 'Drift Labs',
    email: 'avery.bennett@example.com',
  },
  {
    name: 'Casey Moreno',
    title: 'SDR Manager',
    company: 'Medlar Labs',
    email: 'casey.moreno@example.com',
  },
];

/** The People screen after one reveal: one e-mail readable, the rest masked. */
export function AnimatedRevealMockup({ className = '' }) {
  return (
    <ProductFrame
      path="/app/people"
      label={`The People screen with sample data: one contact's work email is revealed, the others are masked behind an “Access email” button that costs ${CREDIT_COSTS.REVEAL} credits.`}
      decorative
      className={className}
      bodyClassName={PREVIEW_BODY}
    >
      <PreviewTopBar credits={FREE_PLAN_MONTHLY_CREDITS - CREDIT_COSTS.REVEAL} />
      <div className="p-3 [@container_(min-width:560px)]:p-4">
        <PreviewHeader title="Find people" />
        <div className="my-3 flex items-center gap-2">
          <PreviewButton icon={SlidersHorizontal} size="md">
            <FiltersLabel />
          </PreviewButton>
          <PreviewSearch placeholder="Search by name or title…" className="flex-1" />
        </div>
        <PeopleTable rows={PEOPLE} />
      </div>
    </ProductFrame>
  );
}
