/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  // `dark:` follows the same rules as the tokens in index.css: the OS
  // preference unless the reader picked a theme, and their pick either way.
  darkMode: [
    'variant',
    [
      '@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) & }',
      '[data-theme="dark"] &',
    ],
  ],
  theme: {
    extend: {
      fontFamily: {
        // Inter for body copy, forms and tables; Montserrat for headings and
        // marketing buttons (font-heading, applied to h1–h4 in index.css).
        sans: ['Inter Variable', 'Inter', 'system-ui', 'Arial', 'sans-serif'],
        heading: ['Montserrat Variable', 'Montserrat', 'Avenir Next', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      // Marketing type scale: Montserrat, sentence case, fluid.
      fontSize: {
        hero: [
          'clamp(2.25rem, 1.5rem + 3.2vw, 4rem)',
          { lineHeight: '1.08', letterSpacing: '-0.025em', fontWeight: '700' },
        ],
        page: [
          'clamp(2.25rem, 1.7rem + 2.2vw, 3.25rem)',
          { lineHeight: '1.12', letterSpacing: '-0.02em', fontWeight: '700' },
        ],
        section: [
          'clamp(1.75rem, 1.35rem + 1.7vw, 2.75rem)',
          { lineHeight: '1.18', letterSpacing: '-0.015em', fontWeight: '600' },
        ],
        card: [
          'clamp(1.125rem, 1.05rem + 0.35vw, 1.375rem)',
          { lineHeight: '1.35', letterSpacing: '-0.005em', fontWeight: '600' },
        ],
        lead: ['clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem)', { lineHeight: '1.65' }],
      },
      colors: {
        indigo: {
          DEFAULT: '#440066',
          2: '#610091',
        },
        violet: {
          royal: '#7c00ba',
          dark: '#9400de',
          x11: '#aa00ff',
        },
        magenta: {
          hyper: '#be3dff',
        },
        mauve: {
          DEFAULT: '#dd99ff',
          magic: '#cf70ff',
          2: '#e7b3ff',
        },
        neon: {
          violet: '#c552ff',
        },
        // Named brand colors (docs/DESIGN.md, the press page). Interface code
        // uses the semantic tokens below instead.
        white: '#ffffff',
        plum: '#250031',
        lavender: '#f5edfc',
        'pale-border': '#e6ddeb',
        ink: {
          950: '#110019',
          900: '#180022',
          800: '#250031',
          700: '#3a2442',
          600: '#5b4963',
          500: '#75647c',
          300: '#baafc0',
          200: '#d9d1dd',
          100: '#eee9f1',
          50: '#faf7fb',
        },
        // Semantic tokens come from index.css as RGB triplets so Tailwind's
        // opacity modifiers (bg-primary/10, ring-focus/25) work — a bare
        // var(--hex) color can't take one and the class is silently dropped.
        bg: 'rgb(var(--dp-bg-rgb) / <alpha-value>)',
        surface: 'rgb(var(--dp-surface-rgb) / <alpha-value>)',
        'surface-tint': 'rgb(var(--dp-surface-tint-rgb) / <alpha-value>)',
        'surface-elevated': 'rgb(var(--dp-surface-elevated-rgb) / <alpha-value>)',
        'surface-hover': 'rgb(var(--dp-surface-hover-rgb) / <alpha-value>)',
        'surface-sunken': 'rgb(var(--dp-surface-sunken-rgb) / <alpha-value>)',
        text: 'rgb(var(--dp-text-rgb) / <alpha-value>)',
        'text-muted': 'rgb(var(--dp-text-muted-rgb) / <alpha-value>)',
        border: 'rgb(var(--dp-border-rgb) / <alpha-value>)',
        // Outlines a control can't do without (inputs, checkboxes, outlined
        // buttons): 3:1 against every surface, unlike the quieter `border`.
        'control-border': 'rgb(var(--dp-control-border-rgb) / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(var(--dp-primary-rgb) / <alpha-value>)',
          hover: 'rgb(var(--dp-primary-hover-rgb) / <alpha-value>)',
        },
        // Text and icons on a `primary` fill: white in light mode, ink in
        // dark mode, where primary is a light violet. Never text-white.
        'on-primary': 'rgb(var(--dp-on-primary-rgb) / <alpha-value>)',
        accent: 'rgb(var(--dp-accent-rgb) / <alpha-value>)',
        focus: 'rgb(var(--dp-focus-rgb) / <alpha-value>)',
        success: 'rgb(var(--dp-success-rgb) / <alpha-value>)',
        warning: 'rgb(var(--dp-warning-rgb) / <alpha-value>)',
        danger: 'rgb(var(--dp-danger-rgb) / <alpha-value>)',
      },
      backgroundImage: {
        // Approved artwork only (the press kit's sample), never interface.
        'gradient-brand': 'var(--dp-gradient-brand)',
      },
      // Token-driven (see index.css) so the in-app shell can run tighter
      // corners than the marketing site via a scoped CSS-variable override.
      borderRadius: {
        sm: 'var(--dp-radius-sm)',
        md: 'var(--dp-radius-md)',
        lg: 'var(--dp-radius-lg)',
        xl: 'var(--dp-radius-xl)',
      },
      boxShadow: {
        dp: '0 1px 2px rgba(24, 0, 34, 0.05), 0 2px 8px rgba(24, 0, 34, 0.04)',
        'dp-md': '0 2px 4px rgba(24, 0, 34, 0.04), 0 12px 32px rgba(24, 0, 34, 0.10)',
      },
      maxWidth: {
        page: '1280px',
      },
      transitionTimingFunction: {
        brand: 'cubic-bezier(.2,.8,.2,1)',
      },
    },
  },
  plugins: [],
};
