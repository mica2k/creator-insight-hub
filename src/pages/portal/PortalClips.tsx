import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { EmptyPortalState } from "@/components/portal/EmptyPortalState";
import { useClients } from "@/hooks/useClients";
import { useUserRole } from "@/hooks/useUserRole";
import { CLIP_STATUS, statusLabel, statusClass } from "@/lib/podcast";
import { Plus, Pencil, Trash2, Search, ExternalLink, Eye, Heart, MessageCircle, Film } from "lucide-react";
import { toast } from "sonner";

const PLATFORMS = ["youtube", "instagram", "tiktok", "linkedin", "facebook"];

const EMPTY = {
  title: "",
  episode_id: "",
  platform: "youtube",
  url: "",
  thumbnail_url: "",
  status: "draft",
  published_at: "",
  views: "",
  likes: "",
  comments: "",
};

export default function PortalClips() {
  const { activeClient } = useClients();
  const { isAdmin } = useUserRole();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState("all");
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>(EMPTY);

  const { data: clips = [], isLoading } = useQuery({
    queryKey: ["clips", activeClient?.id],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clips")
        .select("*, episodes(title)")
        .eq("client_id", activeClient!.id)
        .order("published_at", { ascending: false, nullsFirst: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: episodes = [] } = useQuery({
    queryKey: ["episodes-min", activeClient?.id],
    enabled: !!activeClient,
    queryFn: async () => {
      const { data } = await supabase
        .from("episodes")
        .select("id, title")
        .eq("client_id", activeClient!.id)
        .order("published_at", { ascending: false, nullsFirst: true });
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return clips.filter((c: any) => {
      if (platform !== "all" && c.platform !== platform) return false;
      if (!needle) return true;
      return c.title?.toLowerCase().includes(needle) || c.episodes?.title?.toLowerCase().includes(needle);
    });
  }, [clips, q, platform]);

  const openNew = () => { setForm(EMPTY); setEditing({ id: null }); };
  const openEdit = (c: any) => {
    setForm({
      title: c.title ?? "",
      episode_id: c.episode_id ?? "",
      platform: c.platform ?? "youtube",
      url: c.url ?? "",
      thumbnail_url: c.thumbnail_url ?? "",
      status: c.status ?? "draft",
      published_at: c.published_at ? c.published_at.slice(0, 10) : "",
      views: c.views ?? "",
      likes: c.likes ?? "",
      comments: c.comments ?? "",
    });
    setEditing(c);
  };

  const save = async () => {
    if (!form.title.trim()) return toast.error("Le titre est obligatoire.");
    const payload: any = {
      client_id: activeClient!.id,
      title: form.title.trim(),
      episode_id: form.episode_id || null,
      platform: form.platform,
      url: form.url || null,
      thumbnail_url: form.thumbnail_url || null,
      status: form.status,
      published_at: form.published_at ? new Date(form.published_at).toISOString() : null,
      views: form.views ? Number(form.views) : 0,
      likes: form.likes ? Number(form.likes) : 0,
      comments: form.comments ? Number(form.comments) : 0,
    };
    const { error } = editing?.id
      ? await supabase.from("clips").update(payload).eq("id", editing.id)
      : await supabase.from("clips").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(editing?.id ? "Clip mis à jour" : "Clip ajouté");
    setEditing(null);
    qc.invalidateQueries({ queryKey: ["clips", activeClient?.id] });
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("clips").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["clips", activeClient?.id] });
  };

  return (
    <PortalLayout
      title="Clips & contenus"
      subtitle={activeClient ? `${clips.length} clip(s) — ${activeClient.name}` : "Aucune marque sélectionnée"}
      actions={
        isAdmin && activeClient ? (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground text-background px-3.5 py-1.5 text-xs font-medium"
          >
            <Plus size={14} /> Nouveau clip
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
                placeholder="Rechercher un clip, un épisode…"
                className="w-full rounded-xl border border-border bg-card pl-9 pr-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-border bg-card p-0.5">
              {["all", ...PLATFORMS].map((p) => (
                <button
                  key={p}
                  onClick={() => setPlatform(p)}
                  className={`rounded-full px-3 py-1.5 text-xs whitespace-nowrap transition-colors ${
                    platform === p ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {p === "all" ? "Tout" : p}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="text-sm text-muted-foreground">Chargement…</div>
          ) : filtered.length === 0 ? (
            <EmptyPortalState
              title="Aucun clip"
              description="Les extraits vidéo et posts tirés des épisodes apparaîtront ici dès que StreamBox les aura publiés."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((c: any) => (
                <div key={c.id} className="rounded-2xl border border-border bg-card overflow-hidden">
                  <div className="aspect-video bg-muted flex items-center justify-center">
                    {c.thumbnail_url ? (
                      <img src={c.thumbnail_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Film size={22} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="p-3.5 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-muted-foreground">{c.platform}</span>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full ${statusClass(c.status)}`}>
                        {statusLabel(c.status)}
                      </span>
                    </div>
                    <div className="text-sm font-medium leading-snug line-clamp-2">{c.title}</div>
                    {c.episodes?.title && (
                      <div className="text-[11px] text-muted-foreground truncate">Épisode : {c.episodes.title}</div>
                    )}
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-1">
                      <span className="inline-flex items-center gap-1"><Eye size={12} />{Number(c.views).toLocaleString("fr-FR")}</span>
                      <span className="inline-flex items-center gap-1"><Heart size={12} />{Number(c.likes).toLocaleString("fr-FR")}</span>
                      <span className="inline-flex items-center gap-1"><MessageCircle size={12} />{Number(c.comments).toLocaleString("fr-FR")}</span>
                      <span className="flex-1" />
                      {c.url && (
                        <a href={c.url} target="_blank" rel="noreferrer" className="hover:text-foreground"><ExternalLink size={13} /></a>
                      )}
                      {isAdmin && (
                        <>
                          <button onClick={() => openEdit(c)} className="hover:text-foreground"><Pencil size={13} /></button>
                          <button onClick={() => remove(c.id)} className="hover:text-destructive"><Trash2 size={13} /></button>
                        </>
                      )}
                    </div>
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
            <h2 className="font-serif text-xl">{editing.id ? "Modifier le clip" : "Nouveau clip"}</h2>
            <Field label="Titre"><input className="auth-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Épisode lié">
              <select className="auth-input" value={form.episode_id} onChange={(e) => setForm({ ...form, episode_id: e.target.value })}>
                <option value="">— Aucun —</option>
                {episodes.map((e: any) => <option key={e.id} value={e.id}>{e.title}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Plateforme">
                <select className="auth-input" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                  {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="Statut">
                <select className="auth-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {CLIP_STATUS.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Lien"><input className="auth-input" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} /></Field>
            <Field label="Miniature (URL)"><input className="auth-input" value={form.thumbnail_url} onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date de publication">
                <input type="date" className="auth-input" value={form.published_at} onChange={(e) => setForm({ ...form, published_at: e.target.value })} />
              </Field>
              <Field label="Vues"><input className="auth-input" value={form.views} onChange={(e) => setForm({ ...form, views: e.target.value })} /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Likes"><input className="auth-input" value={form.likes} onChange={(e) => setForm({ ...form, likes: e.target.value })} /></Field>
              <Field label="Commentaires"><input className="auth-input" value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })} /></Field>
            </div>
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
