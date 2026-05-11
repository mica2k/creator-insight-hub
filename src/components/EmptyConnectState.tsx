import { Link } from "react-router-dom";
import { PlugZap } from "lucide-react";

interface Props {
  title?: string;
  description?: string;
}

export function EmptyConnectState({
  title = "Aucune donnée à afficher",
  description = "Connectez vos comptes sociaux (YouTube, Instagram, Facebook, TikTok) pour voir vos vraies données ici.",
}: Props) {
  return (
    <div className="flex flex-1 items-center justify-center min-h-[60vh] p-6">
      <div className="max-w-md text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-card border border-border flex items-center justify-center mb-5">
          <PlugZap className="w-6 h-6 text-accent" />
        </div>
        <h2 className="font-serif text-2xl font-medium text-foreground mb-2">{title}</h2>
        <p className="text-sm text-muted-foreground leading-relaxed mb-6">{description}</p>
        <Link
          to="/connections"
          className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          Connecter un compte
        </Link>
      </div>
    </div>
  );
}