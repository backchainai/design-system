import { cx } from '../internal/cx';
import { AccentBar } from './AccentBar';
import { Button } from './Button';

export interface HeroProps {
  /** The hero headline. */
  headline: string;
  /** Supporting line beneath the accent bar. */
  subheadline?: string;
  /** Use the larger display type size for the headline (landing pages). */
  display?: boolean;
  /** Call-to-action label. Renders a primary Button when paired with `ctaLink`. */
  ctaText?: string;
  /** Call-to-action destination. */
  ctaLink?: string;
  /** Additional class names. */
  className?: string;
}

/**
 * Full-width page hero: a canvas gradient band with a
 * headline, coral accent bar, muted subheadline, and an optional primary CTA.
 * The bottom edge carries a faint hairline separator.
 */
export function Hero({
  headline,
  subheadline,
  display = false,
  ctaText,
  ctaLink,
  className,
}: HeroProps) {
  return (
    <section className={cx('ck-hero', className)}>
      <div className="ck-hero__inner">
        <div className="ck-hero__content">
          <h1 className={cx('ck-hero__title', display && 'ck-hero__title--display')}>
            {headline}
          </h1>
          <AccentBar />
          {subheadline && <p className="ck-hero__subtitle">{subheadline}</p>}
          {ctaText && ctaLink && (
            <Button href={ctaLink} variant="primary">
              {ctaText}
            </Button>
          )}
        </div>
      </div>
      <div className="ck-hero__divider" aria-hidden="true" />
    </section>
  );
}
