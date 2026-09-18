import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3, PlayCircle, FileText, MessageSquare, PlugZap, ChevronDown, LogOut, Menu, X, Check, Building2, Users,
  LayoutDashboard, Mic, Film, Headphones,
} from "lucide-react";
import { JackLogo } from "@/components/jack/JackLogo";
import { useAuth } from "@/hooks/useAuth";
import { useClients } from "@/hooks/useClients";
import { useUserRole } from "@/hooks/useUserRole";

const LINKS = [
  { to: "/portal", icon: LayoutDashboard, label: "Vue d'ensemble" },
  { to: "/portal/episodes", icon: Mic, label: "Épisodes" },
  { to: "/portal/guests", icon: Users, label: "Invités" },
  { to: "/portal/clips", icon: Film, label: "Clips & contenus" },
  { to: "/portal/listening", icon: Headphones, label: "Statistiques d'écoute" },
  { to: "/portal/social", icon: BarChart3, label: "Réseaux sociaux" },
  { to: "/portal/reports", icon: FileText, label: "Rapports" },
  { to: "/", icon: MessageSquare, label: "Jack — recherche IA" },
];

export function PortalLayout({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { clients, activeClient, selectClient } = useClients();
  const { isAdmin } = useUserRole();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = LINKS;

  const nav = (
    <nav className="space-y-0.5">
      {links.map((l) => {
        const active = pathname === l.to;
        return (
          <Link
            key={l.to}
            to={l.to}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
              active ? "bg-sidebar-accent text-foreground font-medium" : "text-sidebar-foreground hover:bg-sidebar-accent/60"
            }`}
          >
            <l.icon size={15} className="opacity-70" />
            {l.label}
          </Link>
        );
      })}
    </nav>
  );

  const sidebarInner = (
    <>
      <div className="h-14 flex items-center px-4 border-b border-sidebar-border">
        <Link to="/portal" className="flex items-center">
          <JackLogo size={26} showWordmark />
        </Link>
      </div>

      <div className="px-3 pt-4">
        <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.1em] mb-1.5 px-1">
          Marque
        </div>
        <div className="relative">
          <button
            onClick={() => setSwitcherOpen((v) => !v)}
            className="w-full flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-[13px] hover:border-foreground/30 transition-colors"
          >
            <span className="truncate font-medium">{activeClient?.name ?? "Aucune marque"}</span>
            <ChevronDown size={14} className="opacity-60 shrink-0" />
          </button>
          {switcherOpen && (
            <div className="absolute z-20 mt-1 w-full rounded-xl border border-border bg-popover shadow-lg p-1">
              {clients.length === 0 && (
                <div className="px-2.5 py-2 text-xs text-muted-foreground">
                  Aucune marque associée à votre compte.
                </div>
              )}
              {clients.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { selectClient(c.id); setSwitcherOpen(false); }}
                  className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[13px] hover:bg-muted transition-colors text-left"
                >
                  <span className="truncate">{c.name}</span>
                  {activeClient?.id === c.id && <Check size={13} className="text-primary shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-3 mt-5 flex-1 overflow-y-auto">{nav}</div>

      {isAdmin && (
        <div className="px-3 pb-2">
          <Link
            to="/admin/brands"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 rounded-xl bg-[hsl(var(--admin-sidebar))] px-3 py-2 text-[13px] font-medium text-white hover:opacity-90 transition-opacity"
          >
            <ShieldCheck size={15} className="text-primary" />
            Console admin
          </Link>
        </div>
      )}

      <div className="border-t border-sidebar-border p-3">
        <div className="text-[11px] text-muted-foreground truncate mb-2 px-1">{user?.email}</div>
        <button
          onClick={async () => { await signOut(); navigate("/login"); }}
          className="flex items-center gap-2 text-[13px] text-sidebar-foreground hover:text-foreground transition-colors px-1"
        >
          <LogOut size={14} className="opacity-70" />
          Se déconnecter
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen w-full bg-background">
      <aside className="hidden md:flex w-[248px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
        {sidebarInner}
      </aside>

      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setMobileOpen(false)} />
          <aside className="fixed z-50 inset-y-0 left-0 w-[260px] flex flex-col bg-sidebar border-r border-sidebar-border md:hidden">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-3 text-muted-foreground"
              aria-label="Fermer"
            >
              <X size={18} />
            </button>
            {sidebarInner}
          </aside>
        </>
      )}

      <main className="flex-1 min-w-0 overflow-y-auto">
        <header className="sticky top-0 z-30 bg-background/85 backdrop-blur border-b border-border">
          <div className="px-4 md:px-8 py-4 flex items-center gap-3">
            <button className="md:hidden text-foreground" onClick={() => setMobileOpen(true)} aria-label="Menu">
              <Menu size={20} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="font-serif text-2xl md:text-[1.75rem] text-foreground tracking-tight leading-tight truncate">
                {title}
              </h1>
              {subtitle && <p className="text-[13px] text-muted-foreground mt-0.5 truncate">{subtitle}</p>}
            </div>
            {actions}
          </div>
        </header>
        <div className="px-4 md:px-8 py-6">{children}</div>
      </main>
    </div>
  );
}
