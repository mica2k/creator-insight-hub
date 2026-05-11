import { cn } from "@/lib/utils";

interface JackLogoProps {
  size?: number;
  className?: string;
  showWordmark?: boolean;
}

export function JackLogo({ size = 28, className, showWordmark = false }: JackLogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className="rounded-full bg-foreground text-background flex items-center justify-center shrink-0 relative"
        style={{ width: size, height: size }}
      >
        <span
          className="font-serif italic font-semibold leading-none"
          style={{ fontSize: size * 0.55, transform: "translateY(1px)" }}
        >
          J
        </span>
        <span
          className="absolute rounded-full bg-primary"
          style={{
            width: size * 0.18,
            height: size * 0.18,
            right: -size * 0.04,
            bottom: -size * 0.02,
            boxShadow: "0 0 0 2px hsl(var(--background))",
          }}
        />
      </div>
      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="font-serif text-base font-semibold text-foreground tracking-tight">Jack</span>
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium">by StreamBox</span>
        </div>
      )}
    </div>
  );
}