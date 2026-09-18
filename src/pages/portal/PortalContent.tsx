import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { useClients } from "@/hooks/useClients";
import { EmptyPortalState } from "@/components/portal/EmptyPortalState";
import { Search, ExternalLink, Eye, Heart, MessageCircle } from "lucide-react";

const PLATFORMS = ["all", "youtube", "instagram", "facebook", "tiktok", "linkedin"];

export default function PortalContent() {
  const { activeClient } = useClients();
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState("all");

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["content", activeClient?.id],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("client_id", activeClient!.id)
        .order("published_at", { ascending: false, nullsFirst: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((i: any) => {
      if (platform !== "all" && i.platform !== platform) return false;
      if (!needle) return true;
      return (
        i.title?.toLowerCase().includes(needle) ||
        i.description?.toLowerCase().includes(needle) ||
        (i.tags ?? []).some((t: string) => t.toLowerCase().includes(needle))
      );
    });
  }, [items, q, platform]);

  return (
    <PortalLayout
      title="Réseaux sociaux"
      subtitle={activeClient ? `${items.length} contenu(s) — ${activeClient.name}` : "Aucune marque sélectionnée"}
    >
      {!activeClient ? (
        <EmptyPortalState
          title="Aucune marque associée"
          description="Votre compte n'est encore rattaché à aucune marque. Contactez StreamBox pour obtenir l'accès."
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher un contenu, un tag…"
                className="w-full rounded-xl border border-border bg-card pl-9 pr-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-border bg-card p-0.5">
              {PLATFORMS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPlatform(p)}
                  className={`rounded-full px-3 py-1.5 text-xs whitespace-nowrap transition-colors ${
                    platform === p ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {p === "all" ? "Tout" : p}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="text-sm text-muted-foreground">Chargement…</div>
          ) : filtered.length === 0 ? (
            <EmptyPortalState
              title={items.length ? "Aucun résultat" : "Bibliothèque vide"}
              description={
                items.length
                  ? "Essayez un autre mot-clé ou une autre plateforme."
                  : "Vos vidéos et publications apparaîtront ici dès que StreamBox les aura ajoutées ou que vos comptes seront connectés."
              }
              ctaLabel={items.length ? undefined : "Connecter un compte"}
              ctaTo={items.length ? undefined : "/connections"}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((i: any) => (
                <article key={i.id} className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col">
                  <div className="aspect-video bg-muted overflow-hidden">
                    {i.thumbnail_url ? (
                      <img src={i.thumbnail_url} alt={i.title} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                        Pas de miniature
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex flex-col gap-2 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{i.platform}</span>
                      {i.published_at && (
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(i.published_at).toLocaleDateString("fr-FR")}
                        </span>
                      )}
                    </div>
                    <h3 className="text-[14px] font-medium text-foreground leading-snug line-clamp-2">{i.title}</h3>
                    <div className="mt-auto flex items-center gap-3 text-[12px] text-muted-foreground pt-2">
                      <span className="flex items-center gap-1"><Eye size={12} />{Number(i.views).toLocaleString("fr-FR")}</span>
                      <span className="flex items-center gap-1"><Heart size={12} />{Number(i.likes).toLocaleString("fr-FR")}</span>
                      <span className="flex items-center gap-1"><MessageCircle size={12} />{Number(i.comments).toLocaleString("fr-FR")}</span>
                      {i.url && (
                        <a href={i.url} target="_blank" rel="noreferrer" className="ml-auto text-primary hover:underline">
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </PortalLayout>
  );
}
