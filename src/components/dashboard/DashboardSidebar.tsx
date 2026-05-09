import { Home, User, BarChart3, Settings, ChevronLeft, ChevronRight, LogOut, Sparkles, Inbox, Ear, PieChart, DollarSign, Target, FileText, Calendar, Building2, ShieldCheck } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useIsMobile } from '@/hooks/use-mobile';
import { useUserRole } from '@/hooks/useUserRole';

const baseItems = [
  { title: 'Dashboard', url: '/dashboard', icon: Home },
  { title: 'Analytics', url: '/analytics', icon: PieChart },
  { title: 'ROI & Conversions', url: '/roi', icon: DollarSign },
  { title: 'Benchmark', url: '/benchmark', icon: Target },
  { title: 'Reporting', url: '/reporting', icon: FileText },
  { title: 'Inbox', url: '/inbox', icon: Inbox },
  { title: 'Listening', url: '/listening', icon: Ear },
  { title: 'Tendances IA', url: '/trends', icon: Sparkles },
  { title: 'Rendez-vous', url: '/booking', icon: Calendar },
  { title: 'Paramètres', url: '/settings', icon: Settings },
];

const adminItems = [
  { title: 'Marques', url: '/admin/clients', icon: Building2 },
  { title: 'RDV (admin)', url: '/admin/calendar', icon: ShieldCheck },
];

interface DashboardSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function DashboardSidebar({ mobileOpen = false, onCloseMobile }: DashboardSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { signOut } = useAuth();
  const isMobile = useIsMobile();
  const { isAdmin } = useUserRole();
  const navItems = isAdmin ? [...baseItems, ...adminItems] : baseItems;

  // On mobile, render as overlay drawer
  if (isMobile) {
    return (
      <>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden animate-fade-in"
            onClick={onCloseMobile}
          />
        )}
        <aside
          className={`fixed top-0 left-0 z-50 h-full w-64 bg-sidebar border-r border-sidebar-border flex flex-col md:hidden transition-transform duration-200 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-14 flex items-center border-b border-sidebar-border px-4">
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
          </div>
          <nav className="flex-1 py-2 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.url}
                to={item.url}
                end={item.url === '/dashboard'}
                onClick={onCloseMobile}
                className="flex items-center gap-3 px-4 py-3 text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
                activeClassName="bg-sidebar-accent text-primary border-l-2 border-primary"
              >
                <item.icon size={18} />
                <span>{item.title}</span>
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-sidebar-border p-2">
            <button
              onClick={signOut}
              className="flex items-center gap-3 w-full px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-destructive rounded transition-colors"
            >
              <LogOut size={16} />
              <span>Déconnexion</span>
            </button>
          </div>
        </aside>
      </>
    );
  }

  // Desktop sidebar
  return (
    <aside
      className={`${collapsed ? 'w-14' : 'w-56'} hidden md:flex transition-all duration-200 bg-sidebar border-r border-sidebar-border flex-col shrink-0`}
    >
      <div className={`h-14 flex items-center border-b border-sidebar-border ${collapsed ? 'justify-center' : 'px-4'}`}>
        {!collapsed && (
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
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`${collapsed ? '' : 'ml-auto'} p-1 rounded hover:bg-sidebar-accent text-sidebar-foreground`}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.url}
            to={item.url}
            end={item.url === '/dashboard'}
            className={`flex items-center gap-3 px-4 py-2.5 text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors ${collapsed ? 'justify-center px-0' : ''}`}
            activeClassName="bg-sidebar-accent text-primary border-l-2 border-primary"
          >
            <item.icon size={18} />
            {!collapsed && <span>{item.title}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-2">
        <button
          onClick={signOut}
          className={`flex items-center gap-3 w-full px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-destructive rounded transition-colors ${collapsed ? 'justify-center px-0' : ''}`}
        >
          <LogOut size={16} />
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
}
