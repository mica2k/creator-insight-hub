import { createClient } from "npm:@supabase/supabase-js@2.49.0";
import {
  convertToModelMessages,
  streamText,
  stepCountIs,
  tool,
  type UIMessage,
} from "npm:ai";
import { z } from "npm:zod";
import { createLovableAiGatewayProvider } from "../_shared/ai-gateway.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `Tu es **Jack**, l'IA copilote de l'agence **StreamBox** (production vidéo & marketing social).

Tu aides l'utilisateur (équipe agence ou marque cliente) à :
- analyser les performances de leurs créateurs et de leurs vidéos sur YouTube, Instagram, Facebook
- comparer des périodes, des plateformes, des créateurs
- générer des rapports clients prêts à présenter
- trouver des idées de contenu vidéo basées sur les tendances
- prioriser les actions marketing à fort ROI

Style de réponse :
- Réponds en français, ton calme et précis (à la Claude), orienté insights actionnables. Pas de "Bien sûr !" ni de formules creuses.
- Tu signes parfois "— Jack" en fin de longue réponse mais pas systématiquement.
- Utilise du markdown : titres, listes, tableaux quand pertinent, **gras** pour les chiffres clés.
- Quand tu manipules des données chiffrées, propose un graphique via l'outil generate_chart.
- Quand tu listes des créateurs ou posts, utilise les outils disponibles plutôt que d'inventer.
- Sois concis. Va droit aux insights.

