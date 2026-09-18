import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Copy, Loader2, UserPlus } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useUserRole } from "@/hooks/useUserRole";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface Brand {
  id: string;
  name: string;
}

export default function AdminCreateAccountPage() {
  const { isAdmin, loading: roleLoading } = useUserRole();
  const navigate = useNavigate();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState<"user" | "admin">("user");
  const [selected, setSelected] = useState<string[]>([]);
  const [mode, setMode] = useState<"invite" | "create">("invite");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<{ email: string; tempPassword: string | null; invited: boolean } | null>(null);

  useEffect(() => {
    supabase
      .from("clients")
      .select("id, name")
      .eq("archived", false)
      .order("name")
      .then(({ data }) => setBrands((data ?? []) as Brand[]));
  }, []);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return toast.error("Adresse e-mail invalide.");
    if (mode === "create" && password && password.length < 8)
      return toast.error("Le mot de passe doit contenir au moins 8 caractères.");
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("admin-accounts", {
      body: {
        action: mode,
        email,
        fullName,
        company,
        role,
        clientIds: selected,
        password: mode === "create" ? password : undefined,
        redirectTo: `${window.location.origin}/reset-password`,
      },
    });
    setBusy(false);
    if (error || (data as any)?.error) {
      toast.error((data as any)?.error ?? "Création impossible.");
      return;
    }
    const res = data as any;
    setCreated({ email: res.email, tempPassword: res.tempPassword, invited: res.invited });
    toast.success(
      res.existed
        ? "Compte existant mis à jour avec ces accès."
        : res.invited
          ? "Invitation envoyée par e-mail."
          : "Compte créé.",
    );
  };

  if (roleLoading) {
    return (
      <DashboardLayout>
        <div className="p-8 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="animate-spin" size={16} /> Chargement…
        </div>
      </DashboardLayout>
    );
  }

  if (!isAdmin) {
    return (
      <DashboardLayout>
        <div className="p-8 text-sm text-muted-foreground">Cette page est réservée aux administrateurs.</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 max-w-2xl space-y-6">
        <Link to="/admin/accounts" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={15} /> Comptes clients
        </Link>

        <header>
          <h1 className="font-serif text-2xl text-foreground flex items-center gap-2">
            <UserPlus size={20} /> Nouveau compte client
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Envoyez une invitation par e-mail ou créez directement le compte avec un mot de passe.
          </p>
        </header>

        {created ? (
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <div className="text-sm text-foreground">
              Compte prêt pour <strong>{created.email}</strong>.
            </div>
            {created.invited && (
              <p className="text-sm text-muted-foreground">
                Un e-mail d'invitation vient d'être envoyé : votre client choisit son mot de passe en cliquant sur le lien.
              </p>
            )}
            {created.tempPassword && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Mot de passe provisoire à transmettre à votre client :
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 rounded-xl border border-border bg-muted/40 px-3 py-2 text-sm">
                    {created.tempPassword}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => {
                      navigator.clipboard.writeText(created.tempPassword!);
                      toast.success("Mot de passe copié");
                    }}
                  >
                    <Copy size={14} /> Copier
                  </Button>
                </div>
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <Button onClick={() => navigate("/admin/accounts")}>Voir les comptes</Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setCreated(null);
                  setEmail("");
                  setFullName("");
                  setCompany("");
                  setSelected([]);
                  setPassword("");
                }}
              >
                Créer un autre compte
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <div className="grid grid-cols-2 gap-2">
              {(["invite", "create"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-xl border px-3 py-2.5 text-sm transition-colors ${
                    mode === m ? "border-primary bg-primary/5 text-foreground" : "border-border text-muted-foreground hover:bg-muted/40"
                  }`}
                >
                  {m === "invite" ? "Inviter par e-mail" : "Créer avec un mot de passe"}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <Label>Adresse e-mail</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@exemple.com" />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Nom du contact</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Marie Dupont" />
              </div>
              <div className="space-y-1.5">
                <Label>Société</Label>
                <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Exemple SA" />
              </div>
            </div>

            {mode === "create" && (
              <div className="space-y-1.5">
                <Label>Mot de passe (facultatif)</Label>
                <Input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Laissez vide pour en générer un"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label>Rôle</Label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="user">Client</option>
                <option value="admin">Administrateur</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>Marques accessibles</Label>
              {brands.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Aucune marque pour l'instant — créez-en une dans « Marques (admin) ».
                </p>
              ) : (
                <div className="space-y-1.5">
                  {brands.map((b) => (
                    <label key={b.id} className="flex items-center gap-2.5 rounded-xl border border-border px-3 py-2 text-sm cursor-pointer hover:bg-muted/40">
                      <input type="checkbox" checked={selected.includes(b.id)} onChange={() => toggle(b.id)} />
                      {b.name}
                    </label>
                  ))}
                </div>
              )}
            </div>

            <Button type="submit" disabled={busy} className="gap-2">
              {busy && <Loader2 size={15} className="animate-spin" />}
              {mode === "invite" ? "Envoyer l'invitation" : "Créer le compte"}
            </Button>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
