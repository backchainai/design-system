import type { ReactNode } from 'react';
import { cx } from '../internal/cx';

export interface StyledListProps {
  /** List entries. Each renders with a coral bullet marker. */
  items: ReactNode[];
  /** Additional class names. */
  className?: string;
}

/**
 * Unordered list with coral bullet markers and muted text — the bulleted detail
 * list used inside service cards, experience outcomes, and prose. Each item is
 * prefixed with a coral marker.
 */
export function StyledList({ items, className }: StyledListProps) {
  return (
    <ul className={cx('ck-list', className)}>
      {items.map((item, i) => (
        <li key={i} className="ck-list__item">
          <span className="ck-list__marker" aria-hidden="true">
            •
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
