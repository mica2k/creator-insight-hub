import { X } from "lucide-react";
import { ChartRenderer } from "@/components/chat/ChartRenderer";
import ReactMarkdown from "react-markdown";
import type { ArtifactPayload } from "@/components/chat/MessageList";

interface ArtifactPanelProps {
  artifact: ArtifactPayload | null;
  onClose: () => void;
}

export function ArtifactPanel({ artifact, onClose }: ArtifactPanelProps) {
  if (!artifact) return null;
  return (
    <aside className="hidden lg:flex w-[480px] shrink-0 flex-col border-l border-border bg-card h-screen animate-fade-in">
      <div className="h-14 flex items-center justify-between px-4 border-b border-border shrink-0">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Artifact</div>
          <div className="text-sm font-medium text-foreground truncate">{artifact.title}</div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
          aria-label="Fermer"
        >
          <X size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {artifact.kind === "chart" && <ChartRenderer spec={artifact.spec} />}
        {artifact.kind === "report" && (
          <div className="prose-jack max-w-none">
            <ReactMarkdown>{artifact.markdown}</ReactMarkdown>
          </div>
        )}
        {artifact.kind === "table" && (
          <pre className="text-xs text-foreground bg-muted rounded-lg p-3 overflow-auto">{JSON.stringify(artifact.rows, null, 2)}</pre>
        )}
      </div>
    </aside>
  );
}