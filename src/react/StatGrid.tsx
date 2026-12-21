import { cx } from '../internal/cx';

export interface StatProps {
  /** The headline figure, e.g. "4" or "$2.3M". */
  value: string;
  /** Short caption describing the figure. */
  label: string;
  /** Additional class names. */
  className?: string;
}

/**
 * A single metric card with a coral top bar: a large figure over a muted
 * caption. Used to surface outcomes and credentials.
 */
export function Stat({ value, label, className }: StatProps) {
  return (
    <div className={cx('ck-stat', className)}>
      <div className="ck-stat__value">{value}</div>
      <div className="ck-stat__label">{label}</div>
    </div>
  );
}

export interface StatGridProps {
  /** The metrics to display, each rendered as a coral-topped Stat card. */
  stats: StatProps[];
  /** Additional class names. */
  className?: string;
}

/**
 * Responsive grid of metric cards. Auto-fits columns at a 180px minimum and
 * renders one coral-topped Stat per entry — the outcomes/metrics block used
 * across the dark-brand site.
 */
export function StatGrid({ stats, className }: StatGridProps) {
  return (
    <div className={cx('ck-stat-grid', className)}>
      {stats.map((stat, i) => (
        <Stat key={i} value={stat.value} label={stat.label} />
      ))}
    </div>
  );
}
