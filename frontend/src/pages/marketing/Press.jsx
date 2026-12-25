import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Download } from 'lucide-react';
import { FilmPlayer } from '../../components/marketing/FilmPlayer.jsx';
import { PageHero } from '../../components/marketing/PageHero.jsx';
import { Container } from '../../components/marketing/Section.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { cn } from '../../components/ui/cn.js';
import {
  BOILERPLATE_MEDIUM,
  BOILERPLATE_SHORT,
  DATAPIT_SUMMARY,
  PROFILES,
  glanceFacts,
} from '../../data/facts.js';
import { filmById } from '../../data/films.js';
import { PLANS } from '../../data/plans.js';
import { TEXT_LINK } from '../../components/marketing/textLink.js';

const FILM = filmById('press');

// The company description in three lengths (data/facts.js), so a writer can
// paste whichever fits and every profile reads the same.
const BOILERPLATES = [
  { label: 'One line', text: DATAPIT_SUMMARY },
  { label: 'About 50 words', text: BOILERPLATE_SHORT },
  { label: 'About 100 words', text: BOILERPLATE_MEDIUM },
];

// PNGs are rendered by scripts/press-assets.mjs into public/press/; the SVGs
// are the originals in public/logos/. `ground` is the preview tile's
// background, the kind of surface the file is made for.
const LOGOS = [
  {
    name: 'Mark',
    use: 'Avatars, social profiles and app icons. Transparent background.',
    preview: '/press/datapit-mark-400.png',
    ground: 'light',
    square: true,
    files: [
      { label: 'PNG 400×400', href: '/press/datapit-mark-400.png' },
      { label: 'PNG 1024×1024', href: '/press/datapit-mark-1024.png' },
      { label: 'SVG', href: '/logos/datapit-mark.svg' },
    ],
  },
  {
    name: 'Mark on dark',
    use: 'Profile pictures that need a solid background.',
    preview: '/press/datapit-mark-on-dark-400.png',
    ground: 'dark',
    square: true,
    files: [
      { label: 'PNG 400×400', href: '/press/datapit-mark-on-dark-400.png' },
      { label: 'PNG 1024×1024', href: '/press/datapit-mark-on-dark-1024.png' },
    ],
  },
  {
    name: 'Logo for light backgrounds',
    use: 'White or pale backgrounds. Transparent background.',
    preview: '/press/datapit-logo-light.png',
    ground: 'light',
    files: [
      { label: 'PNG, 1200 px wide', href: '/press/datapit-logo-light.png' },
      { label: 'SVG', href: '/logos/datapit-logo-light.svg' },
    ],
  },
  {
    name: 'Logo for dark backgrounds',
    use: 'Dark or deep purple backgrounds. Transparent background.',
    preview: '/press/datapit-logo-dark.png',
    ground: 'dark',
    files: [
      { label: 'PNG, 1200 px wide', href: '/press/datapit-logo-dark.png' },
      { label: 'SVG', href: '/logos/datapit-logo-dark.svg' },
    ],
  },
  {
    name: 'One-color marks',
    use: 'Print, embossing and single-color layouts.',
    preview: '/logos/datapit-mark-ink.svg',
    ground: 'light',
    square: true,
    files: [
      { label: 'SVG, ink', href: '/logos/datapit-mark-ink.svg' },
      { label: 'SVG, white', href: '/logos/datapit-mark-white.svg' },
    ],
  },
];

const BASIC = PLANS.find((p) => p.key === 'BASIC');

const IMAGES = [
  {
    name: 'Pricing',
    href: '/press/datapit-gallery-pricing.png',
    alt: `DataPit pricing: ${BASIC.block.paidSeats + BASIC.block.freeSeats} seats for $${BASIC.price} a month, with all ${PLANS.length} plans and their monthly credits.`,
  },
  {
    name: 'How DataPit works',
    href: '/press/datapit-gallery-workspace.png',
    alt: 'How DataPit works: search people and companies, reveal work emails, build lists and use the Chrome extension.',
  },
];

