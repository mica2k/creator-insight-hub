interface StatusBadgeProps {
  status: 'growing' | 'stable' | 'declining';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    growing: { label: 'Growing', className: 'pbi-badge-growing', dot: '🟢' },
    stable: { label: 'Stable', className: 'pbi-badge-stable', dot: '🟡' },
    declining: { label: 'Declining', className: 'pbi-badge-declining', dot: '🔴' },
  };

  const c = config[status];
  return <span className={c.className}>{c.dot} {c.label}</span>;
}
