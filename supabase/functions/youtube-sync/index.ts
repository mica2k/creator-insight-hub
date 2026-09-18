import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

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
      .eq('provider', 'youtube')
      .maybeSingle();

    if (!conn) return json({ error: 'Aucun compte YouTube connecté' }, 400);

    const brandId: string | null = body.clientId ?? conn.client_id;
    if (!brandId) return json({ error: 'Aucune marque sélectionnée pour cet import' }, 400);

    const accessToken = await getAccessToken(admin, conn);
    if (!accessToken) return json({ error: 'Impossible de rafraîchir l\'accès Google, reconnectez le compte.' }, 401);

    // 1. Channel stats + uploads playlist
    const ch = await yt(
      'channels?part=statistics,contentDetails,snippet&mine=true',
      accessToken,
    );
    const channel = ch.items?.[0];
    if (!channel) return json({ error: 'Aucune chaîne YouTube trouvée' }, 400);

    const uploads = channel.contentDetails?.relatedPlaylists?.uploads;
    const stats = channel.statistics ?? {};

    // 2. Latest videos
    const videoIds: string[] = [];
    let pageToken = '';
    while (videoIds.length < 100) {
      const pl = await yt(
        `playlistItems?part=contentDetails&maxResults=50&playlistId=${uploads}` +
          (pageToken ? `&pageToken=${pageToken}` : ''),
        accessToken,
      );
      for (const it of pl.items ?? []) videoIds.push(it.contentDetails.videoId);
      pageToken = pl.nextPageToken ?? '';
      if (!pageToken) break;
    }

    const items: any[] = [];
    for (let i = 0; i < videoIds.length; i += 50) {
      const chunk = videoIds.slice(i, i + 50).join(',');
      const vids = await yt(
        `videos?part=snippet,statistics,contentDetails&id=${chunk}`,
        accessToken,
      );
      items.push(...(vids.items ?? []));
    }

    const rows = items.map((v) => ({
      client_id: brandId,
      platform: 'youtube',
      external_id: v.id,
      content_type: 'video',
      title: v.snippet?.title ?? 'Sans titre',
      description: v.snippet?.description ?? null,
      thumbnail_url:
        v.snippet?.thumbnails?.maxres?.url ??
        v.snippet?.thumbnails?.high?.url ??
        v.snippet?.thumbnails?.default?.url ??
        null,
      url: `https://www.youtube.com/watch?v=${v.id}`,
      published_at: v.snippet?.publishedAt ?? null,
      views: Number(v.statistics?.viewCount ?? 0),
      likes: Number(v.statistics?.likeCount ?? 0),
      comments: Number(v.statistics?.commentCount ?? 0),
      shares: 0,
      duration_sec: parseDuration(v.contentDetails?.duration),
      tags: v.snippet?.tags ?? [],
    }));

    if (rows.length) {
      const { error } = await admin
        .from('content_items')
        .upsert(rows, { onConflict: 'client_id,platform,external_id' });
      if (error) return json({ error: error.message }, 500);
    }

    // 3. Daily snapshot
    const totalViews = rows.reduce((s, r) => s + r.views, 0);
    const engagements = rows.reduce((s, r) => s + r.likes + r.comments, 0);
    const snapshot = {
      client_id: brandId,
      platform: 'youtube',
      snapshot_date: new Date().toISOString().slice(0, 10),
      followers: Number(stats.subscriberCount ?? 0),
      views: Number(stats.viewCount ?? totalViews),
      engagements,
      watch_time_min: 0,
    };
    await admin
      .from('metric_snapshots')
      .upsert(snapshot, { onConflict: 'client_id,platform,snapshot_date' });

    await admin
      .from('social_connections')
      .update({
        client_id: brandId,
        last_synced_at: new Date().toISOString(),
        account_name: channel.snippet?.title ?? conn.account_name,
        account_id: channel.id,
      })
      .eq('id', conn.id);

    return json({ videos: rows.length, followers: snapshot.followers, views: snapshot.views });
  } catch (e) {
    console.error('youtube-sync error', e);
    return json({ error: String(e) }, 500);
  }
});

async function yt(path: string, token: string) {
  const res = await fetch(`https://www.googleapis.com/youtube/v3/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`YouTube API ${path} failed [${res.status}]: ${text}`);
    throw new Error(`[${res.status}]: ${text}`);
  }
  return JSON.parse(text);
}

async function getAccessToken(admin: any, conn: any): Promise<string | null> {
  if (conn.access_token && conn.expires_at && new Date(conn.expires_at) > new Date(Date.now() + 60_000)) {
    return conn.access_token;
  }
  if (!conn.refresh_token) return null;
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: Deno.env.get('GOOGLE_OAUTH_CLIENT_ID')!,
      client_secret: Deno.env.get('GOOGLE_OAUTH_CLIENT_SECRET')!,
      refresh_token: conn.refresh_token,
      grant_type: 'refresh_token',
    }),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`Google refresh failed [${res.status}]: ${text}`);
    return null;
  }
  const t = JSON.parse(text);
  await admin
    .from('social_connections')
    .update({
      access_token: t.access_token,
      expires_at: new Date(Date.now() + (t.expires_in ?? 3600) * 1000).toISOString(),
    })
    .eq('id', conn.id);
  return t.access_token;
}

function parseDuration(iso?: string): number | null {
  if (!iso) return null;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return null;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
