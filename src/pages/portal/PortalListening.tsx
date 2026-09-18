import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { EmptyPortalState } from "@/components/portal/EmptyPortalState";
import { useClients } from "@/hooks/useClients";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar,
} from "recharts";

const RANGES = [
  { key: "30", label: "30 jours" },
  { key: "90", label: "90 jours" },
  { key: "365", label: "12 mois" },
];

export default function PortalListening() {
  const { activeClient } = useClients();
  const [range, setRange] = useState("90");

  const since = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - Number(range));
    return d.toISOString().slice(0, 10);
  }, [range]);

  const { data: metrics = [], isLoading } = useQuery({
    queryKey: ["episode-metrics", activeClient?.id, since],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("episode_metrics")
        .select("metric_date, platform, listens, unique_listeners, episode_id, episodes(title)")
        .eq("client_id", activeClient!.id)
        .gte("metric_date", since)
        .order("metric_date");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: episodes = [] } = useQuery({
    queryKey: ["episodes-listens", activeClient?.id],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data } = await supabase
        .from("episodes")
        .select("id, title, listens, published_at")
        .eq("client_id", activeClient!.id)
        .order("listens", { ascending: false })
        .limit(10);
      return data ?? [];
    },
  });

  const byDate = useMemo(() => {
    const map = new Map<string, { date: string; listens: number; unique: number }>();
    for (const m of metrics as any[]) {
      const cur = map.get(m.metric_date) ?? { date: m.metric_date, listens: 0, unique: 0 };
      cur.listens += Number(m.listens);
      cur.unique += Number(m.unique_listeners);
      map.set(m.metric_date, cur);
    }
    return [...map.values()];
  }, [metrics]);

  const byPlatform = useMemo(() => {
    const map = new Map<string, { platform: string; listens: number }>();
    for (const m of metrics as any[]) {
      const cur = map.get(m.platform) ?? { platform: m.platform, listens: 0 };
      cur.listens += Number(m.listens);
      map.set(m.platform, cur);
    }
    return [...map.values()];
  }, [metrics]);

  const totalListens = (metrics as any[]).reduce((s, m) => s + Number(m.listens), 0);
  const totalUnique = (metrics as any[]).reduce((s, m) => s + Number(m.unique_listeners), 0);
  const avgPerEpisode = episodes.length
    ? Math.round(episodes.reduce((s: number, e: any) => s + Number(e.listens), 0) / episodes.length)
    : 0;

  const hasData = metrics.length > 0 || episodes.some((e: any) => Number(e.listens) > 0);

  return (
    <PortalLayout
      title="Statistiques d'écoute"
      subtitle={activeClient ? activeClient.name : "Aucune marque sélectionnée"}
      actions={
        <div className="hidden sm:flex items-center gap-1 rounded-full border border-border bg-card p-0.5">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`rounded-full px-3 py-1 text-xs transition-colors ${
                range === r.key ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      }
    >
      {!activeClient ? (
        <EmptyPortalState
          title="Aucune marque associée"
          description="Votre compte n'est encore rattaché à aucun podcast. Contactez StreamBox pour obtenir l'accès."
        />
      ) : isLoading ? (
        <div className="text-sm text-muted-foreground">Chargement…</div>
      ) : !hasData ? (
        <EmptyPortalState
          title="Pas encore d'écoutes"
          description="Les écoutes du podcast s'afficheront ici dès que StreamBox aura importé les chiffres de votre hébergeur."
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            <Kpi label="Écoutes" value={totalListens} />
            <Kpi label="Auditeurs uniques" value={totalUnique} />
            <Kpi label="Moyenne par épisode" value={avgPerEpisode} />
          </div>

          {byDate.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-4">
                Écoutes dans le temps
              </div>
              <div className="h-[260px]">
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

          {byPlatform.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-4">
                Écoutes par plateforme
              </div>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byPlatform}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="platform" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={48} />
                    <Tooltip />
                    <Bar dataKey="listens" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-3">
              Épisodes les plus écoutés
            </div>
            <div className="divide-y divide-border">
              {episodes.map((e: any, i: number) => (
                <div key={e.id} className="flex items-center gap-3 py-2.5">
                  <span className="text-xs text-muted-foreground w-5">{i + 1}</span>
                  <span className="flex-1 min-w-0 truncate text-sm">{e.title}</span>
                  <span className="text-sm tabular-nums">{Number(e.listens).toLocaleString("fr-FR")}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

function Kpi({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">{label}</div>
      <div className="font-serif text-[1.75rem] leading-tight mt-1.5 text-foreground">
        {Number(value).toLocaleString("fr-FR")}
      </div>
    </div>
  );
}
