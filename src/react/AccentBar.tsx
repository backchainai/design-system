import { cx } from '../internal/cx';

export interface AccentBarProps {
  /** `wide` renders the longer 5rem rule; default is 3rem. */
  width?: 'default' | 'wide';
  /** Additional class names. */
  className?: string;
}

/**
 * The coral horizontal rule used beneath headings and hero titles. A short
 * decorative accent (2px tall) in the brand coral.
 */
export function AccentBar({ width = 'default', className }: AccentBarProps) {
  return (
    <span
      className={cx('ck-accent-bar', width === 'wide' && 'ck-accent-bar--wide', className)}
      aria-hidden="true"
    />
  );
}
