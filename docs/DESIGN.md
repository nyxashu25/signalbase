# DataPit web design: Intelligent Violet

How the website and the app look, and which pieces to build with. The tokens live in
`frontend/src/index.css` and are exposed as Tailwind classes in `frontend/tailwind.config.js`.

## Direction

Light first, professional, calm. About half of a marketing page is white, a fifth is lavender or
off-white, and one section (plus the footer) is deep plum. Violet marks actions and small accents.
Color surfaces are flat: no gradients, glow, glass, neon, parallax, 3D, tilt or scroll-triggered
reveals. Dark mode follows the visitor's system or their pick in the theme switch; it is never the
default look.

## Color

Use the semantic classes. Never hard-code a hex, and never use `text-white`, `bg-white`, `ink-*` or
`violet-*` for interface color: they don't follow the theme.

| Class | Use |
| --- | --- |
| `bg-bg`, `bg-surface`, `bg-surface-tint` | Page white, off-white, lavender |
| `bg-surface-elevated` | Cards, inputs, menus |
| `bg-surface-hover`, `bg-surface-sunken` | Hovered rows, wells and tracks |
| `text-text`, `text-text-muted` | All copy. Don't fade text with opacity |
| `border-border` | Hairlines, cards, dividers |
| `border-control-border` | Outlines a control needs to be recognised (inputs) |
| `bg-primary` + `text-on-primary` | Primary buttons. Always this pair: primary is a light violet in dark mode, so white text on it fails |
| `text-primary` | Links, eyebrows, small icons |
| `text-success`, `text-warning`, `text-danger` (and `bg-…/10`) | Status only, always with an icon or a word |
| `theme-plum` | The dark section. It re-points every token, so children keep using the classes above |

`accent` (#AA00FF) is for tiny decorative highlights only. `bg-gradient-brand` is for the press kit's
artwork sample only.

## Type

Montserrat (`font-heading`, applied to h1–h4 automatically) for headings and marketing buttons;
Inter for everything else; `font-mono` for e-mail addresses, patterns and IDs. Sentence case. No
all-caps, no wide tracking, no 800 weight: 700 for the h1, 600 for other headings and buttons, 400–500
for body.

`text-hero` (homepage h1), `text-page` (other h1s), `text-section` (h2), `text-card` (h3/card title),
`text-lead` (intro paragraph), then Tailwind's `text-base` and `text-sm`. These set size, line height,
tracking and weight together. Nothing on a marketing page is smaller than 13px.

## Layout

8px rhythm. Content is at most 1280px wide (`max-w-page`). Controls are at least 44px tall on
marketing and sign-in pages. Radii: `rounded-md` for controls (10px, 8px in the app), `rounded-lg` for
cards (14px, 12px in the app), `rounded-xl` for the largest panels. Cards have a thin border and no
shadow; `shadow-dp` and `shadow-dp-md` are for things that float (menus, dialogs, the product preview).

## Building blocks (`frontend/src/components/marketing/`)

- `MarketingFrame`: skip link, nav, `<main>`, footer. Pages render only their own sections.
- `PageHero`: the page's one h1. `eyebrow, title, sub, children (buttons), note, aside, breadcrumbs, size="home", tone, width`
- `Section`: a full-width band. `tone="white|mist|lavender|plum", width="page|content|text", spacing="md|sm|none"`
- `SectionHeading`: `eyebrow, title, sub, as, id`. `Eyebrow` and `Container` are exported too.
- `FeatureRow`: text beside a product visual. `eyebrow, title, desc, points, visual, flip`. `CheckList` for points.
- `FaqSection`: `eyebrow, title, items, tone`
- `CtaBand`: the closing plum panel. `title, sub, note, to, label, secondary`
- `ProductFrame`: the app window around a product preview. `path, label, decorative, children`. The previews'
  shared parts are in `previewParts.jsx`; sample people use `example.com` addresses.
- `FilmPlayer`: a page's video, with its captions and controls. `film, priority`. No film ever starts by itself or loads
  before the visitor presses play: until then there's only its still picture. `data/films.js` says which film belongs
  to which page; the site only builds once every film listed there is finished (`video/STUDIO.md`).
  The films are light in either theme, so the frame behind them and everything drawn over them (captions, play button,
  focus ring) have fixed colors. That is the one exception to the rule under Color.
- `FilmBand`: the same player as a section, with a heading beside it, for pages whose hero is already full.
  `film, title, sub, tone`
- `ContentArticle`: the template behind guides, comparisons and tools. `ArticleHero` adds breadcrumbs and the date.
- `textLink.js`: `TEXT_LINK`, the style of a link inside running text.
- `components/AuthScreen`: the card behind sign-in, password reset, invites and unsubscribe.
- `components/ui/Button`: `variant="hero"` for the one primary action, `secondary` for the rest, `size="xl"` on marketing pages.

Reference page: `frontend/src/pages/marketing/NotFound.jsx`.

## Motion

Color transitions of about 150ms on hover. Nothing on a public page plays by itself, the films included.

## Accessibility

WCAG 2.2 AA. Every token pairing passes 4.5:1 for text and 3:1 for control outlines. Focus is always
visible. Information is never carried by color alone.
