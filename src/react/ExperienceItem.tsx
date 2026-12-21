import { cx } from '../internal/cx';
import { StyledList } from './StyledList';

export interface ExperienceItemProps {
  /** Company or organization name. */
  company: string;
  /** Role / title held. */
  role: string;
  /** Date range, e.g. "2021 — Present". */
  dates: string;
  /** Bullet outcomes / accomplishments. */
  outcomes: string[];
  /** Mark as the current role: a filled coral timeline dot. */
  current?: boolean;
  /** Hide the connecting timeline line (last item in a list). */
  isLast?: boolean;
}

/**
 * Timeline entry for a career history: a coral-or-muted dot and connecting line
 * on the left, the company and date range, the role, and a coral-bulleted list
 * of outcomes. The current role gets a filled coral dot.
 */
export function ExperienceItem({
  company,
  role,
  dates,
  outcomes,
  current = false,
  isLast = false,
}: ExperienceItemProps) {
  return (
    <div className="ck-experience-item">
      <span
        className={cx('ck-experience-item__dot', current && 'ck-experience-item__dot--current')}
        aria-hidden="true"
      />
      {!isLast && <span className="ck-experience-item__line" aria-hidden="true" />}
      <div className="ck-experience-item__head">
        <h3 className="ck-experience-item__company">{company}</h3>
        <span className="ck-experience-item__dates">{dates}</span>
      </div>
      <p className="ck-experience-item__role">{role}</p>
      {outcomes.length > 0 && <StyledList items={outcomes} />}
    </div>
  );
}
