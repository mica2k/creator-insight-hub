import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { MessageList } from "@/components/chat/MessageList";
import { ConversationSidebar } from "@/components/chat/ConversationSidebar";
import { Sparkles, BarChart3, Lightbulb, FileText, TrendingUp } from "lucide-react";

const SUGGESTIONS = [
  { icon: BarChart3, label: "Aperçu de mes marques", prompt: "Donne-moi un aperçu rapide de toutes mes marques avec leurs KPIs principaux." },
  { icon: TrendingUp, label: "Top vidéos du mois", prompt: "Quelles sont mes 5 meilleures vidéos sur YouTube et Instagram ce mois-ci ? Affiche-les dans un tableau." },
  { icon: Lightbulb, label: "Idées de contenu", prompt: "Propose-moi 5 idées de vidéos YouTube pour une marque lifestyle, format long." },
  { icon: FileText, label: "Rapport client", prompt: "Génère un mini rapport de performance avec un graphique des engagements par plateforme." },
];

export default function ChatHub() {
  const { user, loading: authLoading } = useAuth();
  const { id: routeConvId } = useParams();
  const [refreshKey, setRefreshKey] = useState(0);
  const [initialMessages, setInitialMessages] = useState<UIMessage[] | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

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
        <ConversationSidebar refreshKey={refreshKey} />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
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
    />
  );
}

function ChatSurface({
  routeConvId,
  initialMessages,
  accessToken,
  refreshKey,
  onNewConversation,
}: {
  routeConvId?: string;
  initialMessages: UIMessage[];
  accessToken: string;
  refreshKey: number;
  onNewConversation: () => void;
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
      <ConversationSidebar refreshKey={refreshKey} />

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 md:px-6 pt-8">
            {showHero ? (
              <div className="flex flex-col items-center text-center pt-16 pb-8">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
                  <Sparkles size={26} className="text-primary" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
                  Que peut faire <span className="text-primary">StreamBox AI</span> pour vous ?
                </h1>
                <p className="text-muted-foreground mt-3 max-w-lg">
                  Demandez à l'agent d'analyser vos vidéos, comparer vos créateurs, générer des rapports ou trouver des idées de contenu.
                </p>
              </div>
            ) : (
              <MessageList messages={messages} status={status} />
            )}
          </div>
        </div>

        <div className="border-t border-border bg-background">
          <div className="max-w-3xl mx-auto px-4 md:px-6 py-4 space-y-3">
            {showHero && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => sendMessage({ text: s.prompt })}
                    disabled={!transport}
                    className="flex flex-col items-start gap-1.5 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-muted/30 transition-colors p-3 text-left disabled:opacity-50"
                  >
                    <s.icon size={16} className="text-primary" />
                    <span className="text-xs font-medium text-foreground leading-snug">{s.label}</span>
                  </button>
                ))}
              </div>
            )}
            <ChatComposer
              status={status}
              autoFocus
              onSend={(text) => sendMessage({ text })}
              onStop={stop}
              placeholder={transport ? "Demande à StreamBox AI…" : "Connexion en cours…"}
            />
            <div className="text-[11px] text-center text-muted-foreground">
              StreamBox AI peut commettre des erreurs. Vérifiez les chiffres importants.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}