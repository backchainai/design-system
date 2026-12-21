import { Card } from './Card';
import { StyledList } from './StyledList';

export interface ServiceCardProps {
  /** Service title. */
  title: string;
  /** One- or two-sentence description. */
  description: string;
  /** Optional bullet list of what the service includes. */
  items?: string[];
}

/**
 * Service offering card: an elevated flat card with a coral left border, a
 * title, a description, and an optional coral-bulleted list of inclusions.
 * Used on the services/contact pages.
 */
export function ServiceCard({ title, description, items = [] }: ServiceCardProps) {
  return (
    <Card variant="elevated" className="ck-service-card">
      <div className="ck-service-card__body">
        <h3 className="ck-service-card__title">{title}</h3>
        <p className="ck-service-card__description">{description}</p>
        {items.length > 0 && <StyledList items={items} />}
      </div>
    </Card>
  );
}
