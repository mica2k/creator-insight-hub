import { useEffect, useState } from "react";
import { Youtube, Instagram, Facebook, Music2, Check, Loader2, Trash2 } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

type Provider = "youtube" | "instagram" | "facebook" | "tiktok";

interface Connection {
  id: string;
  provider: Provider;
  account_name: string | null;
  created_at: string;
}

const PROVIDERS: {
  id: Provider;
  label: string;
  desc: string;
  icon: typeof Youtube;
  color: string;
  available: boolean;
}[] = [
  {
    id: "youtube",
    label: "YouTube",
    desc: "Statistiques de chaîne, vidéos, vues, watch time via YouTube Data API.",
    icon: Youtube,
    color: "text-[hsl(var(--youtube))]",
    available: false,
  },
  {
    id: "instagram",
    label: "Instagram",
    desc: "Posts, reels, audience et engagement via Instagram Graph API (Meta).",
    icon: Instagram,
    color: "text-[hsl(var(--instagram))]",
    available: false,
  },
  {
    id: "facebook",
    label: "Facebook",
    desc: "Pages, posts, portée et insights via Facebook Graph API.",
    icon: Facebook,
    color: "text-[hsl(var(--facebook))]",
    available: false,
  },
  {
    id: "tiktok",
    label: "TikTok",
    desc: "Vidéos, vues et engagement via TikTok for Developers.",
    icon: Music2,
    color: "text-foreground",
    available: false,
  },
];

export default function ConnectionsPage() {
  const { user } = useAuth();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("social_connections")
      .select("id, provider, account_name, created_at")
      .order("created_at", { ascending: false });
    setConnections((data ?? []) as Connection[]);
    setLoading(false);
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const handleConnect = (provider: Provider) => {
    toast.info(
      `OAuth ${provider} bientôt disponible — il faut configurer les credentials de l'application développeur.`,
    );
  };

  const handleDisconnect = async (id: string) => {
    const { error } = await supabase.from("social_connections").delete().eq("id", id);
    if (error) {
      toast.error("Erreur lors de la déconnexion");
      return;
    }
    toast.success("Compte déconnecté");
    load();
  };

  const isConnected = (p: Provider) => connections.some((c) => c.provider === p);
  const getConn = (p: Provider) => connections.find((c) => c.provider === p);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto py-4 md:py-8 px-2">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-medium text-foreground tracking-tight">
            Connexions sociales
          </h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-xl">
            Connectez vos comptes pour alimenter vos dashboards avec de vraies données. Chaque
            plateforme nécessite une autorisation OAuth.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-3">
            {PROVIDERS.map((p) => {
              const conn = getConn(p.id);
              const connected = !!conn;
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-muted/60 flex items-center justify-center shrink-0">
                    <p.icon className={`w-5 h-5 ${p.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold text-foreground">{p.label}</span>
                      {connected && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                          <Check size={11} /> Connecté
                        </span>
                      )}
                      {!p.available && !connected && (
                        <span className="text-[11px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          Bientôt
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 leading-snug">
                      {connected ? `Compte: ${conn?.account_name ?? "—"}` : p.desc}
                    </div>
                  </div>
                  {connected ? (
                    <button
                      onClick={() => handleDisconnect(conn!.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-2"
                      aria-label="Déconnecter"
                    >
                      <Trash2 size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleConnect(p.id)}
                      className="rounded-full border border-border bg-background hover:bg-muted/60 hover:border-foreground/30 transition-colors px-4 py-1.5 text-xs font-medium text-foreground/80"
                    >
                      Connecter
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">À venir.</strong> Pour activer chaque connexion, il
          faut créer une app développeur côté plateforme (Google Cloud Console pour YouTube, Meta
          Developers pour Instagram/Facebook, TikTok for Developers) et fournir le Client ID /
          Secret. Demande à Jack quand tu es prêt à brancher l'une d'elles.
        </div>
      </div>
    </DashboardLayout>
  );
}