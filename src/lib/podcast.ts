export const EPISODE_STATUS = ["idea", "recorded", "editing", "scheduled", "published"] as const;
export const GUEST_STATUS = ["contacted", "confirmed", "recorded", "published"] as const;
export const CLIP_STATUS = ["draft", "scheduled", "published"] as const;

const LABELS: Record<string, string> = {
  idea: "Idée",
  recorded: "Enregistré",
  editing: "En montage",
  scheduled: "Programmé",
  published: "Publié",
  contacted: "Contacté",
  confirmed: "Confirmé",
  draft: "Brouillon",
};

const CLASSES: Record<string, string> = {
  idea: "bg-muted text-muted-foreground",
  contacted: "bg-muted text-muted-foreground",
  draft: "bg-muted text-muted-foreground",
  confirmed: "bg-amber-100 text-amber-800",
  recorded: "bg-sky-100 text-sky-800",
  editing: "bg-sky-100 text-sky-800",
  scheduled: "bg-violet-100 text-violet-800",
  published: "bg-emerald-100 text-emerald-800",
};

export function statusLabel(s: string) {
  return LABELS[s] ?? s;
}

export function statusClass(s: string) {
  return CLASSES[s] ?? "bg-muted text-muted-foreground";
}

export function formatDuration(sec?: number | null) {
  if (!sec) return "—";
  const m = Math.round(sec / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}
