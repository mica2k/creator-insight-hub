import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const GRAPH = 'https://graph.facebook.com/v21.0';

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

    if (oauthError || !code) return redirect(`${redirectBase}/connections?instagram=error`);

    const appId = Deno.env.get('META_APP_ID')!;
    const appSecret = Deno.env.get('META_APP_SECRET')!;
    const redirectUri = `${SUPABASE_URL}/functions/v1/instagram-oauth-callback`;

    // 1. Code -> short-lived user token
    const tokenRes = await fetch(
      `${GRAPH}/oauth/access_token?` +
        new URLSearchParams({
          client_id: appId,
          client_secret: appSecret,
          redirect_uri: redirectUri,
          code,
        }),
    );
    const tokenBody = await tokenRes.text();
    if (!tokenRes.ok) {
      console.error(`Meta token exchange failed [${tokenRes.status}]: ${tokenBody}`);
      return redirect(`${redirectBase}/connections?instagram=error`);
    }
    const shortToken = JSON.parse(tokenBody).access_token;

    // 2. Long-lived user token (≈60 days)
    const llRes = await fetch(
      `${GRAPH}/oauth/access_token?` +
        new URLSearchParams({
          grant_type: 'fb_exchange_token',
          client_id: appId,
          client_secret: appSecret,
          fb_exchange_token: shortToken,
        }),
    );
    const llBody = await llRes.text();
    if (!llRes.ok) {
      console.error(`Meta long-lived token failed [${llRes.status}]: ${llBody}`);
      return redirect(`${redirectBase}/connections?instagram=error`);
    }
    const longLived = JSON.parse(llBody);
    const userToken: string = longLived.access_token;
    const expiresIn: number = longLived.expires_in ?? 60 * 24 * 3600;

    // 3. Find the Instagram business account behind one of the user's Pages
    const pagesRes = await fetch(
      `${GRAPH}/me/accounts?fields=name,access_token,instagram_business_account{id,username,profile_picture_url}&access_token=${userToken}`,
    );
    const pagesBody = await pagesRes.text();
    if (!pagesRes.ok) {
      console.error(`Meta pages failed [${pagesRes.status}]: ${pagesBody}`);
      return redirect(`${redirectBase}/connections?instagram=error`);
    }
    const pages = JSON.parse(pagesBody).data ?? [];
    const page = pages.find((p: any) => p.instagram_business_account);
    if (!page) return redirect(`${redirectBase}/connections?instagram=no_account`);

    const ig = page.instagram_business_account;

    const { data: existing } = await admin
      .from('social_connections')
      .select('id')
      .eq('user_id', stateRow.user_id)
      .eq('provider', 'instagram')
      .maybeSingle();

    const payload = {
      user_id: stateRow.user_id,
      provider: 'instagram',
      client_id: stateRow.client_id,
      account_id: ig.id,
      account_name: ig.username ?? page.name ?? null,
      access_token: page.access_token,
      refresh_token: userToken,
      expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
      scopes: ['instagram_basic', 'instagram_manage_insights', 'pages_show_list', 'pages_read_engagement'],
      metadata: { thumbnail: ig.profile_picture_url ?? null, page_id: page.id ?? null, page_name: page.name ?? null },
    };

    if (existing) {
      await admin.from('social_connections').update(payload).eq('id', existing.id);
    } else {
      await admin.from('social_connections').insert(payload);
    }

    return redirect(`${redirectBase}/connections?instagram=connected`);
  } catch (e) {
    console.error('instagram-oauth-callback error', e);
    return redirect(`${redirectBase}/connections?instagram=error`);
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
