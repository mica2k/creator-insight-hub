import { useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";
import { JackLogo } from "@/components/jack/JackLogo";
import { PENDING_CODE_KEY } from "@/pages/ActivatePage";
import { toast } from "sonner";

type Mode = "signin" | "signup" | "forgot";

const emailSchema = z.string().trim().email("Adresse e-mail invalide").max(255);
const passwordSchema = z
  .string()
  .min(8, "8 caractères minimum")
  .max(72, "72 caractères maximum");
const nameSchema = z.string().trim().min(2, "Indiquez votre nom").max(100);

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}

const STRENGTH_LABEL = ["Trop faible", "Faible", "Correct", "Solide", "Excellent"];

export default function LoginPage() {
  const { user, loading } = useAuth();
  const location = useLocation();

  const [mode, setMode] = useState<Mode>("signin");
  const [fullName, setFullName] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<null | "confirm" | "reset">(null);

  const pwScore = useMemo(() => strength(password), [password]);

  if (!loading && user) {
    const from = (location.state as any)?.from ?? "/portal";
    return <Navigate to={from} replace />;
  }

  const validate = () => {
    const e: Record<string, string> = {};
    const em = emailSchema.safeParse(email);
    if (!em.success) e.email = em.error.issues[0].message;
    if (mode !== "forgot") {
      const pw = passwordSchema.safeParse(password);
      if (!pw.success) e.password = pw.error.issues[0].message;
    }
    if (mode === "signup") {
      const n = nameSchema.safeParse(fullName);
      if (!n.success) e.fullName = n.error.issues[0].message;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy("form");
    try {
      if (mode === "signup") {
        if (accessCode.trim()) {
          sessionStorage.setItem(PENDING_CODE_KEY, accessCode.trim().toUpperCase());
        }
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/portal`,
            data: { full_name: fullName.trim() },
          },
        });
        if (error) throw error;
        if (!data.session) setSent("confirm");
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setSent("reset");
      }
    } catch (err: any) {
      const msg: string = err?.message ?? "Une erreur est survenue";
      toast.error(
        msg.includes("Invalid login credentials")
          ? "E-mail ou mot de passe incorrect."
          : msg.includes("already registered")
            ? "Un compte existe déjà avec cette adresse."
            : msg,
      );
    } finally {
      setBusy(null);
    }
  };

  const oauth = async (provider: "google" | "apple") => {
    setBusy(provider);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setBusy(null);
      toast.error("Connexion impossible pour le moment.");
      return;
    }
    if (result.redirected) return;
    setBusy(null);
  };

  if (sent) {
    return (
      <Shell>
        <div className="text-center space-y-4">
          <CheckCircle2 size={40} className="mx-auto text-primary" />
          <h2 className="font-serif text-2xl text-foreground">Vérifiez votre boîte mail</h2>
          <p className="text-sm text-muted-foreground">
            {sent === "confirm"
              ? `Nous avons envoyé un lien de confirmation à ${email}. Cliquez dessus pour activer votre compte.`
              : `Nous avons envoyé un lien de réinitialisation à ${email}.`}
          </p>
          <button
            onClick={() => {
              setSent(null);
              setMode("signin");
            }}
            className="text-sm text-primary hover:underline"
          >
            Retour à la connexion
          </button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mb-7 text-center">
        <h1 className="font-serif text-[1.75rem] leading-tight text-foreground">
          {mode === "signin" ? "Bon retour" : mode === "signup" ? "Créer votre compte" : "Mot de passe oublié"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          {mode === "signin"
            ? "Accédez à vos statistiques et à Jack."
            : mode === "signup"
              ? "Quelques secondes suffisent."
              : "Nous vous envoyons un lien sécurisé."}
        </p>
      </div>

      {mode !== "forgot" && (
        <>
          <div className="space-y-2.5">
            <OAuthButton
              onClick={() => oauth("google")}
              busy={busy === "google"}
              label="Continuer avec Google"
              icon={
                <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.76h3.57c2.08-1.92 3.27-4.74 3.27-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0012 23z" />
                  <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 010-4.22V7.05H2.18a11 11 0 000 9.9l3.66-2.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
                </svg>
              }
            />
            <OAuthButton
              onClick={() => oauth("apple")}
              busy={busy === "apple"}
              label="Continuer avec Apple"
              icon={
                <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor">
                  <path d="M16.36 12.78c.02 2.47 2.17 3.29 2.2 3.3-.02.06-.34 1.17-1.13 2.31-.68.99-1.39 1.97-2.5 1.99-1.1.02-1.45-.65-2.7-.65s-1.64.63-2.68.67c-1.08.04-1.9-1.06-2.58-2.05-1.4-2.02-2.47-5.71-1.03-8.2.71-1.24 1.99-2.02 3.38-2.04 1.06-.02 2.06.71 2.7.71.65 0 1.86-.88 3.14-.75.53.02 2.03.21 2.99 1.62-.08.05-1.79 1.04-1.77 3.09M14.3 5.4c.57-.69.95-1.65.85-2.6-.82.03-1.81.54-2.4 1.23-.53.61-.99 1.59-.87 2.53.91.07 1.85-.46 2.42-1.16" />
                </svg>
              }
            />
          </div>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px flex-1 bg-border" />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">ou par e-mail</span>
            <div className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      {mode === "forgot" && (
        <button
          onClick={() => setMode("signin")}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft size={15} /> Retour
        </button>
      )}

      <form onSubmit={submit} className="space-y-3.5" noValidate>
        {mode === "signup" && (
          <>
            <Field label="Nom complet" error={errors.fullName}>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                placeholder="Marie Dupont"
                className="auth-input"
              />
            </Field>
            <Field label="Code d'accès (reçu après paiement)">
              <input
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                placeholder="SBX-XXXX-XXXX"
                className="auth-input tracking-[0.12em]"
              />
            </Field>
          </>
        )}

        <Field label="Adresse e-mail" error={errors.email}>
          <input
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="vous@entreprise.com"
            className="auth-input"
          />
        </Field>

        {mode !== "forgot" && (
          <Field label="Mot de passe" error={errors.password}>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder="••••••••"
                className="auth-input pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {mode === "signup" && password.length > 0 && (
              <div className="pt-2">
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        i < pwScore ? "bg-primary" : "bg-border"
                      }`}
                    />
                  ))}
                </div>
                <div className="text-[11px] text-muted-foreground mt-1.5">{STRENGTH_LABEL[pwScore]}</div>
              </div>
            )}
          </Field>
        )}

        {mode === "signin" && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setMode("forgot")}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Mot de passe oublié ?
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={busy === "form"}
          className="w-full h-12 rounded-2xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {busy === "form" && <Loader2 size={16} className="animate-spin" />}
          {mode === "signin" ? "Se connecter" : mode === "signup" ? "Créer mon compte" : "Envoyer le lien"}
          {mode === "forgot" && <Mail size={16} />}
        </button>
      </form>

      {mode !== "forgot" && (
        <p className="text-center text-sm text-muted-foreground mt-5">
          {mode === "signin" ? "Pas encore de compte ?" : "Vous avez déjà un compte ?"}{" "}
          <button
            onClick={() => {
              setErrors({});
              setMode(mode === "signin" ? "signup" : "signin");
            }}
            className="text-foreground font-medium hover:underline"
          >
            {mode === "signin" ? "S'inscrire" : "Se connecter"}
          </button>
        </p>
      )}

      {mode === "signup" && (
        <p className="text-center text-[11px] leading-relaxed text-muted-foreground mt-4">
          En créant un compte, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
        </p>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <div className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-[400px]">
          <div className="flex flex-col items-center mb-8">
            <JackLogo size={44} />
            <div className="mt-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Portail StreamBox
            </div>
          </div>
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-[0_18px_50px_-30px_hsl(var(--foreground)/0.35)]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      {children}
      {error && <div className="text-xs text-destructive">{error}</div>}
    </div>
  );
}

function OAuthButton({
  onClick,
  busy,
  label,
  icon,
}: {
  onClick: () => void;
  busy: boolean;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="w-full h-12 flex items-center justify-center gap-2.5 rounded-2xl border border-border bg-background hover:bg-muted/60 active:scale-[0.99] transition-all text-sm font-medium disabled:opacity-60"
    >
      {busy ? <Loader2 size={16} className="animate-spin" /> : icon}
      {label}
    </button>
  );
}
