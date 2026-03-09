import { Home, User, BarChart3, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useState } from 'react';

const navItems = [
  { title: 'Agency Overview', url: '/', icon: Home },
  { title: 'Creator Profile', url: '/creator/1', icon: User },
  { title: 'Platform Comparison', url: '/comparison', icon: BarChart3 },
  { title: 'Settings', url: '/settings', icon: Settings },
];

export function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`${collapsed ? 'w-14' : 'w-56'} transition-all duration-200 bg-sidebar border-r border-sidebar-border flex flex-col shrink-0`}
    >
      <div className={`h-12 flex items-center border-b border-sidebar-border ${collapsed ? 'justify-center' : 'px-4'}`}>
        {!collapsed && (
          <span className="text-sm font-semibold text-primary tracking-wide">
            STUDIO<span className="text-foreground">BI</span>
          </span>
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
            end={item.url === '/'}
            className={`flex items-center gap-3 px-4 py-2.5 text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors ${collapsed ? 'justify-center px-0' : ''}`}
            activeClassName="bg-sidebar-accent text-primary border-l-2 border-primary"
          >
            <item.icon size={18} />
            {!collapsed && <span>{item.title}</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="p-3 border-t border-sidebar-border">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Last sync</div>
          <div className="text-xs text-sidebar-foreground">Mar 9, 2026 — 14:32</div>
        </div>
      )}
    </aside>
  );
}
