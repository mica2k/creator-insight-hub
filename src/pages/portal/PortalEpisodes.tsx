import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { EmptyPortalState } from "@/components/portal/EmptyPortalState";
import { useClients } from "@/hooks/useClients";
import { useUserRole } from "@/hooks/useUserRole";
import { EPISODE_STATUS, statusLabel, statusClass } from "@/lib/podcast";
import { Search, Plus, ExternalLink, Pencil, Trash2, Mic } from "lucide-react";
import { toast } from "sonner";

const EMPTY = {
  title: "",
  description: "",
  guest_id: "",
  season: "",
  episode_number: "",
  status: "editing",
  published_at: "",
  page_url: "",
  image_url: "",
  duration_sec: "",
  listens: "",
};

export default function PortalEpisodes() {
  const { activeClient } = useClients();
  const { isAdmin } = useUserRole();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>(EMPTY);

  const { data: episodes = [], isLoading } = useQuery({
    queryKey: ["episodes", activeClient?.id],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("episodes")
        .select("*, guests(name)")
        .eq("client_id", activeClient!.id)
        .order("published_at", { ascending: false, nullsFirst: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: guests = [] } = useQuery({
    queryKey: ["guests-min", activeClient?.id],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data } = await supabase
        .from("guests")
        .select("id, name")
        .eq("client_id", activeClient!.id)
        .order("name");
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return episodes.filter((e: any) => {
      if (status !== "all" && e.status !== status) return false;
      if (!needle) return true;
      return (
        e.title?.toLowerCase().includes(needle) ||
        e.description?.toLowerCase().includes(needle) ||
        e.guests?.name?.toLowerCase().includes(needle)
      );
    });
  }, [episodes, q, status]);

  const openNew = () => {
    setForm(EMPTY);
    setEditing({ id: null });
  };
  const openEdit = (e: any) => {
    setForm({
      title: e.title ?? "",
      description: e.description ?? "",
      guest_id: e.guest_id ?? "",
      season: e.season ?? "",
      episode_number: e.episode_number ?? "",
      status: e.status ?? "editing",
      published_at: e.published_at ? e.published_at.slice(0, 10) : "",
      page_url: e.page_url ?? "",
      image_url: e.image_url ?? "",
      duration_sec: e.duration_sec ?? "",
      listens: e.listens ?? "",
    });
    setEditing(e);
  };

  const save = async () => {
    if (!form.title.trim()) return toast.error("Le titre est obligatoire.");
    const payload: any = {
      client_id: activeClient!.id,
      title: form.title.trim(),
      description: form.description || null,
      guest_id: form.guest_id || null,
      season: form.season ? Number(form.season) : null,
      episode_number: form.episode_number ? Number(form.episode_number) : null,
      status: form.status,
      published_at: form.published_at ? new Date(form.published_at).toISOString() : null,
      page_url: form.page_url || null,
      image_url: form.image_url || null,
      duration_sec: form.duration_sec ? Number(form.duration_sec) : null,
      listens: form.listens ? Number(form.listens) : 0,
    };
    const { error } = editing?.id
      ? await supabase.from("episodes").update(payload).eq("id", editing.id)
      : await supabase.from("episodes").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(editing?.id ? "Épisode mis à jour" : "Épisode ajouté");
    setEditing(null);
    qc.invalidateQueries({ queryKey: ["episodes", activeClient?.id] });
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("episodes").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Épisode supprimé");
    qc.invalidateQueries({ queryKey: ["episodes", activeClient?.id] });
  };

  return (
    <PortalLayout
      title="Épisodes"
      subtitle={activeClient ? `${episodes.length} épisode(s) — ${activeClient.name}` : "Aucune marque sélectionnée"}
      actions={
        isAdmin && activeClient ? (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground text-background px-3.5 py-1.5 text-xs font-medium"
          >
            <Plus size={14} /> Nouvel épisode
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
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher un épisode, un invité…"
                className="w-full rounded-xl border border-border bg-card pl-9 pr-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-border bg-card p-0.5">
              {["all", ...EPISODE_STATUS].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`rounded-full px-3 py-1.5 text-xs whitespace-nowrap transition-colors ${
                    status === s ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s === "all" ? "Tout" : statusLabel(s)}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="text-sm text-muted-foreground">Chargement…</div>
          ) : filtered.length === 0 ? (
            <EmptyPortalState
              title="Aucun épisode"
              description="Les épisodes du podcast apparaîtront ici dès que StreamBox les aura ajoutés ou importés depuis votre hébergeur."
            />
          ) : (
            <div className="space-y-2.5">
              {filtered.map((e: any) => (
                <div
                  key={e.id}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-card p-3.5"
                >
                  <div className="w-14 h-14 rounded-xl bg-muted overflow-hidden shrink-0 flex items-center justify-center">
                    {e.image_url ? (
                      <img src={e.image_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Mic size={18} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {e.episode_number && (
                        <span className="text-[11px] text-muted-foreground">
                          {e.season ? `S${e.season} · ` : ""}Ép. {e.episode_number}
                        </span>
                      )}
                      <span className={`text-[11px] px-2 py-0.5 rounded-full ${statusClass(e.status)}`}>
                        {statusLabel(e.status)}
                      </span>
                    </div>
                    <div className="text-[15px] font-medium text-foreground truncate mt-0.5">{e.title}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {e.guests?.name ? `Invité : ${e.guests.name} · ` : ""}
                      {e.published_at ? new Date(e.published_at).toLocaleDateString("fr-FR") : "Non publié"}
                      {e.listens ? ` · ${Number(e.listens).toLocaleString("fr-FR")} écoutes` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {e.page_url && (
                      <a
                        href={e.page_url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 text-muted-foreground hover:text-foreground"
                        aria-label="Écouter"
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}
                    {isAdmin && (
                      <>
                        <button onClick={() => openEdit(e)} className="p-2 text-muted-foreground hover:text-foreground">
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => remove(e.id)}
                          className="p-2 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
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
            <h2 className="font-serif text-xl">{editing.id ? "Modifier l'épisode" : "Nouvel épisode"}</h2>
            <Field label="Titre">
              <input className="auth-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Description">
              <textarea
                className="auth-input min-h-[80px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Saison">
                <input className="auth-input" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} />
              </Field>
              <Field label="Numéro">
                <input
                  className="auth-input"
                  value={form.episode_number}
                  onChange={(e) => setForm({ ...form, episode_number: e.target.value })}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Statut">
                <select className="auth-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {EPISODE_STATUS.map((s) => (
                    <option key={s} value={s}>{statusLabel(s)}</option>
                  ))}
                </select>
              </Field>
              <Field label="Date de publication">
                <input
                  type="date"
                  className="auth-input"
                  value={form.published_at}
                  onChange={(e) => setForm({ ...form, published_at: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Invité">
              <select className="auth-input" value={form.guest_id} onChange={(e) => setForm({ ...form, guest_id: e.target.value })}>
                <option value="">— Aucun —</option>
                {guests.map((g: any) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Lien d'écoute">
                <input className="auth-input" value={form.page_url} onChange={(e) => setForm({ ...form, page_url: e.target.value })} />
              </Field>
              <Field label="Image (URL)">
                <input className="auth-input" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Durée (secondes)">
                <input
                  className="auth-input"
                  value={form.duration_sec}
                  onChange={(e) => setForm({ ...form, duration_sec: e.target.value })}
                />
              </Field>
              <Field label="Écoutes">
                <input className="auth-input" value={form.listens} onChange={(e) => setForm({ ...form, listens: e.target.value })} />
              </Field>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditing(null)} className="rounded-full border border-border px-4 py-1.5 text-xs">
                Annuler
              </button>
              <button onClick={save} className="rounded-full bg-foreground text-background px-4 py-1.5 text-xs font-medium">
                Enregistrer
              </button>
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
