import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, MessageSquare, Trash2, LayoutDashboard, Settings, Building2, Calendar, ShieldCheck, Inbox, Ear, LogOut } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Link } from "react-router-dom";

interface Conversation {
  id: string;
  title: string;
  updated_at: string;
}

export function ConversationSidebar({ refreshKey = 0 }: { refreshKey?: number }) {
  const { user, signOut } = useAuth();
  const { isAdmin } = useUserRole();
  const { id: activeId } = useParams();
  const navigate = useNavigate();
  const [convos, setConvos] = useState<Conversation[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("conversations")
      .select("id, title, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(40)
      .then(({ data }) => setConvos(data ?? []));
  }, [user, refreshKey]);

  const remove = async (id: string) => {
    await supabase.from("conversations").delete().eq("id", id);
    setConvos((c) => c.filter((x) => x.id !== id));
    if (activeId === id) navigate("/");
  };

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border bg-sidebar h-screen">
      <div className="h-14 flex items-center px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-primary-foreground" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
          </div>
          <span className="text-sm font-bold text-foreground tracking-tight">
            Stream<span className="text-primary">Box</span> <span className="text-xs text-muted-foreground font-normal">AI</span>
          </span>
        </div>
      </div>

      <button
        onClick={() => navigate("/")}
        className="mx-3 mt-3 flex items-center gap-2 rounded-lg border border-border bg-background hover:bg-muted px-3 py-2 text-sm font-medium text-foreground transition-colors"
      >
        <Plus size={16} />
        Nouvelle conversation
      </button>

      <div className="flex-1 overflow-y-auto px-2 mt-4">
        <div className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Conversations</div>
        {convos.length === 0 ? (
          <div className="px-2 py-4 text-xs text-muted-foreground">Pas encore de conversation</div>
        ) : (
          convos.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center gap-2 rounded-md px-2 py-1.5 mb-0.5 text-sm cursor-pointer hover:bg-sidebar-accent ${activeId === c.id ? "bg-sidebar-accent text-primary" : "text-sidebar-foreground"}`}
              onClick={() => navigate(`/c/${c.id}`)}
            >
              <MessageSquare size={14} className="shrink-0" />
              <span className="truncate flex-1">{c.title}</span>
              <button
                onClick={(e) => { e.stopPropagation(); remove(c.id); }}
                className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-sidebar-border p-2 space-y-0.5">
        <SideLink to="/views" icon={LayoutDashboard}>Dashboards</SideLink>
        <SideLink to="/inbox" icon={Inbox}>Inbox</SideLink>
        <SideLink to="/listening" icon={Ear}>Listening</SideLink>
        <SideLink to="/booking" icon={Calendar}>Rendez-vous</SideLink>
        {isAdmin && <SideLink to="/admin/clients" icon={Building2}>Marques</SideLink>}
        {isAdmin && <SideLink to="/admin/calendar" icon={ShieldCheck}>RDV (admin)</SideLink>}
        <SideLink to="/settings" icon={Settings}>Paramètres</SideLink>
        <button
          onClick={signOut}
          className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-destructive transition-colors"
        >
          <LogOut size={14} />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}

function SideLink({ to, icon: Icon, children }: { to: string; icon: any; children: React.ReactNode }) {
  return (
    <Link to={to} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
      <Icon size={14} />
      {children}
    </Link>
  );
}