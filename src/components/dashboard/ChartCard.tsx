import { ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function ChartCard({ title, children, className = '' }: ChartCardProps) {
  return (
    <div className={`pbi-card animate-fade-in ${className}`}>
      <div className="pbi-card-header">{title}</div>
      <div className="p-4">
        {children}
      </div>
    </div>
  );
}