// The brand palette, as defined in tailwind.config.js (a test checks they
// still match). Names and roles follow docs/DESIGN.md.
const COLORS = [
  { name: 'Signature violet', hex: '#7C00BA', role: 'Primary actions and links' },
  { name: 'Electric violet', hex: '#AA00FF', role: 'Small highlights' },
  { name: 'Deep plum', hex: '#250031', role: 'Dark sections' },
  { name: 'Lavender mist', hex: '#F5EDFC', role: 'Soft backgrounds' },
  { name: 'White', hex: '#FFFFFF', role: 'Main background' },
  { name: 'Dark ink', hex: '#180022', role: 'Text' },
  { name: 'Muted plum', hex: '#5B4963', role: 'Secondary text' },
  { name: 'Pale border', hex: '#E6DDEB', role: 'Borders and dividers' },
];

// The typefaces. `sample` sets each name in its own face.
const TYPEFACES = [
  {
    name: 'Montserrat',
    href: 'https://fonts.google.com/specimen/Montserrat',
    sample: 'font-heading font-bold tracking-tight',
    use: 'Headings, in sentence case. Bold (700) for the largest and SemiBold (600) for the rest.',
  },
  {
    name: 'Inter',
    href: 'https://fonts.google.com/specimen/Inter',
    sample: 'font-sans font-medium',
    use: 'Body text and the interface. Regular (400) and Medium (500).',
  },
];

// Fixed in both themes: each logo file is made for one kind of background.
const GROUND = {
  light: 'bg-white',
  dark: 'bg-ink-950',
};

const cardClass = 'overflow-hidden rounded-lg border border-border bg-surface-elevated';
const bodyClass = 'max-w-[68ch] text-pretty text-base leading-relaxed text-text-muted';

function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable: the text is on the page to select by hand.
    }
  }
  return (
    <Button
      onClick={copy}
      icon={copied ? Check : Copy}
      size="lg"
      className="min-h-[44px]"
      aria-label={`Copy the ${label.toLowerCase()} description`}
    >
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </Button>
  );
}

/** One part of the kit: its heading on the left, the material on the right. */
function KitSection({ id, title, children }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 border-t border-border py-12 first:border-t-0 sm:py-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16"
    >
      <h2 id={id} className="scroll-mt-4 text-section text-text">
        {title}
      </h2>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </section>
  );
}

