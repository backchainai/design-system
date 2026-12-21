import { cx } from '../internal/cx';

export interface NavItem {
  /** Link label. */
  label: string;
  /** Link destination. */
  href: string;
  /** Mark this item as the active page (coral underline). */
  active?: boolean;
}

export interface SiteHeaderProps {
  /** Wordmark / name shown at the left (links home). */
  brand: string;
  /** Destination for the brand wordmark. */
  brandHref?: string;
  /** Primary navigation items. */
  navItems?: NavItem[];
}

/**
 * Sticky site header: a translucent bar with a backdrop
 * blur, the wordmark on the left, and a horizontal nav on the right. The
 * active item carries a coral underline.
 */
export function SiteHeader({
  brand,
  brandHref = '/',
  navItems = [],
}: SiteHeaderProps) {
  return (
    <header className="ck-site-header">
      <nav className="ck-site-header__inner">
        <a className="ck-site-header__logo" href={brandHref}>
          {brand}
        </a>
        <ul className="ck-site-header__nav">
          {navItems.map((item) => (
            <li key={item.href}>
              <a
                className={cx(
                  'ck-site-header__link',
                  item.active && 'ck-site-header__link--active',
                )}
                href={item.href}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
