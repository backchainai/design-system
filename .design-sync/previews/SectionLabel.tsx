import { SectionLabel } from '@backchain/design-system';

export const WithEyebrow = () => (
  <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
    <SectionLabel eyebrow="Featured Project" />
    <h2 style={{ fontSize: 'var(--text-h2)' }}>Adoption analytics for animal shelters</h2>
  </div>
);

export const EyebrowOnly = () => (
  <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
    <SectionLabel eyebrow="Services" hideBar />
    <h2 style={{ fontSize: 'var(--text-h2)' }}>How we work with your team</h2>
  </div>
);
