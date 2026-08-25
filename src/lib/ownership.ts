const OWNERSHIP_COLORS: Record<string, string> = {
  'Investor Owned': 'var(--color-accent)',
  Municipal: 'var(--color-pipeline-fill)',
  Cooperative: 'var(--color-pipeline-reconnect)',
  Other: 'var(--color-neutral-bar)',
};

export function ownershipSwatchColor(ownership: string): string {
  return OWNERSHIP_COLORS[ownership] ?? 'var(--color-neutral-bar)';
}
