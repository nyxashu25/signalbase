import { Section, SectionHeading } from './Section.jsx';

/**
 * Questions and answers, all visible: each question is its own h3 with the
 * answer right under it, the shape answer engines lift passages from. Items
 * come from data/faqs.js, which also feeds the page's FAQPage structured
 * data, so what's shown and what's marked up stay identical.
 */
export function FaqSection({
  eyebrow,
  title = 'Frequently asked questions',
  items,
  tone = 'mist',
}) {
  return (
    <Section tone={tone}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          className="lg:sticky lg:top-24 lg:self-start"
        />
        <div className="divide-y divide-border border-y border-border">
          {items.map((item) => (
            <div key={item.q} className="py-6">
              <h3 className="text-card text-text">{item.q}</h3>
              <p className="mt-2 max-w-[68ch] text-base leading-relaxed text-text-muted">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
