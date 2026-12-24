import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Container } from './Section.jsx';

/**
 * The close of a marketing page: a deep-plum panel with one headline and one
 * action. `secondary` is an optional second link, `{ to, label }`.
 */
export function CtaBand({
  title,
  sub,
  note = 'Free to start. No credit card required.',
  to = '/login?mode=register',
  label = 'Start free',
  secondary,
}) {
  return (
    <section className="bg-bg py-14 sm:py-20">
      <Container>
        <div className="theme-plum flex flex-col items-start gap-8 rounded-xl px-6 py-10 sm:px-10 sm:py-14 lg:flex-row lg:items-center lg:justify-between lg:px-14">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2 className="text-section text-text">{title}</h2>
            {sub && <p className="text-lead text-text-muted">{sub}</p>}
            {note && <p className="text-[15px] text-text-muted">{note}</p>}
          </div>
          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
            <Button to={to} variant="hero" size="xl" iconRight={ArrowRight}>
              {label}
            </Button>
            {secondary && (
              <Button to={secondary.to} variant="secondary" size="xl">
                {secondary.label}
              </Button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
