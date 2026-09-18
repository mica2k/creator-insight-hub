import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { JackLogo } from "@/components/jack/JackLogo";
import { toast } from "sonner";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("8 caractères minimum");
    if (password !== confirm) return setError("Les deux mots de passe ne correspondent pas");
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      toast.error(err.message);
      return;
    }
    toast.success("Mot de passe mis à jour");
    navigate("/portal", { replace: true });
  };

  return (
    <div className="min-h-[100dvh] bg-background flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-[400px]">
        <div className="flex flex-col items-center mb-8">
          <JackLogo size={44} />
          <div className="mt-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Portail StreamBox
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-[0_18px_50px_-30px_hsl(var(--foreground)/0.35)]">
          <div className="text-center mb-6">
            <ShieldCheck size={34} className="mx-auto text-primary mb-3" />
            <h1 className="font-serif text-2xl text-foreground">Nouveau mot de passe</h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              Choisissez un mot de passe sûr pour votre compte.
            </p>
          </div>

          {!ready ? (
            <p className="text-sm text-muted-foreground text-center">
              Ouvrez cette page depuis le lien reçu par e-mail pour continuer.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-3.5" noValidate>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Mot de passe</label>
                <div className="relative">
                  <input
                    type={show ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className="auth-input pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={show ? "Masquer" : "Afficher"}
                  >
                    {show ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Confirmer</label>
                <input
                  type={show ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="auth-input"
                />
              </div>

              {error && <div className="text-xs text-destructive">{error}</div>}

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {busy && <Loader2 size={16} className="animate-spin" />} Enregistrer
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
