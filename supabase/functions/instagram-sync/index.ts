import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const GRAPH = 'https://graph.facebook.com/v21.0';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: 'Non authentifié' }, 401);

    const body = await req.json().catch(() => ({}));
    const admin = createClient(SUPABASE_URL, SERVICE);

    const { data: conn } = await admin
      .from('social_connections')
      .select('*')
      .eq('user_id', user.id)
      .eq('provider', 'instagram')
      .maybeSingle();
    if (!conn) return json({ error: 'Aucun compte Instagram connecté' }, 400);

    const brandId: string | null = body.clientId ?? conn.client_id;
    if (!brandId) return json({ error: 'Aucune marque sélectionnée pour cet import' }, 400);

    const token = conn.access_token as string;
    const igId = conn.account_id as string;

    // 1. Account level stats
    const profile = await graph(
      `${igId}?fields=username,followers_count,media_count,profile_picture_url`,
      token,
    );

    // 2. Recent media (up to 100)
    const items: any[] = [];
    let next =
      `${GRAPH}/${igId}/media?fields=id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=50&access_token=${token}`;
    for (let page = 0; page < 2 && next; page++) {
      const res = await fetch(next);
      const text = await res.text();
      if (!res.ok) {
        console.error(`Instagram media failed [${res.status}]: ${text}`);
        return json({ error: 'Instagram a refusé la requête', details: text }, res.status);
      }
      const data = JSON.parse(text);
      items.push(...(data.data ?? []));
      next = data.paging?.next ?? '';
    }

    let totalViews = 0;
    let totalEngagements = 0;

    const rows = items.map((m) => {
      const likes = m.like_count ?? 0;
      const comments = m.comments_count ?? 0;
      totalEngagements += likes + comments;
      return {
        client_id: brandId,
        platform: 'instagram',
        external_id: m.id,
        title: (m.caption ?? '').split('\n')[0].slice(0, 200) || 'Publication Instagram',
        description: m.caption ?? null,
        url: m.permalink ?? null,
        thumbnail_url: m.thumbnail_url ?? m.media_url ?? null,
        content_type:
          m.media_product_type === 'REELS' ? 'reel' : m.media_type === 'VIDEO' ? 'video' : 'post',
        published_at: m.timestamp ?? null,
        likes,
        comments,
        views: 0,
        shares: 0,
      };
    });

    if (rows.length) {
      const { error } = await admin
        .from('content_items')
        .upsert(rows, { onConflict: 'client_id,platform,external_id' });
      if (error) return json({ error: error.message }, 500);
    }

    const today = new Date().toISOString().slice(0, 10);
    await admin.from('metric_snapshots').upsert(
      {
        client_id: brandId,
        platform: 'instagram',
        snapshot_date: today,
        followers: profile.followers_count ?? 0,
        views: totalViews,
        engagements: totalEngagements,
      },
      { onConflict: 'client_id,platform,snapshot_date' },
    );

    await admin
      .from('social_connections')
      .update({
        client_id: brandId,
        last_synced_at: new Date().toISOString(),
        account_name: profile.username ?? conn.account_name,
      })
      .eq('id', conn.id);

    return json({
      posts: rows.length,
      followers: profile.followers_count ?? 0,
      engagements: totalEngagements,
    });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});

async function graph(path: string, token: string) {
  const sep = path.includes('?') ? '&' : '?';
  const res = await fetch(`${GRAPH}/${path}${sep}access_token=${token}`);
  const text = await res.text();
  if (!res.ok) throw new Error(`[${res.status}]: ${text}`);
  return JSON.parse(text);
}

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
