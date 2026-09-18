import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { KeyRound, Loader2, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { JackLogo } from "@/components/jack/JackLogo";
import { toast } from "sonner";

export const PENDING_CODE_KEY = "sb_pending_access_code";

export default function ActivatePage() {
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const pending = sessionStorage.getItem(PENDING_CODE_KEY);
    if (pending) setCode(pending);
  }, []);

  const redeem = async (value: string) => {
    const clean = value.trim().toUpperCase();
    if (clean.length < 4) {
      setError("Saisissez le code reçu après votre paiement.");
      return;
    }
    setBusy(true);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc("redeem_access_key", { _code: clean });
    setBusy(false);
    if (rpcError) {
      setError(rpcError.message || "Ce code n'est pas valide.");
      return;
    }
    sessionStorage.removeItem(PENDING_CODE_KEY);
    const name = (data as any)?.[0]?.client_name;
    toast.success(name ? `Bienvenue dans l'espace ${name}` : "Espace activé");
    navigate("/portal", { replace: true });
  };

  if (authLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="w-6 h-6 border-2 border-foreground/30 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <div className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-[420px]">
          <div className="flex flex-col items-center mb-8">
            <JackLogo size={44} />
            <div className="mt-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Portail StreamBox
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-[0_18px_50px_-30px_hsl(var(--foreground)/0.35)]">
            <div className="text-center mb-6">
              <div className="mx-auto w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center mb-3">
                <KeyRound size={20} className="text-primary" />
              </div>
              <h1 className="font-serif text-[1.6rem] leading-tight text-foreground">
                Activez votre espace
              </h1>
              <p className="text-sm text-muted-foreground mt-1.5">
                Saisissez le code d'accès reçu après votre paiement.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                redeem(code);
              }}
              className="space-y-3.5"
              noValidate
            >
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Code d'accès</label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="SBX-XXXX-XXXX"
                  autoFocus
                  className="auth-input tracking-[0.18em] font-medium text-center"
                />
                {error && <div className="text-xs text-destructive">{error}</div>}
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-primary text-primary-foreground text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.99] transition-all"
              >
                {busy && <Loader2 size={16} className="animate-spin" />}
                Activer mon espace
              </button>
            </form>

            <p className="text-xs text-muted-foreground text-center mt-5">
              Vous n'avez pas de code ? Contactez StreamBox à{" "}
              <a href="mailto:michael@streambox.be" className="text-primary hover:underline">
                michael@streambox.be
              </a>
              .
            </p>
          </div>

          <div className="mt-5 flex items-center justify-center gap-3 text-xs text-muted-foreground">
            <span className="truncate max-w-[220px]">{user?.email}</span>
            <button
              onClick={async () => {
                await signOut();
                navigate("/login", { replace: true });
              }}
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <LogOut size={13} /> Se déconnecter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
