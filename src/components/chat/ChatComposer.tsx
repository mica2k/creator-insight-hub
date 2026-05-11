import { useEffect, useRef, useState } from "react";
import { ArrowUp, Square } from "lucide-react";

interface ChatComposerProps {
  onSend: (text: string) => void;
  onStop?: () => void;
  status: string;
  placeholder?: string;
  autoFocus?: boolean;
}

export function ChatComposer({ onSend, onStop, status, placeholder, autoFocus }: ChatComposerProps) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (status === "ready") ref.current?.focus();
  }, [status]);

  const submit = () => {
    const text = value.trim();
    if (!text || busy) return;
    onSend(text);
    setValue("");
  };

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); submit(); }}
      className="relative w-full rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-within:border-foreground/30 transition-colors"
    >
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        rows={1}
        placeholder={placeholder ?? "Demande à Jack…"}
        className="w-full resize-none bg-transparent px-5 py-4 pr-14 text-[15px] placeholder:text-muted-foreground focus:outline-none min-h-[60px] max-h-48"
        style={{ height: "auto" }}
        onInput={(e) => {
          const t = e.currentTarget;
          t.style.height = "auto";
          t.style.height = Math.min(t.scrollHeight, 192) + "px";
        }}
      />
      <button
        type={busy ? "button" : "submit"}
        onClick={busy ? onStop : undefined}
        disabled={!busy && !value.trim()}
        className="absolute right-2 bottom-2 w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors"
      >
        {busy ? <Square size={14} fill="currentColor" /> : <ArrowUp size={16} />}
      </button>
    </form>
  );
}