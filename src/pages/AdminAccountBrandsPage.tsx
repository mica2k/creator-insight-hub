import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Building2, Loader2, ShieldCheck } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface Brand {
  id: string;
  name: string;
  industry: string | null;
}

export default function AdminAccountBrandsPage() {
  const { userId } = useParams();
  const { user } = useAuth();
  const { isAdmin, loading: roleLoading } = useUserRole();

  const [profile, setProfile] = useState<{ email: string | null; full_name: string | null } | null>(null);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [granted, setGranted] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    if (!userId) return;
    setLoading(true);
    const [p, b, l, r] = await Promise.all([
      supabase.from("profiles").select("email, full_name").eq("id", userId).maybeSingle(),
      supabase.from("clients").select("id, name, industry").eq("archived", false).order("name"),
      supabase.from("user_clients").select("client_id").eq("user_id", userId),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);
    if (p.error || b.error || l.error || r.error) toast.error("Chargement impossible.");
    setProfile(p.data as any);
    setBrands((b.data ?? []) as Brand[]);
    setGranted(((l.data ?? []) as any[]).map((x) => x.client_id));
    setRoles(((r.data ?? []) as any[]).map((x) => x.role));
    setLoading(false);
  };

  useEffect(() => {
    if (user && isAdmin) load();
  }, [user, isAdmin, userId]);

  const toggleBrand = async (brandId: string, on: boolean) => {
    setBusy(brandId);
    if (on) {
      const { error } = await supabase.from("user_clients").insert({ user_id: userId, client_id: brandId });
      if (error) toast.error("Impossible d'accorder l'accès.");
      else setGranted((g) => [...g, brandId]);
    } else {
      const { error } = await supabase
        .from("user_clients")
        .delete()
        .eq("user_id", userId!)
        .eq("client_id", brandId);
      if (error) toast.error("Impossible de retirer l'accès.");
      else setGranted((g) => g.filter((id) => id !== brandId));
    }
    setBusy(null);
  };

  const toggleAdmin = async (on: boolean) => {
    setBusy("role");
    if (on) {
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: "admin" });
      if (error) toast.error("Impossible de donner le rôle administrateur.");
      else setRoles((r) => [...r, "admin"]);
    } else {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", userId!).eq("role", "admin");
      if (error) toast.error("Impossible de retirer le rôle administrateur.");
      else setRoles((r) => r.filter((x) => x !== "admin"));
    }
    setBusy(null);
  };

  if (roleLoading || loading) {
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
      <div className="p-4 md:p-6 space-y-6 max-w-3xl">
        <Link to="/admin/accounts" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={15} /> Comptes clients
        </Link>

        <header>
          <h1 className="font-serif text-2xl text-foreground">
            {profile?.full_name || profile?.email || "Compte"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{profile?.email}</p>
        </header>

        <section className="rounded-2xl border border-border bg-card p-4 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck size={18} className="mt-0.5 text-muted-foreground" />
            <div>
              <div className="text-sm font-medium text-foreground">Administrateur</div>
              <div className="text-xs text-muted-foreground">
                Accès complet à toutes les marques et à la gestion des comptes.
              </div>
            </div>
          </div>
          <Switch
            checked={roles.includes("admin")}
            disabled={busy === "role"}
            onCheckedChange={toggleAdmin}
          />
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Building2 size={15} /> Marques accessibles
          </h2>
          {brands.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Aucune marque créée.{" "}
              <Link to="/admin/brands" className="underline">Créer une marque</Link>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card divide-y divide-border">
              {brands.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <div className="text-sm text-foreground truncate">{b.name}</div>
                    {b.industry && <div className="text-xs text-muted-foreground">{b.industry}</div>}
                  </div>
                  <Switch
                    checked={granted.includes(b.id)}
                    disabled={busy === b.id}
                    onCheckedChange={(on) => toggleBrand(b.id, on)}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        <div>
          <Button asChild variant="outline">
            <Link to="/admin/brands">Gérer les marques</Link>
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
