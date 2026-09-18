import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { EmptyPortalState } from "@/components/portal/EmptyPortalState";
import { useClients } from "@/hooks/useClients";
import { statusLabel, statusClass } from "@/lib/podcast";
import { Mic, Users, Film, Headphones, ArrowRight } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

export default function PortalOverview() {
  const { activeClient } = useClients();

  const { data, isLoading } = useQuery({
    queryKey: ["portal-overview", activeClient?.id],
    enabled: !!activeClient,
    queryFn: async () => {
      const clientId = activeClient!.id;
      const since = new Date();
      since.setDate(since.getDate() - 90);
      const [episodes, guests, clips, metrics] = await Promise.all([
        supabase.from("episodes").select("*, guests(name)").eq("client_id", clientId)
          .order("published_at", { ascending: false, nullsFirst: true }),
        supabase.from("guests").select("*").eq("client_id", clientId)
          .in("status", ["contacted", "confirmed"]).order("scheduled_at", { nullsFirst: false }),
        supabase.from("clips").select("*").eq("client_id", clientId)
          .order("published_at", { ascending: false, nullsFirst: true }).limit(6),
        supabase.from("episode_metrics").select("metric_date, listens")
          .eq("client_id", clientId).gte("metric_date", since.toISOString().slice(0, 10)).order("metric_date"),
      ]);
      return {
        episodes: episodes.data ?? [],
        guests: guests.data ?? [],
        clips: clips.data ?? [],
        metrics: metrics.data ?? [],
      };
    },
  });

  const byDate = useMemo(() => {
    const map = new Map<string, { date: string; listens: number }>();
    for (const m of (data?.metrics ?? []) as any[]) {
      const cur = map.get(m.metric_date) ?? { date: m.metric_date, listens: 0 };
      cur.listens += Number(m.listens);
      map.set(m.metric_date, cur);
    }
    return [...map.values()];
  }, [data]);

  const episodes = data?.episodes ?? [];
  const published = episodes.filter((e: any) => e.status === "published");
  const totalListens = episodes.reduce((s: number, e: any) => s + Number(e.listens), 0);

  const empty =
    episodes.length === 0 && (data?.guests.length ?? 0) === 0 && (data?.clips.length ?? 0) === 0;

  return (
    <PortalLayout
      title="Vue d'ensemble"
      subtitle={activeClient ? `Podcast — ${activeClient.name}` : "Aucune marque sélectionnée"}
    >
      {!activeClient ? (
        <EmptyPortalState
          title="Aucune marque associée"
          description="Votre compte n'est encore rattaché à aucun podcast. Contactez StreamBox pour obtenir l'accès."
        />
      ) : isLoading ? (
        <div className="text-sm text-muted-foreground">Chargement…</div>
      ) : empty ? (
        <EmptyPortalState
          title="Votre podcast démarre ici"
          description="Dès que StreamBox aura ajouté vos épisodes, vos invités et vos clips, tout s'affichera sur cette page."
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Kpi icon={Mic} label="Épisodes publiés" value={published.length} />
            <Kpi icon={Headphones} label="Écoutes cumulées" value={totalListens} />
            <Kpi icon={Users} label="Invités en cours" value={data?.guests.length ?? 0} />
            <Kpi icon={Film} label="Clips récents" value={data?.clips.length ?? 0} />
          </div>

          {byDate.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-4">
                Écoutes — 90 derniers jours
              </div>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={byDate}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={48} />
                    <Tooltip />
                    <Area type="monotone" dataKey="listens" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.15)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Derniers épisodes" to="/portal/episodes">
              {episodes.slice(0, 5).map((e: any) => (
                <div key={e.id} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm truncate">{e.title}</div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {e.guests?.name ? `${e.guests.name} · ` : ""}
                      {e.published_at ? new Date(e.published_at).toLocaleDateString("fr-FR") : "Non publié"}
                    </div>
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${statusClass(e.status)}`}>
                    {statusLabel(e.status)}
                  </span>
                </div>
              ))}
              {episodes.length === 0 && <div className="text-xs text-muted-foreground py-3">Aucun épisode.</div>}
            </Panel>

            <Panel title="Invités à venir" to="/portal/guests">
              {(data?.guests ?? []).slice(0, 5).map((g: any) => (
                <div key={g.id} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm truncate">{g.name}</div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {[g.role_title, g.company].filter(Boolean).join(" · ") || "—"}
                    </div>
                  </div>
                  <span className="text-[11px] text-muted-foreground shrink-0">
                    {g.scheduled_at ? new Date(g.scheduled_at).toLocaleDateString("fr-FR") : statusLabel(g.status)}
                  </span>
                </div>
              ))}
              {(data?.guests.length ?? 0) === 0 && (
                <div className="text-xs text-muted-foreground py-3">Aucun invité en cours.</div>
              )}
            </Panel>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

function Kpi({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
        <Icon size={13} className="opacity-70" />
        {label}
      </div>
      <div className="font-serif text-[1.75rem] leading-tight mt-1.5 text-foreground">
        {Number(value).toLocaleString("fr-FR")}
      </div>
    </div>
  );
}

function Panel({ title, to, children }: { title: string; to: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
      <div className="flex items-center justify-between mb-2">
        <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{title}</div>
        <Link to={to} className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
          Tout voir <ArrowRight size={12} />
        </Link>
      </div>
      {children}
    </div>
  );
}
