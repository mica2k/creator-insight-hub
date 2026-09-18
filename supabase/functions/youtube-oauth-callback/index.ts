import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const oauthError = url.searchParams.get('error');

  const admin = createClient(SUPABASE_URL, SERVICE);

  let redirectBase = 'https://id-preview--0cae9190-7fc9-4f83-a469-02f7f3293055.lovable.app';

  try {
    if (!state) return html('État manquant.');
    const { data: stateRow } = await admin
      .from('oauth_states')
      .select('*')
      .eq('state', state)
      .maybeSingle();
    if (!stateRow) return html('Lien de connexion expiré, réessayez.');
    await admin.from('oauth_states').delete().eq('state', state);
    if (new Date(stateRow.expires_at) < new Date()) return html('Lien de connexion expiré, réessayez.');
    if (stateRow.redirect_to) redirectBase = stateRow.redirect_to;

    if (oauthError || !code) return redirect(`${redirectBase}/connections?youtube=error`);

    const clientId = Deno.env.get('GOOGLE_OAUTH_CLIENT_ID')!;
    const clientSecret = Deno.env.get('GOOGLE_OAUTH_CLIENT_SECRET')!;
    const redirectUri = `${SUPABASE_URL}/functions/v1/youtube-oauth-callback`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokenBody = await tokenRes.text();
    if (!tokenRes.ok) {
      console.error(`Google token exchange failed [${tokenRes.status}]: ${tokenBody}`);
      return redirect(`${redirectBase}/connections?youtube=error`);
    }
    const tokens = JSON.parse(tokenBody);

    // Fetch channel identity
    const chRes = await fetch(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
      { headers: { Authorization: `Bearer ${tokens.access_token}` } },
    );
    const chBody = await chRes.text();
    if (!chRes.ok) {
      console.error(`YouTube channels failed [${chRes.status}]: ${chBody}`);
      return redirect(`${redirectBase}/connections?youtube=error`);
    }
    const channel = JSON.parse(chBody).items?.[0];

    const { data: existing } = await admin
      .from('social_connections')
      .select('id, refresh_token')
      .eq('user_id', stateRow.user_id)
      .eq('provider', 'youtube')
      .maybeSingle();

    const payload = {
      user_id: stateRow.user_id,
      provider: 'youtube',
      client_id: stateRow.client_id,
      account_id: channel?.id ?? null,
      account_name: channel?.snippet?.title ?? null,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token ?? existing?.refresh_token ?? null,
      expires_at: new Date(Date.now() + (tokens.expires_in ?? 3600) * 1000).toISOString(),
      scopes: (tokens.scope ?? '').split(' ').filter(Boolean),
      metadata: { thumbnail: channel?.snippet?.thumbnails?.default?.url ?? null },
    };

    if (existing) {
      await admin.from('social_connections').update(payload).eq('id', existing.id);
    } else {
      await admin.from('social_connections').insert(payload);
    }

    return redirect(`${redirectBase}/connections?youtube=connected`);
  } catch (e) {
    console.error('youtube-oauth-callback error', e);
    return redirect(`${redirectBase}/connections?youtube=error`);
  }
});

function redirect(location: string) {
  return new Response(null, { status: 302, headers: { Location: location } });
}
function html(message: string) {
  return new Response(`<html><body style="font-family:sans-serif;padding:40px">${message}</body></html>`, {
    status: 400,
    headers: { 'Content-Type': 'text/html' },
  });
}
