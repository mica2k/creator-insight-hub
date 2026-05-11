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

const SUGGESTIONS = [
  "Donne-moi un aperçu de toutes mes marques.",
  "Top 5 vidéos YouTube ce mois-ci, sous forme de tableau.",
  "5 idées de vidéos pour une marque lifestyle.",
  "Génère un graphique d'engagement par plateforme.",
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

  if (authLoading || !user) return null;
  if (initialMessages === null || !accessToken) {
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
      accessToken={accessToken}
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
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto px-4 md:px-6 pt-10">
            {showHero ? (
              <div className="flex flex-col items-center text-center pt-20 pb-6">
                <JackLogo size={48} className="mb-5" />
                <h1 className="font-serif text-[2.25rem] md:text-[2.5rem] font-medium text-foreground tracking-tight leading-tight">
                  Bonjour, je suis <span className="italic">Jack</span>.
                </h1>
                <p className="text-muted-foreground mt-3 max-w-md text-[15px]">
                  Votre copilote vidéo & marketing. Demandez-moi d'analyser vos créateurs, comparer vos plateformes ou générer un rapport.
                </p>
              </div>
            ) : (
              <MessageList messages={messages} status={status} onOpenArtifact={onOpenArtifact} />
            )}
          </div>
        </div>

        <div className="bg-background">
          <div className="max-w-2xl mx-auto px-4 md:px-6 py-4 space-y-3">
            <ChatComposer
              status={status}
              autoFocus
              onSend={(text) => sendMessage({ text })}
              onStop={stop}
              placeholder={transport ? "Demande à Jack…" : "Connexion en cours…"}
            />
            {showHero && (
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage({ text: s })}
                    disabled={!transport}
                    className="rounded-full border border-border bg-card hover:bg-muted/60 hover:border-foreground/30 transition-colors px-3.5 py-1.5 text-xs text-foreground/80 disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div className="text-[11px] text-center text-muted-foreground pt-1">
              Jack peut se tromper. Vérifiez les chiffres importants.
            </div>
          </div>
        </div>
      </main>

      <ArtifactPanel artifact={artifact} onClose={onCloseArtifact} />
    </div>
  );
}