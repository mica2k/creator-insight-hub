import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { useClients } from "@/hooks/useClients";
import { EmptyPortalState } from "@/components/portal/EmptyPortalState";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar,
} from "recharts";

const RANGES = [
  { key: "30", label: "30 jours" },
  { key: "90", label: "90 jours" },
  { key: "365", label: "12 mois" },
] as const;

export default function PortalOverview() {
  const { activeClient } = useClients();
  const [range, setRange] = useState<string>("30");

  const since = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - Number(range));
    return d.toISOString().slice(0, 10);
  }, [range]);

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["metrics", activeClient?.id, since],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("metric_snapshots")
        .select("platform, snapshot_date, followers, views, engagements, watch_time_min")
        .eq("client_id", activeClient!.id)
        .gte("snapshot_date", since)
        .order("snapshot_date");
      if (error) throw error;
      return data ?? [];
    },
  });

  const byDate = useMemo(() => {
    const map = new Map<string, { date: string; views: number; engagements: number }>();
    for (const r of rows) {
      const cur = map.get(r.snapshot_date) ?? { date: r.snapshot_date, views: 0, engagements: 0 };
      cur.views += Number(r.views);
      cur.engagements += Number(r.engagements);
      map.set(r.snapshot_date, cur);
    }
    return [...map.values()];
  }, [rows]);

  const byPlatform = useMemo(() => {
    const map = new Map<string, { platform: string; views: number }>();
    for (const r of rows) {
      const cur = map.get(r.platform) ?? { platform: r.platform, views: 0 };
      cur.views += Number(r.views);
      map.set(r.platform, cur);
    }
    return [...map.values()];
  }, [rows]);

  const totals = useMemo(() => {
    const views = rows.reduce((s, r) => s + Number(r.views), 0);
    const eng = rows.reduce((s, r) => s + Number(r.engagements), 0);
    const watch = rows.reduce((s, r) => s + Number(r.watch_time_min), 0);
    const followers = Math.max(0, ...rows.map((r) => Number(r.followers)));
    return { views, eng, watch, followers, rate: views ? eng / views : 0 };
  }, [rows]);

  return (
    <PortalLayout
      title="Statistiques"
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
          description="Votre compte n'est encore rattaché à aucune marque. Contactez StreamBox pour obtenir l'accès."
        />
      ) : isLoading ? (
        <div className="text-sm text-muted-foreground">Chargement…</div>
      ) : rows.length === 0 ? (
        <EmptyPortalState
          title="Pas encore de données"
          description="Dès que vos comptes sociaux seront connectés ou que StreamBox aura importé vos chiffres, vos statistiques s'afficheront ici."
          ctaLabel="Connecter un compte"
          ctaTo="/connections"
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Kpi label="Vues" value={totals.views} />
            <Kpi label="Engagements" value={totals.eng} />
            <Kpi label="Taux d'engagement" value={`${(totals.rate * 100).toFixed(1)} %`} raw />
            <Kpi label="Abonnés" value={totals.followers} />
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-4">
              Vues & engagements
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={byDate}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={48} />
                  <Tooltip />
                  <Area type="monotone" dataKey="views" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.15)" strokeWidth={2} />
                  <Area type="monotone" dataKey="engagements" stroke="hsl(var(--accent))" fill="hsl(var(--accent) / 0.15)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-4">
              Vues par plateforme
            </div>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byPlatform}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="platform" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={48} />
                  <Tooltip />
                  <Bar dataKey="views" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

function Kpi({ label, value, raw }: { label: string; value: number | string; raw?: boolean }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">{label}</div>
      <div className="font-serif text-[1.75rem] leading-tight mt-1.5 text-foreground">
        {raw ? value : Number(value).toLocaleString("fr-FR")}
      </div>
    </div>
  );
}
