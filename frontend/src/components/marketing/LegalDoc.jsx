import { PageHero } from './PageHero.jsx';
import { Section } from './Section.jsx';
import { TEXT_LINK } from './textLink.js';

/**
 * A legal page: the title with its date, a note on what the document is, and
 * the numbered sections as plain running text. LegalSections go inside.
 */
export function LegalDoc({ title, updated, children }) {
  return (
    <>
      <PageHero eyebrow="Document" title={title} note={`Last updated ${updated}`} width="content" />
      <Section width="content" spacing="sm">
        <p className="max-w-[44rem] rounded-lg bg-surface-tint px-5 py-4 text-[15px] leading-relaxed text-text sm:px-6 sm:py-5">
          This describes how DataPit actually handles data today, in plain language, and we keep it
          current as the product changes. It hasn&apos;t been reviewed by outside counsel, so if you
          need a formal legal review for your own compliance purposes,{' '}
          <a href="/contact" className={TEXT_LINK}>
            contact us
          </a>{' '}
          and we&apos;ll work with you directly.
        </p>
        <div className="mt-10 sm:mt-14">{children}</div>
      </Section>
    </>
  );
}

/** One numbered section: heading on the left on wide screens, text on the right. */
export function LegalSection({ title, children }) {
  return (
    <section className="grid grid-cols-1 gap-3 border-t border-border py-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-12 md:py-10">
      <h2 className="text-card text-text">{title}</h2>
      <div className="max-w-[36rem] text-base leading-[1.7] text-text-muted [&>p]:mb-4 [&>p:last-child]:mb-0">
        {children}
      </div>
    </section>
  );
}
