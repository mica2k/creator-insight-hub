import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Plus, MessageSquare, Trash2,
  ChevronDown, ChevronRight,
  LayoutDashboard, BarChart3, FileText, Wallet, Trophy, TrendingUp,
  Inbox, Ear, PlugZap, Building2, Users,
} from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { JackLogo } from "./JackLogo";

interface Conversation {
  id: string;
  title: string;
  updated_at: string;
}

const AGENCY_LINKS = [
  { to: "/portal", icon: LayoutDashboard, label: "Vue d'ensemble" },
  { to: "/portal/episodes", icon: Mic, label: "Épisodes" },
  { to: "/portal/guests", icon: Users, label: "Invités" },
  { to: "/portal/clips", icon: Film, label: "Clips & contenus" },
  { to: "/portal/listening", icon: Headphones, label: "Statistiques d'écoute" },
  { to: "/portal/social", icon: BarChart3, label: "Réseaux sociaux" },
  { to: "/portal/reports", icon: FileText, label: "Rapports" },
];

export function JackSidebar({ refreshKey = 0 }: { refreshKey?: number }) {
  const { user } = useAuth();
  const { isAdmin } = useUserRole();
  const { id: activeId } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [convos, setConvos] = useState<Conversation[]>([]);
  const initialAgencyOpen = AGENCY_LINKS.some((l) => pathname.startsWith(l.to));
  const [agencyOpen, setAgencyOpen] = useState(initialAgencyOpen);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("conversations")
      .select("id, title, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(20)
      .then(({ data }) => setConvos(data ?? []));
  }, [user, refreshKey]);

  const remove = async (id: string) => {
    await supabase.from("conversations").delete().eq("id", id);
    setConvos((c) => c.filter((x) => x.id !== id));
    if (activeId === id) navigate("/");
  };

  return (
    <aside className="hidden md:flex w-[260px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar h-screen">
      <div className="h-14 flex items-center px-4 border-b border-sidebar-border">
        <Link to="/" className="flex items-center">
          <JackLogo size={28} showWordmark />
        </Link>
      </div>

      <button
        onClick={() => navigate("/")}
        className="mx-3 mt-3 flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-3 py-2 text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm"
      >
        <Plus size={15} strokeWidth={2.5} />
        Nouvelle conversation
      </button>

      <div className="flex-1 overflow-y-auto px-2 mt-5 min-h-0">
        <div className="px-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.1em] mb-1.5">Récents</div>
        {convos.length === 0 ? (
          <div className="px-2 py-3 text-xs text-muted-foreground italic">Pas encore de conversation</div>
        ) : (
          convos.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center gap-2 rounded-lg px-2 py-1.5 mb-0.5 text-[13px] cursor-pointer transition-colors ${
                activeId === c.id ? "bg-sidebar-accent text-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/60"
              }`}
              onClick={() => navigate(`/c/${c.id}`)}
            >
              <MessageSquare size={13} className="shrink-0 opacity-60" />
              <span className="truncate flex-1">{c.title}</span>
              <button
                onClick={(e) => { e.stopPropagation(); remove(c.id); }}
                className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity"
                aria-label="Supprimer"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}

        <div className="mt-5">
          <button
            onClick={() => setAgencyOpen((v) => !v)}
            className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.1em] hover:bg-sidebar-accent/60 transition-colors"
          >
            {agencyOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            Espace agence
          </button>
          {agencyOpen && (
            <div className="mt-0.5 space-y-0.5">
              {AGENCY_LINKS.map((l) => (
                <SideLink key={l.to} to={l.to} icon={l.icon} active={pathname === l.to}>
                  {l.label}
                </SideLink>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 space-y-0.5">
          <div className="px-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.1em] mb-1.5">
            Portail client
          </div>
          <SideLink to="/portal" icon={BarChart3} active={pathname === "/portal"}>
            Statistiques
          </SideLink>
          <SideLink to="/portal/content" icon={FileText} active={pathname === "/portal/content"}>
            Contenus
          </SideLink>
          <SideLink to="/portal/reports" icon={FileText} active={pathname === "/portal/reports"}>
            Rapports
          </SideLink>
        </div>

        <div className="mt-5 mb-3 space-y-0.5">
          <SideLink to="/connections" icon={PlugZap} active={pathname === "/connections"}>
            Connexions sociales
          </SideLink>
          {isAdmin && (
            <>
              <SideLink to="/admin/brands" icon={Building2} active={pathname === "/admin/brands"}>
                Marques (admin)
              </SideLink>
              <SideLink to="/admin/accounts" icon={Users} active={pathname.startsWith("/admin/accounts")}>
                Comptes clients (admin)
              </SideLink>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}

function SideLink({
  to, icon: Icon, children, active,
}: { to: string; icon: any; children: React.ReactNode; active?: boolean }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] transition-colors ${
        active ? "bg-sidebar-accent text-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/60"
      }`}
    >
      <Icon size={13} className="opacity-70" />
      {children}
    </Link>
  );
}