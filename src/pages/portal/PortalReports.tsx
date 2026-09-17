import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { useClients } from "@/hooks/useClients";
import { EmptyPortalState } from "@/components/portal/EmptyPortalState";
import { FileText, Download } from "lucide-react";

export default function PortalReports() {
  const { activeClient } = useClients();

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["reports", activeClient?.id],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .eq("client_id", activeClient!.id)
        .order("published_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <PortalLayout
      title="Rapports"
      subtitle={activeClient ? activeClient.name : "Aucune marque sélectionnée"}
    >
      {!activeClient ? (
        <EmptyPortalState
          title="Aucune marque associée"
          description="Votre compte n'est encore rattaché à aucune marque. Contactez StreamBox pour obtenir l'accès."
        />
      ) : isLoading ? (
        <div className="text-sm text-muted-foreground">Chargement…</div>
      ) : reports.length === 0 ? (
        <EmptyPortalState
          title="Aucun rapport pour le moment"
          description="Les rapports de performance publiés par StreamBox apparaîtront ici, prêts à être consultés et téléchargés."
        />
      ) : (
        <div className="space-y-3 max-w-3xl">
          {reports.map((r: any) => (
            <div key={r.id} className="rounded-2xl border border-border bg-card p-4 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                <FileText size={17} className="text-accent" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-foreground text-[15px] leading-snug">{r.title}</h3>
                <div className="text-[12px] text-muted-foreground mt-0.5">
                  {r.period_label ? `${r.period_label} · ` : ""}
                  {new Date(r.published_at).toLocaleDateString("fr-FR")}
                </div>
                {r.summary && <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">{r.summary}</p>}
              </div>
              {r.file_url && (
                <a
                  href={r.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                >
                  <Download size={13} /> Ouvrir
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}
