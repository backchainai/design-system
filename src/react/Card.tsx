import type { ReactNode } from 'react';
import { cx } from '../internal/cx';

export interface CardProps {
  /**
   * `default` is a flat surface with a hairline border, `elevated`
   * adds a hover lift and brighter border, `bordered` uses a solid gray border.
   */
  variant?: 'default' | 'elevated' | 'bordered';
  /** Additional class names. */
  className?: string;
  /** Card contents. */
  children: ReactNode;
}

/**
 * Flat content container: a surface with a hairline
 * border and no drop shadow (shadows are reserved for floating UI).
 * The `elevated` variant raises its border alpha and lifts slightly on hover.
 */
export function Card({ variant = 'default', className, children }: CardProps) {
  const variantClass =
    variant === 'elevated'
      ? 'ck-card--elevated'
      : variant === 'bordered'
        ? 'ck-card--bordered'
        : '';
  return <div className={cx('ck-card', variantClass, className)}>{children}</div>;
}
