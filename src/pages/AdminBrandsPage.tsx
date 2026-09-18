import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Plus, Pencil, Trash2, RefreshCw, Building2, PlugZap } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface Brand {
  id: string;
  name: string;
  industry: string | null;
  logo_url: string | null;
  description: string | null;
  archived: boolean;
}

const emptyForm = { name: "", industry: "", logo_url: "", description: "" };

export default function AdminBrandsPage() {
  const { user } = useAuth();
  const { isAdmin, loading: roleLoading } = useUserRole();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [toDelete, setToDelete] = useState<Brand | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("clients")
      .select("id, name, industry, logo_url, description, archived")
      .order("name");
    if (error) toast.error("Impossible de charger les marques.");
    setBrands((data ?? []) as Brand[]);
    setLoading(false);
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (b: Brand) => {
    setEditing(b);
    setForm({
      name: b.name,
      industry: b.industry ?? "",
      logo_url: b.logo_url ?? "",
      description: b.description ?? "",
    });
    setDialogOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast.error("Le nom de la marque est obligatoire.");
      return;
    }
    setBusy("save");
    const payload = {
      name: form.name.trim(),
      industry: form.industry.trim() || null,
      logo_url: form.logo_url.trim() || null,
      description: form.description.trim() || null,
    };
    const { error } = editing
      ? await supabase.from("clients").update(payload).eq("id", editing.id)
      : await supabase.from("clients").insert({ ...payload, created_by: user?.id ?? null });
    setBusy(null);
    if (error) {
      toast.error("Enregistrement impossible.");
      return;
    }
    toast.success(editing ? "Marque mise à jour" : "Marque créée");
    setDialogOpen(false);
    load();
  };

  const remove = async () => {
    if (!toDelete) return;
    setBusy(toDelete.id);
    const { error } = await supabase.from("clients").delete().eq("id", toDelete.id);
    setBusy(null);
    setToDelete(null);
    if (error) {
      toast.error("Suppression impossible — cette marque a peut-être des données liées.");
      return;
    }
    toast.success("Marque supprimée");
    load();
  };

  const importSocial = async (b: Brand) => {
    setBusy(b.id);
    const { data, error } = await supabase.functions.invoke("youtube-sync", {
      body: { clientId: b.id },
    });
    setBusy(null);
    if (error || data?.error) {
      toast.error(data?.error ?? "L'import a échoué. Vérifiez la connexion sociale.");
      return;
    }
    toast.success(
      `${data.videos} vidéo(s) importée(s) — ${Number(data.followers ?? 0).toLocaleString("fr-FR")} abonnés`,
    );
  };

  if (roleLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-20">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (!isAdmin) {
    return (
      <DashboardLayout>
        <div className="max-w-xl mx-auto py-20 text-center">
          <h1 className="font-serif text-2xl font-medium text-foreground">Accès réservé</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Cette page est réservée aux administrateurs de l'agence.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto py-4 md:py-8 px-2">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl font-medium text-foreground tracking-tight">Marques</h1>
            <p className="text-sm text-muted-foreground mt-2 max-w-xl">
              Créez, modifiez ou supprimez les marques de l'agence, et lancez l'import de leurs
              données sociales.
            </p>
          </div>
          <Button onClick={openCreate} className="gap-2">
            <Plus size={16} /> Nouvelle marque
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : brands.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <Building2 className="w-6 h-6 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
              Aucune marque pour le moment. Créez la première.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {brands.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4"
              >
                <div className="w-11 h-11 rounded-xl bg-muted/60 flex items-center justify-center shrink-0 overflow-hidden">
                  {b.logo_url ? (
                    <img src={b.logo_url} alt={b.name} className="w-full h-full object-cover" />
                  ) : (
                    <Building2 className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] font-semibold text-foreground truncate">{b.name}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {b.industry || "Secteur non renseigné"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    disabled={busy === b.id}
                    onClick={() => importSocial(b)}
                  >
                    {busy === b.id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <RefreshCw size={14} />
                    )}
                    Importer les données
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(b)} aria-label="Modifier">
                    <Pencil size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setToDelete(b)}
                    aria-label="Supprimer"
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 rounded-xl border border-border bg-card p-4 flex items-center gap-3">
          <PlugZap className="w-4 h-4 text-muted-foreground shrink-0" />
          <p className="text-xs text-muted-foreground">
            L'import utilise le compte social relié à la marque.{" "}
            <Link to="/connections" className="text-primary underline underline-offset-2">
              Gérer les connexions sociales
            </Link>
          </p>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Modifier la marque" : "Nouvelle marque"}</DialogTitle>
            <DialogDescription>
              Ces informations apparaissent dans le portail client.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="name">Nom</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="StreamBox"
              />
            </div>
            <div>
              <Label htmlFor="industry">Secteur</Label>
              <Input
                id="industry"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                placeholder="E-commerce, sport, food…"
              />
            </div>
            <div>
              <Label htmlFor="logo">Logo (URL)</Label>
              <Input
                id="logo"
                value={form.logo_url}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                placeholder="https://…"
              />
            </div>
            <div>
              <Label htmlFor="desc">Description</Label>
              <Textarea
                id="desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={save} disabled={busy === "save"}>
              {busy === "save" && <Loader2 size={14} className="animate-spin mr-2" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer « {toDelete?.name} » ?</AlertDialogTitle>
            <AlertDialogDescription>
              Les contenus, statistiques et rapports liés à cette marque seront également perdus.
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={remove}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
