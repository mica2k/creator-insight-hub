import { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string;
  delta?: number;
  deltaLabel?: string;
  icon?: ReactNode;
  accent?: boolean;
}

export function KpiCard({ label, value, delta, deltaLabel, icon, accent }: KpiCardProps) {
  return (
    <div className="pbi-card p-4 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <div className="pbi-kpi-label">{label}</div>
          <div className={`pbi-kpi mt-1 ${accent ? 'text-primary' : 'text-foreground'}`}>
            {value}
          </div>
          {delta !== undefined && (
            <div className={`flex items-center gap-1 mt-1.5 text-xs font-medium ${delta >= 0 ? 'text-success' : 'text-decline'}`}>
              {delta >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {delta >= 0 ? '+' : ''}{delta.toFixed(1)}%
              {deltaLabel && <span className="text-muted-foreground ml-1">{deltaLabel}</span>}
            </div>
          )}
        </div>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </div>
    </div>
  );
}
