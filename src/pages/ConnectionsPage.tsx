import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Youtube, Instagram, Facebook, Music2, Check, Loader2, Trash2, RefreshCw, Copy } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useClients } from "@/hooks/useClients";
import { toast } from "sonner";

type Provider = "youtube" | "instagram" | "facebook" | "tiktok";

interface Connection {
  id: string;
  provider: Provider;
  account_name: string | null;
  client_id: string | null;
  last_synced_at: string | null;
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
    desc: "Statistiques de chaîne, vidéos, vues et abonnés importés automatiquement.",
    icon: Youtube,
    color: "text-[hsl(var(--youtube))]",
    available: true,
  },
  {
    id: "instagram",
    label: "Instagram",
    desc: "Posts, reels, audience et engagement via Instagram Graph API (Meta).",
    icon: Instagram,
    color: "text-[hsl(var(--instagram))]",
    available: true,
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
  const { clients, activeClientId } = useClients();
  const [params, setParams] = useSearchParams();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [brandId, setBrandId] = useState<string>("");
  const [redirectUri, setRedirectUri] = useState<string>("");

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("social_connections")
      .select("id, provider, account_name, client_id, last_synced_at, created_at")
      .order("created_at", { ascending: false });
    setConnections((data ?? []) as Connection[]);
    setLoading(false);
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  useEffect(() => {
    if (!brandId && activeClientId) setBrandId(activeClientId);
  }, [activeClientId, brandId]);

  useEffect(() => {
    const yt = params.get("youtube");
    const ig = params.get("instagram");
    if (!yt && !ig) return;
    if (yt === "connected") toast.success("Chaîne YouTube connectée");
    if (yt === "error") toast.error("La connexion YouTube a échoué, réessayez.");
    if (ig === "connected") toast.success("Compte Instagram connecté");
    if (ig === "no_account")
      toast.error("Aucun compte Instagram professionnel lié à vos pages Facebook.");
    if (ig === "error") toast.error("La connexion Instagram a échoué, réessayez.");
    params.delete("youtube");
    params.delete("instagram");
    setParams(params, { replace: true });
    load();
  }, [params, setParams]);

  const handleConnect = async (provider: Provider) => {
    if (provider !== "youtube" && provider !== "instagram") {
      toast.info("Bientôt disponible.");
      return;
    }
    if (!brandId) {
      toast.error("Choisissez d'abord la marque à alimenter.");
      return;
    }
    setBusy("connect");
    const { data, error } = await supabase.functions.invoke(`${provider}-oauth-start`, {
      body: { clientId: brandId, redirectTo: window.location.origin },
    });
    setBusy(null);
    if (error || data?.error) {
      if (data?.redirectUri) setRedirectUri(data.redirectUri);
      toast.error(data?.error ?? "Connexion impossible pour le moment.");
      return;
    }
    if (data?.redirectUri) setRedirectUri(data.redirectUri);
    window.location.href = data.authUrl;
  };

  const handleSync = async (conn: Connection) => {
    setBusy(conn.id);
    const { data, error } = await supabase.functions.invoke(`${conn.provider}-sync`, {
      body: { clientId: conn.client_id ?? brandId },
    });
    setBusy(null);
    if (error || data?.error) {
      toast.error(data?.error ?? "L'import a échoué.");
      return;
    }
    const count = data.videos ?? data.posts ?? 0;
    toast.success(
      `${count} publication(s) importée(s) — ${Number(data.followers ?? 0).toLocaleString("fr-FR")} abonnés`,
    );
    load();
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

  const getConn = (p: Provider) => connections.find((c) => c.provider === p);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto py-4 md:py-8 px-2">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-medium text-foreground tracking-tight">
            Connexions sociales
          </h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-xl">
            Connectez vos comptes pour alimenter les statistiques et la bibliothèque de contenus
            avec de vraies données.
          </p>
        </div>

        <div className="mb-5 rounded-xl border border-border bg-card p-4">
          <label className="text-xs font-medium text-muted-foreground">Marque à alimenter</label>
          <select
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          >
            <option value="">— Choisir une marque —</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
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
                      {connected
                        ? `${conn?.account_name ?? "—"}${
                            conn?.last_synced_at
                              ? ` — dernier import ${new Date(conn.last_synced_at).toLocaleString("fr-FR")}`
                              : " — jamais importé"
                          }`
                        : p.desc}
                    </div>
                  </div>
                  {connected ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleSync(conn!)}
                        disabled={busy === conn!.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background hover:bg-muted/60 px-3 py-1.5 text-xs font-medium disabled:opacity-60"
                      >
                        {busy === conn!.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <RefreshCw size={13} />
                        )}
                        Importer
                      </button>
                      <button
                        onClick={() => handleDisconnect(conn!.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors p-2"
                        aria-label="Déconnecter"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleConnect(p.id)}
                      disabled={busy === "connect"}
                      className="rounded-full border border-border bg-background hover:bg-muted/60 hover:border-foreground/30 transition-colors px-4 py-1.5 text-xs font-medium text-foreground/80 disabled:opacity-60"
                    >
                      Connecter
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-xs text-muted-foreground leading-relaxed space-y-2">
          <div>
            <strong className="text-foreground">Configuration Google.</strong> Dans Google Cloud
            Console → Identifiants → ID client OAuth (application Web), ajoutez l'URL de redirection
            ci-dessous, puis activez « YouTube Data API v3 » et « YouTube Analytics API ».
          </div>
          <div>
            <strong className="text-foreground">Configuration Meta (Instagram).</strong> Le compte
            Instagram doit être professionnel et relié à une page Facebook. Dans votre application
            Meta → Facebook Login → Paramètres, ajoutez la même URL de redirection (en remplaçant
            <code className="mx-1">youtube</code>par<code className="mx-1">instagram</code>).
          </div>
          {redirectUri && (
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded bg-background border border-border px-2 py-1 text-[11px] text-foreground">
                {redirectUri}
              </code>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(redirectUri);
                  toast.success("URL copiée");
                }}
                className="p-1.5 rounded hover:bg-muted"
                aria-label="Copier"
              >
                <Copy size={13} />
              </button>
            </div>
          )}
          {!redirectUri && (
            <div>Cliquez sur « Connecter » pour afficher l'URL de redirection exacte à copier.</div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
