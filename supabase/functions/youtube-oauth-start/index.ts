import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const SCOPES = [
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/yt-analytics.readonly',
].join(' ');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const redirectUri = `${SUPABASE_URL}/functions/v1/youtube-oauth-callback`;
    const clientId = Deno.env.get('GOOGLE_CLIENT_ID');
    if (!clientId) {
      return json(
        { error: "Identifiants Google non configurés. Ajoutez d'abord votre ID client.", redirectUri },
        200,
      );
    }

    const authHeader = req.headers.get('Authorization') ?? '';
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) return json({ error: 'Non authentifié' }, 401);

    const body = await req.json().catch(() => ({}));
    const brandId: string | null = body.clientId ?? null;
    const redirectTo: string | null = body.redirectTo ?? null;

    const state = crypto.randomUUID() + '.' + crypto.randomUUID();
    const admin = createClient(SUPABASE_URL, SERVICE);
    const { error: insErr } = await admin.from('oauth_states').insert({
      state,
      user_id: user.id,
      client_id: brandId,
      provider: 'youtube',
      redirect_to: redirectTo,
    });
    if (insErr) return json({ error: insErr.message }, 500);

    const redirectUri = `${SUPABASE_URL}/functions/v1/youtube-oauth-callback`;
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', SCOPES);
    url.searchParams.set('access_type', 'offline');
    url.searchParams.set('prompt', 'consent');
    url.searchParams.set('include_granted_scopes', 'true');
    url.searchParams.set('state', state);

    return json({ authUrl: url.toString(), redirectUri });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
