import { CtaBand } from '../../components/marketing/CtaBand.jsx';
import { FilmPlayer } from '../../components/marketing/FilmPlayer.jsx';
import { PageHero } from '../../components/marketing/PageHero.jsx';
import { Section, SectionHeading } from '../../components/marketing/Section.jsx';
import { filmById } from '../../data/films.js';
import { LIVE, glanceFacts } from '../../data/facts.js';

const FILM = filmById('about');

const PRINCIPLES = [
  {
    title: 'Look before you pay',
    desc: 'Searching and filtering cost nothing, and results stay masked until you choose to reveal one. Reveals, company views and exports each cost a fixed number of credits.',
  },
  {
    title: 'One reveal, one workspace',
    desc: "The first person on your team to reveal a contact makes it visible to everyone else in your workspace. We're not going to charge five people to unlock the same email.",
  },
  {
    title: 'Every charge leaves a row',
    desc: 'Each credit grant and charge is a row in a ledger you can see. If a balance looks wrong, you can trace which action moved it.',
  },
];

export function About() {
  return (
    <>
      <PageHero
        eyebrow="About DataPit"
        title="We got tired of guessing what we paid for."
        sub="DataPit started from a simple complaint: sales data tools make it hard to see what you paid for. We built the credit ledger first and the search product around it, so every charge is a row you can read."
        aside={FILM && <FilmPlayer film={FILM} priority />}
      />

      <Section>
        <h2 className="text-section text-text">What we actually believe</h2>
        <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-12">
          {PRINCIPLES.map((principle) => (
            <div key={principle.title} className="border-t-2 border-primary pt-5">
              <h3 className="text-card text-text">{principle.title}</h3>
              <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-text-muted">
                {principle.desc}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <SectionHeading
            eyebrow="The facts"
            title={
              <>
                DataPit <span className="whitespace-nowrap">at a glance</span>
              </>
            }
          />
          {/* The same facts, word for word, as llms-full.txt (data/facts.js). */}
          <dl className="divide-y divide-border border-y border-border">
            {glanceFacts().map((fact) => (
              <div
                key={fact.label}
                className="grid gap-1 py-5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-8"
              >
                <dt className="text-base font-semibold text-text">{fact.label}</dt>
                <dd className="max-w-[68ch] break-words text-base leading-relaxed text-text-muted">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section className="pb-6 sm:pb-8 lg:pb-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)] lg:items-end lg:gap-16">
          <SectionHeading
            eyebrow="Where we're headed"
            title="The core is live today. The rest ships in the order our users ask for it."
          />
          <p className="max-w-[60ch] text-base leading-relaxed text-text-muted">
            DataPit is early. Search, reveal, lists, CSV export, the Chrome extension and a credit
            ledger you can see are live now.{' '}
            {LIVE.sequenceSending
              ? 'Email sequences are live on paid plans too.'
              : 'The sequence builder is in place, and sending switches on once email delivery is set up.'}{' '}
            CRM sync is on the roadmap.
          </p>
        </div>
      </Section>

      <CtaBand title="Come see it for yourself." />
    </>
  );
}
