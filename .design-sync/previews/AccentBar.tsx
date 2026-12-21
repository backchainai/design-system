import { AccentBar } from '@backchain/design-system';

export const BeneathHeading = () => (
  <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
    <h2 style={{ fontSize: 'var(--text-h2)' }}>Discover Where AI Works</h2>
    <AccentBar />
  </div>
);

export const Wide = () => (
  <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
    <h2 style={{ fontSize: 'var(--text-h2)' }}>Selected Work</h2>
    <AccentBar width="wide" />
  </div>
);
