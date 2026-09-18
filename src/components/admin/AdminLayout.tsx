import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Building2, Users, PlugZap, ArrowLeft, LogOut, Menu, X, ShieldCheck, KeyRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const LINKS = [
  { to: "/admin/brands", icon: Building2, label: "Marques" },
  { to: "/admin/accounts", icon: Users, label: "Comptes clients" },
  { to: "/admin/keys", icon: KeyRound, label: "Codes d'accès" },
  { to: "/connections", icon: PlugZap, label: "Connexions sociales" },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarInner = (
    <>
      <div className="h-14 flex items-center gap-2 px-4 border-b border-white/10">
        <ShieldCheck size={18} className="text-primary" />
        <span className="text-[13px] font-semibold tracking-tight text-white">
          Console admin
        </span>
      </div>

      <div className="px-3 pt-4 flex-1 overflow-y-auto">
        <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/40 mb-1.5 px-1">
          Administration
        </div>
        <nav className="space-y-0.5">
          {LINKS.map((l) => {
            const active = pathname === l.to || pathname.startsWith(l.to + "/");
            return (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                  active
                    ? "bg-primary/20 text-white font-medium"
                    : "text-white/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                <l.icon size={15} className="opacity-80" />
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 pt-4 border-t border-white/10">
          <Link
            to="/portal"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-white/65 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ArrowLeft size={15} className="opacity-80" />
            Retour au portail client
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10 p-3">
        <div className="text-[11px] text-white/45 truncate mb-2 px-1">{user?.email}</div>
        <button
          onClick={async () => { await signOut(); navigate("/login"); }}
          className="flex items-center gap-2 text-[13px] text-white/65 hover:text-white transition-colors px-1"
        >
          <LogOut size={14} className="opacity-80" />
          Se déconnecter
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen w-full bg-background">
      <aside className="hidden md:flex w-[248px] shrink-0 flex-col bg-[hsl(var(--admin-sidebar))]">
        {sidebarInner}
      </aside>

      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setMobileOpen(false)} />
          <aside className="fixed z-50 inset-y-0 left-0 w-[260px] flex flex-col bg-[hsl(var(--admin-sidebar))] md:hidden">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-3 text-white/60"
              aria-label="Fermer"
            >
              <X size={18} />
            </button>
            {sidebarInner}
          </aside>
        </>
      )}

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="h-9 shrink-0 bg-[hsl(var(--admin-sidebar))] text-white/80 text-[12px] flex items-center gap-2 px-4">
          <button className="md:hidden -ml-1 mr-1 text-white" onClick={() => setMobileOpen(true)} aria-label="Menu">
            <Menu size={18} />
          </button>
          <ShieldCheck size={13} className="text-primary" />
          Espace d'administration StreamBox — non visible par vos clients
        </div>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
