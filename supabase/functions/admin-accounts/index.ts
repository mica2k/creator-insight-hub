import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: 'Non authentifié' }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE);

    const { data: isAdmin } = await admin.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin',
    });
    if (!isAdmin) return json({ error: 'Réservé aux administrateurs' }, 403);

    const body = await req.json().catch(() => ({}));
    const action: string = body.action ?? 'invite';
    const email: string = String(body.email ?? '').trim().toLowerCase();
    const fullName: string | null = body.fullName?.trim() || null;
    const company: string | null = body.company?.trim() || null;
    const clientIds: string[] = Array.isArray(body.clientIds) ? body.clientIds : [];
    const role: 'user' | 'admin' = body.role === 'admin' ? 'admin' : 'user';
    const redirectTo: string | undefined = body.redirectTo;

    if (!email.includes('@')) return json({ error: 'Adresse e-mail invalide' }, 400);

    let userId: string | null = null;
    let tempPassword: string | null = null;

    // Reuse an existing account with the same email if any
    const { data: existingProfile } = await admin
      .from('profiles')
      .select('id')
      .ilike('email', email)
      .maybeSingle();

    if (existingProfile) {
      userId = existingProfile.id;
    } else if (action === 'invite') {
      const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
        data: { full_name: fullName },
        redirectTo,
      });
      if (error) return json({ error: error.message }, 400);
      userId = data.user?.id ?? null;
    } else {
      tempPassword = typeof body.password === 'string' && body.password.length >= 8
        ? body.password
        : crypto.randomUUID().replace(/-/g, '').slice(0, 14) + 'A9!';
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
      if (error) return json({ error: error.message }, 400);
      userId = data.user?.id ?? null;
    }

    if (!userId) return json({ error: 'Compte non créé' }, 500);

    await admin.from('profiles').upsert(
      { id: userId, email, full_name: fullName, company },
      { onConflict: 'id' },
    );

    await admin.from('user_roles').insert({ user_id: userId, role }).select().maybeSingle();

    if (clientIds.length) {
      const { data: existingLinks } = await admin
        .from('user_clients')
        .select('client_id')
        .eq('user_id', userId);
      const have = new Set((existingLinks ?? []).map((l: any) => l.client_id));
      const rows = clientIds
        .filter((id) => !have.has(id))
        .map((client_id) => ({ user_id: userId, client_id }));
      if (rows.length) await admin.from('user_clients').insert(rows);
    }

    return json({
      userId,
      email,
      existed: !!existingProfile,
      tempPassword,
      invited: action === 'invite' && !existingProfile,
    });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
