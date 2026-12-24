import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, act, fireEvent } from '@testing-library/react';
import { HeroDemo } from './HeroDemo.jsx';
import { LIVE } from '../../data/facts.js';

// The demo advances on real setTimeout chains driven by each phase's own
// duration (not a fixed interval), so fake timers + advanceTimersByTime is
// the only reliable way to step through it deterministically — real-time
// browser polling is at the mercy of background-tab timer throttling.
// Wrapped in act() because the timer callbacks call setState outside of any
// React-triggered event, so React won't flush them to the DOM otherwise.
// Each call advances BY the given amount from wherever the fake clock
// currently sits, so every call below states the delta since the previous
// checkpoint in the same test, not a cumulative total.
function advanceBy(ms) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('HeroDemo', () => {
  it('starts on the People screen', () => {
    render(<HeroDemo />);
    expect(screen.getByText('datapit.io/app/people')).toBeInTheDocument();
    expect(screen.getByTestId('hero-people-table')).toBeInTheDocument();
  });

  it('holds the current screen while paused, and plays on afterwards', () => {
    render(<HeroDemo />);
    advanceBy(100);
    fireEvent.click(screen.getByRole('button', { name: 'Pause the walkthrough' }));
    advanceBy(60000);
    expect(screen.getByText('datapit.io/app/people')).toBeInTheDocument();
    expect(screen.queryByText('+ List')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Play the walkthrough' }));
    advanceBy(7200);
    expect(screen.getByText('datapit.io/app/companies')).toBeInTheDocument();
  });

  it('reaches the companies screen and shows the industry filter chip', () => {
    render(<HeroDemo />);
    // people(1300) + move-to-reveal(900) + click-reveal(500) +
    // revealed(1300) + move-to-list(700) + click-list(450) +
    // added-to-list(1600) + to-companies(400) = 7150ms is the start of
    // "companies"; +50 lands just inside it.
    advanceBy(7200);
    expect(screen.getByText('40 companies')).toBeInTheDocument();
    expect(screen.getByText('Industry: SaaS')).toBeInTheDocument();
    const table = within(screen.getByTestId('hero-companies-table'));
    expect(table.getByText('Drift Labs')).toBeInTheDocument();
  });

  it('dims the non-matching company once the filter phase is reached', () => {
    render(<HeroDemo />);
    // companies(1300) + move-to-facet(800) + click-facet(450) = 2550 past
    // the companies-screen start reached above lands inside "filtered".
    advanceBy(7200 + 1300 + 800 + 450 + 10);
    expect(screen.getByText('3 companies')).toBeInTheDocument();
    const table = within(screen.getByTestId('hero-companies-table'));
    const teaselRow = table.getByText('Teasel Labs').closest('tr');
    expect(teaselRow).toHaveStyle({ opacity: '0.3' });
  });

  it('shows the "+ List" action once the contact is revealed, then "Added" after clicking it', () => {
    render(<HeroDemo />);
    // people(1300) + move-to-reveal(900) + click-reveal(500) = 2700 is the
    // start of "revealed"; +10 lands inside it.
    advanceBy(1300 + 900 + 500 + 10);
    expect(screen.getByText('+ List')).toBeInTheDocument();

    // From here (2710), added-to-list starts at 2700 + 1300 + 700 + 450 =
    // 5150, so the remaining delta needed is 5150 - 2710 = 2440, +10 to land
    // inside it (not right on the boundary).
    advanceBy(2440 + 10);
    expect(screen.getByText('✓ Added')).toBeInTheDocument();
    expect(screen.getByText('Added to “Q3 outbound — Marketing leaders”')).toBeInTheDocument();
  });

  // The Sequences screen is in the tour only once sequence sending is live
  // (data/facts.js LIVE).
  it.runIf(LIVE.sequenceSending)(
    'reaches the sequences screen using the same list name shown on the people screen',
    () => {
      render(<HeroDemo />);
      // Full path through companies/filtered to the start of "sequences":
      // companies-start(7150) + companies(1300) + move-to-facet(800) +
      // click-facet(450) + filtered(1700) + to-sequences(400) = 11800.
      advanceBy(11800 + 10);
      expect(screen.getByText('Q3 outbound — Marketing leaders')).toBeInTheDocument();
      expect(screen.getByText('41 enrolled · Active')).toBeInTheDocument();
    },
  );

  it.skipIf(LIVE.sequenceSending)(
    'goes from companies straight to the credit ledger while sending is off',
    () => {
      render(<HeroDemo />);
      expect(screen.queryByText('41 enrolled · Active')).not.toBeInTheDocument();
      // companies-start(7150) + companies(1300) + move-to-facet(800) +
      // click-facet(450) + filtered(1700) + to-credits(400) = 11800 is the
      // start of "credits"; +10 lands inside it.
      advanceBy(11800 + 10);
      expect(screen.getByText('datapit.io/app/billing')).toBeInTheDocument();
    },
  );
});
