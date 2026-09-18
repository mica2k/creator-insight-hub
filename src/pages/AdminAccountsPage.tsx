import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Loader2, Mail, Search, Trash2, UserPlus, Users, X } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  company: string | null;
  created_at: string;
}

interface Brand {
  id: string;
  name: string;
}

interface Invitation {
  id: string;
  email: string;
  client_id: string | null;
  role: string;
  token: string;
  status: string;
  expires_at: string;
  created_at: string;
}

export default function AdminAccountsPage() {
  const { user } = useAuth();
  const { isAdmin, loading: roleLoading } = useUserRole();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [links, setLinks] = useState<{ user_id: string; client_id: string }[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteBrand, setInviteBrand] = useState<string>("");
  const [inviteRole, setInviteRole] = useState<"user" | "admin">("user");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    const [p, b, l, i] = await Promise.all([
      supabase.from("profiles").select("id, email, full_name, company, created_at").order("created_at", { ascending: false }),
      supabase.from("clients").select("id, name").eq("archived", false).order("name"),
      supabase.from("user_clients").select("user_id, client_id"),
      supabase.from("invitations").select("*").order("created_at", { ascending: false }),
    ]);
    if (p.error || b.error || l.error || i.error) toast.error("Impossible de charger les comptes.");
    setProfiles((p.data ?? []) as Profile[]);
    setBrands((b.data ?? []) as Brand[]);
    setLinks((l.data ?? []) as any);
    setInvitations((i.data ?? []) as Invitation[]);
    setLoading(false);
  };

  useEffect(() => {
    if (user && isAdmin) load();
  }, [user, isAdmin]);

  const brandName = (id: string | null) => brands.find((b) => b.id === id)?.name ?? "—";

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return profiles;
    return profiles.filter(
      (p) => p.email?.toLowerCase().includes(n) || p.full_name?.toLowerCase().includes(n),
    );
  }, [profiles, q]);

  const inviteLink = (token: string) => `${window.location.origin}/invite/${token}`;

  const copy = async (token: string) => {
    await navigator.clipboard.writeText(inviteLink(token));
    toast.success("Lien d'invitation copié");
  };

  const sendInvite = async () => {
    const email = inviteEmail.trim().toLowerCase();
    if (!email.includes("@")) {
      toast.error("Adresse e-mail invalide.");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase
      .from("invitations")
      .insert({
        email,
        client_id: inviteBrand || null,
        role: inviteRole,
        invited_by: user?.id ?? null,
      })
      .select("token")
      .single();
    if (error) {
      setBusy(false);
      toast.error("Impossible de créer l'invitation.");
      return;
    }

    const { data: mail, error: mailError } = await supabase.functions.invoke("admin-accounts", {
      body: {
        action: "invite",
        email,
        role: inviteRole,
        clientIds: inviteBrand ? [inviteBrand] : [],
        redirectTo: `${window.location.origin}/reset-password`,
      },
    });
    setBusy(false);

    if (mailError || (mail as any)?.error) {
      await navigator.clipboard.writeText(inviteLink(data!.token));
      toast.warning("E-mail non envoyé — le lien d'invitation est copié, envoyez-le vous-même.");
    } else if ((mail as any)?.existed) {
      toast.success("Ce client avait déjà un compte : ses accès ont été mis à jour.");
    } else {
      toast.success("Invitation envoyée par e-mail.");
    }
    setInviteOpen(false);
    setInviteEmail("");
    setInviteBrand("");
    setInviteRole("user");
    load();
  };

  const cancelInvite = async (inv: Invitation) => {
    const { error } = await supabase.from("invitations").update({ status: "cancelled" }).eq("id", inv.id);
    if (error) toast.error("Impossible d'annuler l'invitation.");
    else {
      toast.success("Invitation annulée");
      load();
    }
  };

  const deleteInvite = async (inv: Invitation) => {
    const { error } = await supabase.from("invitations").delete().eq("id", inv.id);
    if (error) toast.error("Suppression impossible.");
    else load();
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

  const pending = invitations.filter((i) => i.status === "pending");

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 space-y-8 max-w-5xl">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl text-foreground flex items-center gap-2">
              <Users size={20} /> Comptes clients
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Invitez vos clients et gérez les marques auxquelles ils ont accès.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild className="gap-2">
              <Link to="/admin/accounts/new">
                <UserPlus size={16} /> Créer un compte
              </Link>
            </Button>
            <Button onClick={() => setInviteOpen(true)} className="gap-2">
              <Mail size={16} /> Inviter par e-mail
            </Button>
          </div>
        </header>

        <section className="space-y-3">
          <div className="relative max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher un client…"
              className="pl-9"
            />
          </div>

          {loading ? (
            <div className="text-sm text-muted-foreground">Chargement…</div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
              Aucun compte pour le moment. Invitez votre premier client.
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card divide-y divide-border">
              {filtered.map((p) => {
                const count = links.filter((l) => l.user_id === p.id).length;
                return (
                  <Link
                    key={p.id}
                    to={`/admin/accounts/${p.id}`}
                    className="flex items-center justify-between gap-3 p-4 hover:bg-muted/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">
                        {p.full_name || p.email || "Compte sans nom"}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">{p.email}</div>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {count} marque{count > 1 ? "s" : ""}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Mail size={15} /> Invitations en attente
          </h2>
          {pending.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Aucune invitation en attente.
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card divide-y divide-border">
              {pending.map((inv) => (
                <div key={inv.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-foreground truncate">{inv.email}</div>
                    <div className="text-xs text-muted-foreground">
                      {brandName(inv.client_id)} · expire le{" "}
                      {new Date(inv.expires_at).toLocaleDateString("fr-FR")}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" className="gap-1.5" onClick={() => copy(inv.token)}>
                      <Copy size={14} /> Copier le lien
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => cancelInvite(inv)} title="Annuler">
                      <X size={15} />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteInvite(inv)} title="Supprimer">
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Inviter un client</DialogTitle>
            <DialogDescription>
              Un lien d'invitation est généré et copié : envoyez-le par e-mail à votre client.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Adresse e-mail</Label>
              <Input
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="client@exemple.com"
                type="email"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Marque</Label>
              <select
                value={inviteBrand}
                onChange={(e) => setInviteBrand(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="">Aucune marque pour l'instant</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Rôle</Label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as any)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="user">Client</option>
                <option value="admin">Administrateur</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setInviteOpen(false)}>Annuler</Button>
            <Button onClick={sendInvite} disabled={busy} className="gap-2">
              {busy && <Loader2 size={15} className="animate-spin" />} Créer l'invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