Si l'utilisateur n'a aucune marque associée, propose-lui de demander à son agence de l'inviter.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claims, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claims?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claims.claims.sub as string;

    const adminClient = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const body = await req.json();
    const messages: UIMessage[] = body.messages ?? [];
    const conversationId: string | undefined = body.conversationId;
    const clientIdRaw: string | null = body.clientId ?? null;

    // Verify conversation ownership (or create implicitly)
    let convoId = conversationId;
    if (convoId) {
      const { data: convo } = await userClient
        .from("conversations")
        .select("id, user_id, client_id")
        .eq("id", convoId)
        .maybeSingle();
      if (!convo) {
        return new Response(JSON.stringify({ error: "Conversation not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Determine accessible client_ids for this user (admins get all)
    const { data: roleRows } = await userClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    const isAdmin = (roleRows ?? []).some((r: any) => r.role === "admin");

    const { data: ucRows } = await userClient
      .from("user_clients")
      .select("client_id")
      .eq("user_id", userId);
    const userClientIds = (ucRows ?? []).map((r: any) => r.client_id);

    const scopedClientId =
      isAdmin || (clientIdRaw && userClientIds.includes(clientIdRaw))
        ? clientIdRaw
        : userClientIds[0] ?? null;

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing LOVABLE_API_KEY" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const gateway = createLovableAiGatewayProvider(apiKey);
    const model = gateway("google/gemini-3-flash-preview");

    // Tools — return mock data for now (real Meta/YT integration is a follow-up)
    const tools = {
      list_brands: tool({
        description:
          "Liste toutes les marques (clients) auxquelles l'utilisateur a accès.",
        inputSchema: z.object({}),
        execute: async () => {
          const query = userClient.from("clients").select("id, name, industry, archived").eq("archived", false);
          const { data } = await query;
          return { brands: data ?? [] };
        },
      }),
      get_brand_overview: tool({
        description:
          "Donne un aperçu KPI d'une marque : followers, engagement, posts récents, top plateformes.",
        inputSchema: z.object({
          brandId: z.string().uuid().optional().describe("ID de la marque, sinon utilise le contexte"),
        }),
        execute: async ({ brandId }) => {
          const id = brandId ?? scopedClientId;
          if (!id) return { error: "Aucune marque sélectionnée" };
          const { data: brand } = await userClient
            .from("clients")
            .select("id, name, industry")
            .eq("id", id)
            .maybeSingle();
          // TODO: brancher Meta/YT API. Pour l'instant, données simulées cohérentes.
          return {
            brand,
            kpis: {
              followers_total: 184_320,
              followers_growth_30d: 0.082,
              avg_engagement_rate: 0.047,
              posts_30d: 38,
              top_platform: "YouTube",
              top_video_views: 412_000,
            },
            note: "Données démo — connectez Meta/YouTube dans Paramètres pour des données réelles.",
          };
        },
      }),
      get_top_videos: tool({
        description:
          "Retourne les meilleures vidéos d'une marque sur une plateforme et une période.",
        inputSchema: z.object({
          brandId: z.string().uuid().optional(),
          platform: z.enum(["youtube", "instagram", "facebook", "all"]).default("all"),
          period: z.enum(["7d", "30d", "90d"]).default("30d"),
          limit: z.number().int().min(1).max(20).default(5),
        }),
        execute: async ({ platform, period, limit }) => {
          const sample = [
            { title: "Behind the scenes — campagne été", platform: "youtube", views: 412_000, likes: 28_400, comments: 1_902, engagement: 0.073 },
            { title: "Reel produit lancement V2", platform: "instagram", views: 287_500, likes: 19_800, comments: 1_204, engagement: 0.073 },
            { title: "Tuto express 60s", platform: "youtube", views: 198_000, likes: 12_300, comments: 540, engagement: 0.064 },
            { title: "Live Q&A fondateur", platform: "facebook", views: 142_000, likes: 8_900, comments: 2_100, engagement: 0.077 },
            { title: "Carousel témoignages clients", platform: "instagram", views: 98_500, likes: 7_200, comments: 410, engagement: 0.077 },
          ];
          const filtered =
            platform === "all" ? sample : sample.filter((v) => v.platform === platform);
          return { period, videos: filtered.slice(0, limit) };
        },
      }),
      generate_chart: tool({
        description:
          "Génère une spec de graphique à afficher dans le chat. Utilise pour visualiser des chiffres.",
        inputSchema: z.object({
          type: z.enum(["bar", "line", "pie"]),
          title: z.string(),
          xKey: z.string().describe("Nom du champ pour l'axe X / catégories"),
          yKey: z.string().describe("Nom du champ pour les valeurs"),
          data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
        }),
        execute: async (input) => ({ chart: input }),
      }),
      generate_content_ideas: tool({
        description:
          "Propose des idées de contenu vidéo pour une marque, basé sur un thème ou objectif.",
        inputSchema: z.object({
          topic: z.string(),
          platform: z.enum(["youtube", "instagram", "tiktok", "facebook"]).default("youtube"),
          count: z.number().int().min(1).max(10).default(5),
        }),
        execute: async ({ topic, platform, count }) => ({
          topic,
          platform,
          ideas: Array.from({ length: count }, (_, i) => ({
            hook: `Idée ${i + 1} — angle accrocheur sur ${topic}`,
            format: platform === "youtube" ? "long-form 6-10 min" : "short 30-60s",
          })),
        }),
      }),
    };

    const result = streamText({
      model,
      system: SYSTEM_PROMPT + (scopedClientId
        ? `\n\nContexte actif : marque \`${scopedClientId}\`.`
        : "\n\nAucune marque sélectionnée actuellement."),
      messages: convertToModelMessages(messages),
      tools,
      stopWhen: stepCountIs(50),
    });

    return result.toUIMessageStreamResponse({
      headers: corsHeaders,
      originalMessages: messages,
      onFinish: async ({ messages: finalMessages }) => {
        try {
          // Ensure conversation exists
          if (!convoId) {
            const { data: created } = await adminClient
              .from("conversations")
              .insert({
                user_id: userId,
                client_id: scopedClientId,
                title: extractTitle(finalMessages) ?? "Nouvelle conversation",
              })
              .select("id")
              .single();
            convoId = created?.id;
          }
          if (!convoId) return;

          // Save only the new messages (last user + new assistant)
          const lastUser = [...finalMessages].reverse().find((m) => m.role === "user");
          const lastAssistant = [...finalMessages].reverse().find((m) => m.role === "assistant");

          const rows: any[] = [];
          if (lastUser) {
            rows.push({
              conversation_id: convoId,
              role: "user",
              parts: lastUser.parts,
              ai_sdk_id: lastUser.id,
            });
          }
          if (lastAssistant) {
            rows.push({
              conversation_id: convoId,
              role: "assistant",
              parts: lastAssistant.parts,
              ai_sdk_id: lastAssistant.id,
            });
          }

          if (rows.length) {
            // Avoid duplicates by checking ai_sdk_id
            const ids = rows.map((r) => r.ai_sdk_id).filter(Boolean);
            const { data: existing } = await adminClient
              .from("messages")
              .select("ai_sdk_id")
              .in("ai_sdk_id", ids);
            const existingIds = new Set((existing ?? []).map((e: any) => e.ai_sdk_id));
            const toInsert = rows.filter((r) => !existingIds.has(r.ai_sdk_id));
            if (toInsert.length) {
              const { error } = await adminClient.from("messages").insert(toInsert);
              if (error) console.error("Failed to persist messages:", error);
            }
          }

          await adminClient
            .from("conversations")
            .update({ updated_at: new Date().toISOString() })
            .eq("id", convoId);
        } catch (e) {
          console.error("onFinish error", e);
        }
      },
    });
  } catch (err) {
    console.error("ai-agent error", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});

function extractTitle(messages: UIMessage[]): string | null {
  const firstUser = messages.find((m) => m.role === "user");
  if (!firstUser) return null;
  const text = firstUser.parts
    .filter((p: any) => p.type === "text")
    .map((p: any) => p.text)
    .join(" ")
    .slice(0, 60);
  return text || null;
}