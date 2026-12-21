export interface SocialLink {
  /** Accessible label, e.g. "LinkedIn". */
  label: string;
  /** Destination URL. */
  href: string;
}

export interface SiteFooterProps {
  /** Name / wordmark. */
  brand: string;
  /** Tagline beneath the name. */
  tagline?: string;
  /** Social / external links shown at the right. */
  links?: SocialLink[];
  /** Copyright year; defaults to a fixed recent year for static rendering. */
  year?: number;
}

/**
 * Site footer on the deep canvas band: the wordmark and tagline on the
 * left, social links on the right, and a centered copyright line beneath.
 */
export function SiteFooter({
  brand,
  tagline,
  links = [],
  year = 2026,
}: SiteFooterProps) {
  return (
    <footer className="ck-site-footer">
      <div className="ck-site-footer__inner">
        <div className="ck-site-footer__top">
          <div>
            <p className="ck-site-footer__name">{brand}</p>
            {tagline && <p className="ck-site-footer__tagline">{tagline}</p>}
          </div>
          {links.length > 0 && (
            <div className="ck-site-footer__social">
              {links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
        <p className="ck-site-footer__copyright">
          © {year} {brand}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
