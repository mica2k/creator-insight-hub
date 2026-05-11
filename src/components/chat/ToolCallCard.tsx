import { useState } from "react";
import { ChevronDown, ChevronRight, Loader2, Wrench, CheckCircle2, AlertCircle } from "lucide-react";

interface ToolCallCardProps {
  name: string;
  state: "input-streaming" | "input-available" | "output-available" | "output-error" | string;
  input?: unknown;
  output?: unknown;
}

const TOOL_LABELS: Record<string, string> = {
  list_brands: "Liste des marques",
  get_brand_overview: "Aperçu de marque",
  get_top_videos: "Top vidéos",
  generate_chart: "Génération de graphique",
  generate_content_ideas: "Idées de contenu",
};

export function ToolCallCard({ name, state, input, output }: ToolCallCardProps) {
  const [open, setOpen] = useState(false);
  const isLoading = state === "input-streaming" || state === "input-available";
  const isError = state === "output-error";
  const Icon = isError ? AlertCircle : isLoading ? Loader2 : CheckCircle2;
  const label = TOOL_LABELS[name] ?? name;

  return (
    <div className="my-2 rounded-md border border-border bg-muted/30 text-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 hover:bg-muted/60 transition-colors"
      >
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <Wrench size={14} className="text-primary" />
        <span className="font-medium text-foreground">{label}</span>
        <Icon
          size={14}
          className={`ml-auto ${isLoading ? "animate-spin text-muted-foreground" : isError ? "text-destructive" : "text-green-600"}`}
        />
      </button>
      {open && (
        <div className="px-3 pb-3 space-y-2 text-xs">
          {input != null && (
            <div>
              <div className="text-muted-foreground mb-1">Paramètres</div>
              <pre className="bg-background rounded p-2 overflow-auto max-h-40">
                {JSON.stringify(input, null, 2)}
              </pre>
            </div>
          )}
          {output != null && (
            <div>
              <div className="text-muted-foreground mb-1">Résultat</div>
              <pre className="bg-background rounded p-2 overflow-auto max-h-60">
                {JSON.stringify(output, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}