function FileLinks({ name, files }) {
  return (
    <ul className="divide-y divide-border border-t border-border">
      {files.map((file) => (
        <li key={file.href}>
          <a
            href={file.href}
            download
            aria-label={`Download ${name}, ${file.label}`}
            className="flex min-h-[44px] items-center justify-between gap-3 px-5 py-2 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-hover focus-visible:-outline-offset-2"
          >
            {file.label}
            <Download className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * The press kit: DataPit described in three lengths, the facts at a glance,
 * logo and image downloads, brand colors and type, profiles and a contact.
 * Every fact comes from data/facts.js, so it matches the rest of the site
 * and llms.txt word for word.
 */
export function Press() {
  return (
    <>
      <PageHero
        eyebrow="Press kit"
        title="DataPit press kit."
        sub="Logos, product images, key facts and ready-to-use descriptions of DataPit. You're welcome to use all of it when you write about us."
        aside={FILM && <FilmPlayer film={FILM} priority />}
      />

      <Container className="py-4 sm:py-6">
        <KitSection id="about-datapit" title="About DataPit">
          <p className={bodyClass}>Three lengths of the same description. Use whichever fits.</p>
          <div className="flex flex-col gap-4">
            {BOILERPLATES.map((b) => (
              <figure key={b.label} className={cn(cardClass, 'p-5 sm:p-6')}>
                <figcaption className="flex items-center justify-between gap-4">
                  <span className="text-[15px] font-semibold text-text">{b.label}</span>
                  <CopyButton text={b.text} label={b.label} />
                </figcaption>
                <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-text">{b.text}</p>
              </figure>
            ))}
          </div>
        </KitSection>

        <KitSection
          id="at-a-glance"
          title={
            <>
              DataPit <span className="whitespace-nowrap">at a glance</span>
            </>
          }
        >
          {/* The same facts, word for word, as the About page and llms-full.txt. */}
          <dl className="divide-y divide-border border-t border-border">
            {glanceFacts().map((fact) => (
              <div
                key={fact.label}
                className="grid gap-1 py-5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-8"
              >
                <dt className="text-base font-semibold text-text">{fact.label}</dt>
                <dd className={cn(bodyClass, 'break-words')}>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </KitSection>

        <KitSection id="logos" title="Logos">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {LOGOS.map((logo, i) => {
              // With an odd number of logos the last one takes the whole row,
              // its preview beside its files.
              const wide = LOGOS.length % 2 === 1 && i === LOGOS.length - 1;
              return (
                <li
                  key={logo.name}
                  className={cn(
                    cardClass,
                    'flex flex-col',
                    wide && 'sm:col-span-2 sm:grid sm:grid-cols-2',
                  )}
                >
                  <div
                    className={cn(
                      'flex min-h-[176px] items-center justify-center p-6',
                      GROUND[logo.ground],
                    )}
                  >
                    <img
                      src={logo.preview}
                      alt={`${logo.name} preview`}
                      loading="lazy"
                      className={
                        logo.square ? 'h-28 w-28 object-contain' : 'max-h-24 w-full object-contain'
                      }
                    />
                  </div>
                  <div
                    className={cn(
                      'flex flex-1 flex-col justify-between border-t border-border',
                      wide && 'sm:border-l sm:border-t-0',
                    )}
                  >
                    <div className="p-5">
                      <h3 className="text-card text-text">{logo.name}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-text-muted">
                        {logo.use}
                      </p>
                    </div>
                    <FileLinks name={logo.name} files={logo.files} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className={bodyClass}>
            Use the logo as supplied: don&apos;t recolor parts of it, stretch it, rotate it or add
            effects, and leave clear space around it about as wide as the mark&apos;s tallest bar.
            The SVG logos set their text in Montserrat; if you don&apos;t have it installed, use the
            PNGs.
          </p>
        </KitSection>

        <KitSection id="product-images" title="Product images">
          <p className={bodyClass}>
            1270×760 PNGs, the size Product Hunt recommends for gallery images.
          </p>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {IMAGES.map((image) => (
              <li key={image.href} className={cardClass}>
                <div className="bg-surface p-4">
                  <img
                    src={image.href}
                    alt={image.alt}
                    width="1270"
                    height="760"
                    loading="lazy"
                    className="aspect-[1270/760] h-auto w-full rounded-sm border border-border object-cover"
                  />
                </div>
                <h3 className="border-t border-border p-5 text-card text-text">{image.name}</h3>
                <FileLinks
                  name={image.name}
                  files={[{ label: 'PNG 1270×760', href: image.href }]}
                />
              </li>
            ))}
          </ul>
        </KitSection>

        <KitSection id="brand" title="Colors and type">
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {COLORS.map((color) => (
              <li key={color.hex} className={cardClass}>
                <span
                  aria-hidden="true"
                  className="block h-20 border-b border-border"
                  style={{ background: color.hex }}
                />
                <div className="p-4">
                  <p className="text-[15px] font-semibold text-text">{color.name}</p>
                  <p className="mt-0.5 font-mono text-sm text-text-muted">{color.hex}</p>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">{color.role}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3">
            <span aria-hidden="true" className="h-10 w-full rounded-md bg-gradient-brand" />
            <p className={bodyClass}>
              The brand gradient runs from dark purple (#610091) through signature violet, electric
              violet and hyper magenta (#BE3DFF) to soft violet (#CF70FF). It is for approved
              artwork only.
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {TYPEFACES.map((face) => (
              <li key={face.name} className={cn(cardClass, 'p-5 sm:p-6')}>
                <p className={cn('text-[2rem] leading-tight text-text', face.sample)}>
                  <a
                    href={face.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
                  >
                    {face.name}
                  </a>
                </p>
                <p className="mt-3 text-pretty text-[15px] leading-relaxed text-text-muted">
                  {face.use}
                </p>
              </li>
            ))}
          </ul>
          <p className={bodyClass}>Both typefaces are free on Google Fonts.</p>
        </KitSection>

        <KitSection id="profiles" title="Profiles">
          {PROFILES.length ? (
            <ul className="flex flex-col gap-2 text-base">
              {PROFILES.map((profile) => (
                <li key={profile.url}>
                  <a
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className={TEXT_LINK}
                  >
                    DataPit on {profile.name}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className={bodyClass}>
              DataPit&apos;s official profiles on other sites will be listed here once they&apos;re
              live.
            </p>
          )}
        </KitSection>

        <KitSection id="press-contact" title="Press contact">
          <p className={bodyClass}>
            For interviews, product questions or a fact check, write to us through the{' '}
            <Link to="/contact" className={TEXT_LINK}>
              contact page
            </Link>{' '}
            and mention your publication.
          </p>
        </KitSection>
      </Container>
    </>
  );
}
