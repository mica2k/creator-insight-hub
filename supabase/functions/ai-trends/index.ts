import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { type, topic, thumbnailUrl } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    let systemPrompt = "";
    let userPrompt = "";

    if (type === "trends") {
      systemPrompt = `Tu es un expert en marketing digital et analyse de tendances YouTube/Instagram/TikTok. Tu analyses les tendances actuelles du marché et proposes des insights actionnables. Réponds TOUJOURS en JSON valide.`;
      userPrompt = `Analyse les tendances actuelles sur le marché ${topic || "digital/réseaux sociaux"} et retourne un JSON avec cette structure exacte:
{
  "trends": [
    { "title": "...", "description": "...", "platform": "youtube|instagram|tiktok", "growth": "+XX%", "category": "..." }
  ],
  "insights": ["...", "..."]
}
Donne exactement 6 tendances et 3 insights.`;
    } else if (type === "video-ideas") {
      systemPrompt = `Tu es un créateur de contenu expert qui génère des idées de vidéos virales optimisées pour l'engagement. Réponds TOUJOURS en JSON valide.`;
      userPrompt = `Génère des idées de vidéos pour la niche "${topic || "tech/lifestyle"}". Retourne un JSON avec cette structure:
{
  "ideas": [
    { "title": "...", "hook": "...", "format": "short|long|reel", "estimatedViews": "...", "difficulty": "easy|medium|hard", "tags": ["...", "..."] }
  ]
}
Donne exactement 6 idées créatives et engageantes.`;
    } else if (type === "thumbnail-analysis") {
      systemPrompt = `Tu es un expert en design de miniatures YouTube. Tu analyses les miniatures et donnes des conseils pour améliorer le CTR. Réponds TOUJOURS en JSON valide.`;
      userPrompt = `Analyse cette miniature YouTube (URL: ${thumbnailUrl || "miniature générique"}) et donne des conseils. Si l'URL n'est pas accessible, donne des conseils généraux pour une bonne miniature. Retourne un JSON:
{
  "score": 75,
  "strengths": ["...", "..."],
  "improvements": ["...", "..."],
  "tips": ["...", "..."],
  "colorAnalysis": "...",
  "textReadability": "..."
}`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Trop de requêtes, réessayez dans un moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Crédits insuffisants." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "Erreur du service IA" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";
    
    // Extract JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { error: "Could not parse response" };

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-trends error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
