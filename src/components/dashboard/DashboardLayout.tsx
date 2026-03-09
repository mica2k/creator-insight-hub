import { useState, useEffect, ReactNode } from 'react';
import { DashboardSidebar } from './DashboardSidebar';
import { FilterBar } from './FilterBar';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'e' && !e.ctrlKey && !e.metaKey && !(e.target instanceof HTMLInputElement)) {
        setEditMode(prev => !prev);
      }
      if (e.key === 'r' && !e.ctrlKey && !e.metaKey && !(e.target instanceof HTMLInputElement)) {
        // Reset filters placeholder
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="min-h-screen flex w-full">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <FilterBar editMode={editMode} onToggleEditMode={() => setEditMode(!editMode)} />
        <main className="flex-1 overflow-auto p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
