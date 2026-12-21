import type { ReactNode, MouseEventHandler } from 'react';
import { cx } from '../internal/cx';

export interface ButtonProps {
  /** Visual style. `primary` is the coral-deep CTA, `secondary` is outlined, `ghost` is text-only. */
  variant?: 'primary' | 'secondary' | 'ghost';
  /** When set, render as an anchor linking to this URL instead of a `<button>`. */
  href?: string;
  /** Anchor target (only used with `href`), e.g. `_blank`. */
  target?: string;
  /** Disable the control. */
  disabled?: boolean;
  /** Click handler (button mode). */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Additional class names. */
  className?: string;
  /** Button label or content. */
  children: ReactNode;
}

/**
 * Primary call-to-action button. The `primary`
 * variant is the coral-deep filled CTA that lifts on hover; `secondary` is a
 * outlined button; `ghost` is text-only. Renders an `<a>` when `href` is
 * provided, otherwise a `<button>`.
 */
export function Button({
  variant = 'primary',
  href,
  target,
  disabled = false,
  onClick,
  className,
  children,
}: ButtonProps) {
  const classes = cx('ck-btn', `ck-btn--${variant}`, className);

  if (href) {
    return (
      <a
        className={classes}
        href={href}
        target={target}
        rel={target === '_blank' ? 'noopener noreferrer' : undefined}
        aria-disabled={disabled || undefined}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <button className={classes} type="button" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
