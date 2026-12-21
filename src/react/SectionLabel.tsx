import { cx } from '../internal/cx';
import { AccentBar } from './AccentBar';

export interface SectionLabelProps {
  /** Uppercase eyebrow text shown above the accent bar (e.g. "Featured Project"). */
  eyebrow?: string;
  /** Hide the coral accent bar (shows the eyebrow alone). */
  hideBar?: boolean;
  /** Additional class names. */
  className?: string;
}

/**
 * Section eyebrow + coral accent bar, used to label a content section. Renders
 * an uppercase tracked-out eyebrow above the brand accent rule. Either part can
 * stand alone (omit `eyebrow`, or set `hideBar`).
 */
export function SectionLabel({ eyebrow, hideBar = false, className }: SectionLabelProps) {
  return (
    <div className={cx('ck-section-label', className)}>
      {eyebrow && <span className="ck-section-label__eyebrow">{eyebrow}</span>}
      {!hideBar && <AccentBar />}
    </div>
  );
}
