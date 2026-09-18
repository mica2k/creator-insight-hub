import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { EmptyPortalState } from "@/components/portal/EmptyPortalState";
import { useClients } from "@/hooks/useClients";
import { useUserRole } from "@/hooks/useUserRole";
import { GUEST_STATUS, statusLabel, statusClass } from "@/lib/podcast";
import { Plus, Pencil, Trash2, Search, User } from "lucide-react";
import { toast } from "sonner";

const EMPTY = {
  name: "",
  role_title: "",
  company: "",
  email: "",
  avatar_url: "",
  linkedin_url: "",
  status: "contacted",
  scheduled_at: "",
  notes: "",
};

export default function PortalGuests() {
  const { activeClient } = useClients();
  const { isAdmin } = useUserRole();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>(EMPTY);

  const { data: guests = [], isLoading } = useQuery({
    queryKey: ["guests", activeClient?.id],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("guests")
        .select("*")
        .eq("client_id", activeClient!.id)
        .order("scheduled_at", { ascending: true, nullsFirst: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return guests;
    return guests.filter(
      (g: any) =>
        g.name?.toLowerCase().includes(needle) ||
        g.company?.toLowerCase().includes(needle) ||
        g.role_title?.toLowerCase().includes(needle),
    );
  }, [guests, q]);

  const columns = GUEST_STATUS.map((s) => ({
    key: s,
    items: filtered.filter((g: any) => g.status === s),
  }));

  const openNew = () => { setForm(EMPTY); setEditing({ id: null }); };
  const openEdit = (g: any) => {
    setForm({
      name: g.name ?? "",
      role_title: g.role_title ?? "",
      company: g.company ?? "",
      email: g.email ?? "",
      avatar_url: g.avatar_url ?? "",
      linkedin_url: g.linkedin_url ?? "",
      status: g.status ?? "contacted",
      scheduled_at: g.scheduled_at ? g.scheduled_at.slice(0, 10) : "",
      notes: g.notes ?? "",
    });
    setEditing(g);
  };

  const save = async () => {
    if (!form.name.trim()) return toast.error("Le nom est obligatoire.");
    const payload: any = {
      client_id: activeClient!.id,
      name: form.name.trim(),
      role_title: form.role_title || null,
      company: form.company || null,
      email: form.email || null,
      avatar_url: form.avatar_url || null,
      linkedin_url: form.linkedin_url || null,
      status: form.status,
      scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null,
      notes: form.notes || null,
    };
    const { error } = editing?.id
      ? await supabase.from("guests").update(payload).eq("id", editing.id)
      : await supabase.from("guests").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(editing?.id ? "Invité mis à jour" : "Invité ajouté");
    setEditing(null);
    qc.invalidateQueries({ queryKey: ["guests", activeClient?.id] });
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("guests").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["guests", activeClient?.id] });
  };

  return (
    <PortalLayout
      title="Invités"
      subtitle={activeClient ? `${guests.length} invité(s) — ${activeClient.name}` : "Aucune marque sélectionnée"}
      actions={
        isAdmin && activeClient ? (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground text-background px-3.5 py-1.5 text-xs font-medium"
          >
            <Plus size={14} /> Nouvel invité
          </button>
        ) : undefined
      }
    >
      {!activeClient ? (
        <EmptyPortalState
          title="Aucune marque associée"
          description="Votre compte n'est encore rattaché à aucun podcast. Contactez StreamBox pour obtenir l'accès."
        />
      ) : (
        <div className="space-y-5">
          <div className="relative max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher un invité…"
              className="w-full rounded-xl border border-border bg-card pl-9 pr-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          {isLoading ? (
            <div className="text-sm text-muted-foreground">Chargement…</div>
          ) : guests.length === 0 ? (
            <EmptyPortalState
              title="Aucun invité"
              description="Le pipeline des invités du podcast s'affichera ici : contactés, confirmés, enregistrés puis publiés."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {columns.map((col) => (
                <div key={col.key} className="rounded-2xl border border-border bg-card p-3">
                  <div className="flex items-center justify-between mb-2.5 px-1">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      {statusLabel(col.key)}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{col.items.length}</span>
                  </div>
                  <div className="space-y-2">
                    {col.items.map((g: any) => (
                      <div key={g.id} className="rounded-xl border border-border bg-background p-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-muted overflow-hidden shrink-0 flex items-center justify-center">
                            {g.avatar_url ? (
                              <img src={g.avatar_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <User size={14} className="text-muted-foreground" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-medium truncate">{g.name}</div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              {[g.role_title, g.company].filter(Boolean).join(" · ") || "—"}
                            </div>
                            {g.scheduled_at && (
                              <div className="text-[11px] text-muted-foreground mt-1">
                                {new Date(g.scheduled_at).toLocaleDateString("fr-FR")}
                              </div>
                            )}
                          </div>
                        </div>
                        {isAdmin && (
                          <div className="flex justify-end gap-1 mt-1">
                            <button onClick={() => openEdit(g)} className="p-1.5 text-muted-foreground hover:text-foreground">
                              <Pencil size={13} />
                            </button>
                            <button onClick={() => remove(g.id)} className="p-1.5 text-muted-foreground hover:text-destructive">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                    {col.items.length === 0 && (
                      <div className="text-[11px] text-muted-foreground px-1 py-2">Personne ici.</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
          <div className="mt-10 w-full max-w-lg rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="font-serif text-xl">{editing.id ? "Modifier l'invité" : "Nouvel invité"}</h2>
            <Field label="Nom"><input className="auth-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Fonction"><input className="auth-input" value={form.role_title} onChange={(e) => setForm({ ...form, role_title: e.target.value })} /></Field>
              <Field label="Société"><input className="auth-input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="E-mail"><input className="auth-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="LinkedIn"><input className="auth-input" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Statut">
                <select className="auth-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {GUEST_STATUS.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                </select>
              </Field>
              <Field label="Date d'enregistrement">
                <input type="date" className="auth-input" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} />
              </Field>
            </div>
            <Field label="Photo (URL)"><input className="auth-input" value={form.avatar_url} onChange={(e) => setForm({ ...form, avatar_url: e.target.value })} /></Field>
            <Field label="Notes"><textarea className="auth-input min-h-[70px]" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditing(null)} className="rounded-full border border-border px-4 py-1.5 text-xs">Annuler</button>
              <button onClick={save} className="rounded-full bg-foreground text-background px-4 py-1.5 text-xs font-medium">Enregistrer</button>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
