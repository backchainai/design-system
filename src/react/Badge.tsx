import type { ReactNode } from 'react';
import { cx } from '../internal/cx';

export interface BadgeProps {
  /**
   * `default` is a muted pill on the foundation color (used for tech-stack
   * tags), `accent` is a filled coral pill, `outline` is a coral-outlined pill.
   */
  variant?: 'default' | 'accent' | 'outline';
  /** Additional class names. */
  className?: string;
  /** Badge label. */
  children: ReactNode;
}

/**
 * Small pill label for tags, statuses, and metadata. The `default` variant is
 * the muted tech-stack chip seen on project cards; `accent` and `outline` use
 * the coral brand color for emphasis.
 */
export function Badge({ variant = 'default', className, children }: BadgeProps) {
  return (
    <span className={cx('ck-badge', `ck-badge--${variant}`, className)}>{children}</span>
  );
}
