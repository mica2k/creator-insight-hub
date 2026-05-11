import ReactMarkdown from "react-markdown";
import type { UIMessage } from "ai";
import { ToolCallCard } from "./ToolCallCard";
import { ChartRenderer } from "./ChartRenderer";
import { Sparkles, User } from "lucide-react";

interface MessageListProps {
  messages: UIMessage[];
  status: string;
}

export function MessageList({ messages, status }: MessageListProps) {
  return (
    <div className="space-y-6 pb-32">
      {messages.map((m) => (
        <MessageRow key={m.id} message={m} />
      ))}
      {status === "submitted" && (
        <div className="flex items-start gap-3 animate-fade-in">
          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Sparkles size={14} className="text-primary" />
          </div>
          <div className="flex items-center gap-1 pt-1.5">
            <span className="w-2 h-2 rounded-full bg-primary/60 animate-pulse" />
            <span className="w-2 h-2 rounded-full bg-primary/60 animate-pulse [animation-delay:200ms]" />
            <span className="w-2 h-2 rounded-full bg-primary/60 animate-pulse [animation-delay:400ms]" />
          </div>
        </div>
      )}
    </div>
  );
}

function MessageRow({ message }: { message: UIMessage }) {
  if (message.role === "user") {
    const text = (message.parts ?? [])
      .filter((p: any) => p.type === "text")
      .map((p: any) => p.text)
      .join("");
    return (
      <div className="flex items-start gap-3 justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-4 py-2.5 text-sm whitespace-pre-wrap">
          {text}
        </div>
        <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0">
          <User size={14} className="text-secondary-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
        <Sparkles size={14} className="text-primary" />
      </div>
      <div className="flex-1 min-w-0 space-y-2">
        {(message.parts ?? []).map((part: any, i: number) => {
          if (part.type === "text") {
            return (
              <div key={i} className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground prose-a:text-primary prose-table:text-sm">
                <ReactMarkdown>{part.text}</ReactMarkdown>
              </div>
            );
          }
          if (typeof part.type === "string" && part.type.startsWith("tool-")) {
            const toolName = part.type.slice("tool-".length);
            const output = part.output;
            // Special-case generate_chart: render a chart inline
            if (toolName === "generate_chart" && output?.chart) {
              return (
                <div key={i}>
                  <ToolCallCard
                    name={toolName}
                    state={part.state}
                    input={part.input}
                    output={part.output}
                  />
                  <ChartRenderer spec={output.chart} />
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