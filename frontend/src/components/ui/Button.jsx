import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from './cn.js';

// One button, in the app and on the marketing site. `variant` encodes the
// decision in docs/UX-ROADMAP.md §3:
//   hero      — the single most important action per screen (Create X,
//               Upgrade). Same solid violet as primary, in the heading font.
//   primary   — solid violet; the default "do the thing" button.
//   secondary — outlined, neutral. Most actions should be this.
//   ghost     — no border; toolbars, icon buttons, table-row actions.
//   danger    — destructive; outlined red until hovered.
// Marketing pages use the `xl` size (44px, Montserrat). Inside `.theme-plum`
// the same variants resolve to the light-violet-on-plum colors by themselves.
// `to` renders a router Link with identical styling; `href` an <a>.
const VARIANTS = {
  hero: 'bg-primary font-heading text-on-primary hover:bg-primary-hover',
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary:
    'border border-control-border/70 bg-surface-elevated text-text hover:border-control-border hover:bg-surface-hover',
  ghost: 'text-text-muted hover:bg-surface-hover hover:text-text',
  danger: 'border border-danger/50 text-danger hover:bg-danger/10',
};

const SIZES = {
  xs: 'h-7 gap-1 px-2 text-xs',
  sm: 'h-8 gap-1.5 px-2.5 text-xs',
  md: 'h-9 gap-2 px-3.5 text-sm',
  lg: 'h-10 gap-2 px-4 text-sm',
  xl: 'min-h-[44px] gap-2 px-5 py-2.5 font-heading text-[15px] leading-5',
};

const ICON_ONLY_SIZES = {
  xs: 'h-7 w-7',
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
  xl: 'h-11 w-11',
};

export const Button = forwardRef(function Button(
  {
    variant = 'secondary',
    size = 'md',
    icon: Icon,
    iconRight: IconRight,
    iconOnly = false,
    loading = false,
    className,
    children,
    to,
    href,
    type = 'button',
    disabled,
    ...rest
  },
  ref,
) {
  const classes = cn(
    'inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-md font-semibold transition-[background-color,border-color,color] duration-150 ease-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    iconOnly ? ICON_ONLY_SIZES[size] : SIZES[size],
    className,
  );
  const iconClass = size === 'xl' || size === 'lg' || size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const content = (
    <>
      {loading ? (
        <Loader2 className={cn(iconClass, 'animate-spin')} aria-hidden="true" />
      ) : (
        Icon && <Icon className={iconClass} aria-hidden="true" />
      )}
      {!iconOnly && children}
      {IconRight && !loading && <IconRight className={iconClass} aria-hidden="true" />}
    </>
  );

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} aria-disabled={disabled || undefined} {...rest}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button ref={ref} type={type} className={classes} disabled={disabled || loading} {...rest}>
      {content}
    </button>
  );
});
