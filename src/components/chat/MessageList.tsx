import ReactMarkdown from "react-markdown";
import type { UIMessage } from "ai";
import { ToolCallCard } from "./ToolCallCard";
import { ChartRenderer } from "./ChartRenderer";
import { JackLogo } from "@/components/jack/JackLogo";
import { ExternalLink } from "lucide-react";

interface MessageListProps {
  messages: UIMessage[];
  status: string;
  onOpenArtifact?: (artifact: ArtifactPayload) => void;
}

export type ArtifactPayload =
  | { kind: "chart"; title: string; spec: any }
  | { kind: "table"; title: string; rows: any[] }
  | { kind: "report"; title: string; markdown: string };

export function MessageList({ messages, status, onOpenArtifact }: MessageListProps) {
  return (
    <div className="space-y-8 pb-32">
      {messages.map((m) => (
        <MessageRow key={m.id} message={m} onOpenArtifact={onOpenArtifact} />
      ))}
      {status === "submitted" && (
        <div className="flex items-start gap-3 animate-fade-in">
          <JackLogo size={26} />
          <span className="font-serif italic text-foreground/60 pt-0.5 jack-shimmer">Jack réfléchit…</span>
        </div>
      )}
      <style>{`
        .jack-shimmer {
          background: linear-gradient(90deg, hsl(var(--foreground) / 0.35) 0%, hsl(var(--foreground)) 50%, hsl(var(--foreground) / 0.35) 100%);
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: jackShimmer 1.6s linear infinite;
        }
        @keyframes jackShimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
      `}</style>
    </div>
  );
}

function MessageRow({ message, onOpenArtifact }: { message: UIMessage; onOpenArtifact?: (a: ArtifactPayload) => void }) {
  if (message.role === "user") {
    const text = (message.parts ?? [])
      .filter((p: any) => p.type === "text")
      .map((p: any) => p.text)
      .join("");
    return (
      <div className="flex justify-end">
        <div className="max-w-[78%] rounded-2xl rounded-tr-md bg-card border border-border px-4 py-2.5 text-[15px] text-foreground whitespace-pre-wrap">
          {text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <JackLogo size={26} className="mt-0.5" />
      <div className="flex-1 min-w-0 space-y-3">
        {(message.parts ?? []).map((part: any, i: number) => {
          if (part.type === "text") {
            return (
              <div key={i} className="prose-jack max-w-none">
                <ReactMarkdown>{part.text}</ReactMarkdown>
              </div>
            );
          }
          if (typeof part.type === "string" && part.type.startsWith("tool-")) {
            const toolName = part.type.slice("tool-".length);
            const output = part.output;
            if (toolName === "generate_chart" && output?.chart) {
              return (
                <div key={i} className="space-y-2">
                  <ToolCallCard name={toolName} state={part.state} input={part.input} output={part.output} />
                  <div className="rounded-xl border border-border bg-card overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-border">
                      <span className="text-xs font-medium text-foreground">{output.chart.title || "Graphique"}</span>
                      {onOpenArtifact && (
                        <button
                          onClick={() => onOpenArtifact({ kind: "chart", title: output.chart.title || "Graphique", spec: output.chart })}
                          className="text-[11px] flex items-center gap-1 text-primary hover:underline"
                        >
                          <ExternalLink size={11} /> Ouvrir dans le panneau
                        </button>
                      )}
                    </div>
                    <div className="p-3"><ChartRenderer spec={output.chart} /></div>
                  </div>
                </div>
              );
            }
            return (
              <ToolCallCard
                key={i}
                name={toolName}
                state={part.state}
                input={part.input}
                output={part.output}
              />
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}