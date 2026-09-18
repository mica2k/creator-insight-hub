import { useEffect, useMemo, useState } from "react";
import { Loader2, Plus, Copy, Ban, KeyRound, RefreshCw } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface Brand { id: string; name: string }
interface AccessKey {
  id: string;
  code: string;
  client_id: string;
  used_by: string | null;
  used_at: string | null;
  expires_at: string | null;
  revoked: boolean;
  created_at: string;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateCode() {
  const block = () =>
    Array.from({ length: 4 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");
  return `SBX-${block()}-${block()}`;
}

const DURATIONS = [
  { value: "30", label: "30 jours" },
  { value: "90", label: "90 jours" },
  { value: "365", label: "1 an" },
  { value: "0", label: "Sans expiration" },
];

export default function AdminAccessKeysPage() {
  const { user } = useAuth();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [keys, setKeys] = useState<AccessKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [brandId, setBrandId] = useState("");
  const [duration, setDuration] = useState("90");

  const brandName = useMemo(
    () => Object.fromEntries(brands.map((b) => [b.id, b.name])),
    [brands],
  );

  const load = async () => {
    setLoading(true);
    const [{ data: b }, { data: k, error }] = await Promise.all([
      supabase.from("clients").select("id, name").eq("archived", false).order("name"),
      supabase
        .from("access_keys")
        .select("id, code, client_id, used_by, used_at, expires_at, revoked, created_at")
        .order("created_at", { ascending: false }),
    ]);
    if (error) toast.error("Impossible de charger les codes d'accès.");
    setBrands((b ?? []) as Brand[]);
    setKeys((k ?? []) as AccessKey[]);
    setLoading(false);
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const create = async () => {
    if (!brandId) {
      toast.error("Choisissez une marque.");
      return;
    }
    setBusy("create");
    const code = generateCode();
    const days = Number(duration);
    const { error } = await supabase.from("access_keys").insert({
      code,
      client_id: brandId,
      created_by: user?.id ?? null,
      expires_at: days > 0 ? new Date(Date.now() + days * 86400000).toISOString() : null,
    });
    setBusy(null);
    if (error) {
      toast.error("Création impossible.");
      return;
    }
    await navigator.clipboard.writeText(code).catch(() => {});
    toast.success(`Code ${code} créé et copié.`);
    setDialogOpen(false);
    setBrandId("");
    load();
  };

  const revoke = async (key: AccessKey) => {
    setBusy(key.id);
    const { error } = await supabase
      .from("access_keys")
      .update({ revoked: !key.revoked })
      .eq("id", key.id);
    setBusy(null);
    if (error) toast.error("Action impossible.");
    else load();
  };

  const status = (k: AccessKey) => {
    if (k.revoked) return { label: "Révoqué", cls: "bg-destructive/10 text-destructive" };
    if (k.used_by) return { label: "Utilisé", cls: "bg-primary/10 text-primary" };
    if (k.expires_at && new Date(k.expires_at) < new Date())
      return { label: "Expiré", cls: "bg-muted text-muted-foreground" };
    return { label: "Disponible", cls: "bg-emerald-500/10 text-emerald-600" };
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8">
        <div className="flex items-start justify-between gap-4 mb-7">
          <div>
            <h1 className="font-serif text-2xl text-foreground">Codes d'accès</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Générez un code après le paiement et transmettez-le à votre client.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={load} disabled={loading}>
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </Button>
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus size={15} className="mr-1.5" /> Nouveau code
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="animate-spin text-muted-foreground" />
          </div>
        ) : keys.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <KeyRound size={22} className="mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
              Aucun code pour l'instant. Créez-en un pour donner accès à une marque.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card divide-y divide-border overflow-hidden">
            {keys.map((k) => {
              const s = status(k);
              return (
                <div key={k.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
                  <div className="min-w-[160px]">
                    <div className="font-mono text-[13px] font-medium tracking-wide text-foreground">
                      {k.code}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {brandName[k.client_id] ?? "Marque supprimée"}
                    </div>
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${s.cls}`}>
                    {s.label}
                  </span>
                  <div className="text-[11px] text-muted-foreground flex-1 min-w-[140px]">
                    {k.used_at
                      ? `Utilisé le ${new Date(k.used_at).toLocaleDateString("fr-BE")}`
                      : k.expires_at
                        ? `Valable jusqu'au ${new Date(k.expires_at).toLocaleDateString("fr-BE")}`
                        : "Sans expiration"}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(k.code);
                        toast.success("Code copié");
                      }}
                    >
                      <Copy size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy === k.id}
                      onClick={() => revoke(k)}
                      className={k.revoked ? "" : "text-destructive hover:text-destructive"}
                    >
                      {busy === k.id ? <Loader2 size={14} className="animate-spin" /> : <Ban size={14} />}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau code d'accès</DialogTitle>
            <DialogDescription>
              Le code sera copié automatiquement : envoyez-le à votre client après paiement.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Marque</Label>
              <Select value={brandId} onValueChange={setBrandId}>
                <SelectTrigger><SelectValue placeholder="Choisir une marque" /></SelectTrigger>
                <SelectContent>
                  {brands.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Validité</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DURATIONS.map((d) => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
            <Button onClick={create} disabled={busy === "create"}>
              {busy === "create" && <Loader2 size={14} className="animate-spin mr-1.5" />}
              Générer le code
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
