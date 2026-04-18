import { useState, useEffect, ReactNode } from 'react';
import { Menu } from 'lucide-react';
import { DashboardSidebar } from './DashboardSidebar';
import { FilterBar } from './FilterBar';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [editMode, setEditMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'e' && !e.ctrlKey && !e.metaKey && !(e.target instanceof HTMLInputElement)) {
        setEditMode(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="min-h-screen flex w-full">
      <DashboardSidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="md:hidden h-14 flex items-center justify-between px-4 border-b border-border bg-card sticky top-0 z-30">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-2 rounded hover:bg-secondary text-foreground"
            aria-label="Ouvrir le menu"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-primary-foreground" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
            </div>
            <span className="text-sm font-bold text-foreground tracking-tight">
              Stream<span className="text-primary">Box</span>
            </span>
          </div>
          <div className="w-9" />
        </div>

        <FilterBar editMode={editMode} onToggleEditMode={() => setEditMode(!editMode)} />
        <main className="flex-1 overflow-auto p-3 md:p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
