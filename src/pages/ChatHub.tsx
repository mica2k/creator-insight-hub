import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { MessageList, type ArtifactPayload } from "@/components/chat/MessageList";
import { JackSidebar } from "@/components/jack/JackSidebar";
import { ArtifactPanel } from "@/components/jack/ArtifactPanel";
import { JackLogo } from "@/components/jack/JackLogo";

import { LayoutDashboard, BarChart3, FileText, PlugZap, Mic, Users, Film, Headphones } from "lucide-react";
import { Link } from "react-router-dom";

const SUGGESTIONS = [
  "Résume la performance du podcast ce mois-ci.",
  "Quels épisodes ont le mieux marché ?",
  "Propose 5 idées d'invités pour les prochains épisodes.",
  "Écris 3 accroches de clips pour le dernier épisode.",
];

const HOME_WIDGETS = [
  { to: "/portal", icon: LayoutDashboard, label: "Vue d'ensemble", desc: "Le podcast en un coup d'œil" },
  { to: "/portal/episodes", icon: Mic, label: "Épisodes", desc: "Tous les épisodes et leur statut" },
  { to: "/portal/guests", icon: Users, label: "Invités", desc: "Contactés, confirmés, enregistrés" },
  { to: "/portal/clips", icon: Film, label: "Clips & contenus", desc: "Extraits tirés des épisodes" },
  { to: "/portal/listening", icon: Headphones, label: "Écoutes", desc: "Audience du podcast" },
  { to: "/portal/social", icon: BarChart3, label: "Réseaux sociaux", desc: "YouTube, Instagram & co" },
  { to: "/portal/reports", icon: FileText, label: "Rapports", desc: "Rapports StreamBox" },
  { to: "/connections", icon: PlugZap, label: "Connexions", desc: "YouTube, Instagram, Facebook, TikTok" },
];

export default function ChatHub() {
  const { user, loading: authLoading } = useAuth();
  const { id: routeConvId } = useParams();
  const [refreshKey, setRefreshKey] = useState(0);
  const [initialMessages, setInitialMessages] = useState<UIMessage[] | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [artifact, setArtifact] = useState<ArtifactPayload | null>(null);

  // Get session token for edge function auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setAccessToken(data.session?.access_token ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setAccessToken(s?.access_token ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Load existing conversation messages
  useEffect(() => {
    if (!routeConvId) { setInitialMessages([]); return; }
    setInitialMessages(null);
    supabase
      .from("messages")
      .select("ai_sdk_id, role, parts, created_at")
      .eq("conversation_id", routeConvId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        const msgs: UIMessage[] = (data ?? []).map((r: any, i) => ({
          id: r.ai_sdk_id ?? `db-${i}`,
          role: r.role,
          parts: r.parts,
        }));
        setInitialMessages(msgs);
      });
  }, [routeConvId]);

  if (authLoading) return null;
  if (initialMessages === null) {
    return (
      <div className="flex h-screen w-full bg-background">
        <JackSidebar refreshKey={refreshKey} />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-foreground/30 border-t-transparent rounded-full animate-spin" />
        </main>
      </div>
    );
  }

  return (
    <ChatSurface
      key={routeConvId ?? "new"}
      routeConvId={routeConvId}
      initialMessages={initialMessages}
      accessToken={accessToken ?? ""}
      refreshKey={refreshKey}
      onNewConversation={() => setRefreshKey((k) => k + 1)}
      artifact={artifact}
      onOpenArtifact={setArtifact}
      onCloseArtifact={() => setArtifact(null)}
    />
  );
}

function ChatSurface({
  routeConvId,
  initialMessages,
  accessToken,
  refreshKey,
  onNewConversation,
  artifact,
  onOpenArtifact,
  onCloseArtifact,
}: {
  routeConvId?: string;
  initialMessages: UIMessage[];
  accessToken: string;
  refreshKey: number;
  onNewConversation: () => void;
  artifact: ArtifactPayload | null;
  onOpenArtifact: (a: ArtifactPayload) => void;
  onCloseArtifact: () => void;
}) {
  const navigate = useNavigate();
  const transport = useMemo(() => {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-agent`;
    return new DefaultChatTransport({
      api: url,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      },
      body: { conversationId: routeConvId ?? null },
    });
  }, [accessToken, routeConvId]);

  const { messages, sendMessage, status, stop } = useChat({
    id: routeConvId ?? "new",
    messages: initialMessages,
    transport,
  });

  const lastConvCheckRef = useRef(false);
  useEffect(() => {
    if (status !== "ready" || routeConvId || messages.length === 0 || lastConvCheckRef.current) return;
    lastConvCheckRef.current = true;
    (async () => {
      const { data } = await supabase
        .from("conversations")
        .select("id")
        .order("updated_at", { ascending: false })
        .limit(1);
      const newId = data?.[0]?.id;
      if (newId) {
        onNewConversation();
        navigate(`/c/${newId}`, { replace: true });
      }
    })();
  }, [status, routeConvId, messages.length, navigate, onNewConversation]);

  const showHero = !routeConvId && messages.length === 0;

  return (
    <div className="flex h-screen w-full bg-background">
      <JackSidebar refreshKey={refreshKey} />

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {showHero ? (
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto px-4 md:px-6 pt-16 pb-10">
              <div className="flex flex-col items-center text-center pb-8">
                <JackLogo size={48} className="mb-5" />
                <h1 className="font-serif text-[2.25rem] md:text-[2.5rem] font-medium text-foreground tracking-tight leading-tight">
                  Bonjour, je suis <span className="italic">Jack</span>.
                </h1>
                <p className="text-muted-foreground mt-3 max-w-md text-[15px]">
                  Votre copilote vidéo & marketing StreamBox. Posez-moi une question, ou explorez vos espaces ci-dessous.
                </p>
              </div>

              <div className="max-w-2xl mx-auto">
                <ChatComposer
                  status={status}
                  autoFocus
                  onSend={(text) => sendMessage({ text })}
                  onStop={stop}
                  placeholder="Demande à Jack…"
                />
                <div className="flex flex-wrap justify-center gap-2 pt-3">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => sendMessage({ text: s })}
                      className="rounded-full border border-border bg-card hover:bg-muted/60 hover:border-foreground/30 transition-colors px-3.5 py-1.5 text-xs text-foreground/80"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-12">
                <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.12em] mb-3 px-1">
                  Espace agence
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                  {HOME_WIDGETS.map((w) => (
                    <Link
                      key={w.to}
                      to={w.to}
                      className="group rounded-xl border border-border bg-card hover:border-foreground/30 hover:bg-muted/40 transition-colors p-3.5 flex flex-col gap-2"
                    >
                      <w.icon size={18} className="text-accent" />
                      <div>
                        <div className="text-[13px] font-semibold text-foreground leading-tight">{w.label}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{w.desc}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-2xl mx-auto px-4 md:px-6 pt-10">
                <MessageList messages={messages} status={status} onOpenArtifact={onOpenArtifact} />
              </div>
            </div>
            <div className="bg-background">
              <div className="max-w-2xl mx-auto px-4 md:px-6 py-4 space-y-3">
                <ChatComposer
                  status={status}
                  autoFocus
                  onSend={(text) => sendMessage({ text })}
                  onStop={stop}
                  placeholder="Demande à Jack…"
                />
                <div className="text-[11px] text-center text-muted-foreground pt-1">
                  Jack peut se tromper. Vérifiez les chiffres importants.
                </div>
              </div>
            </div>
          </>
        )}

      </main>

      <ArtifactPanel artifact={artifact} onClose={onCloseArtifact} />
    </div>
  );
}