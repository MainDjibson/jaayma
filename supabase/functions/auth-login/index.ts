// ─── Edge Function: auth-login ───────────────────────────────────────────────
// Login custom contre la table `users` (bcrypt) + JWT custom signé.
// POST { action: "login", email, password }
// POST { action: "register", full_name, email, password, phone?, role }
//   → rôles libres: buyer | seller | influencer

import { createClient } from 'jsr:@supabase/supabase-js@2';
import { hash, compare } from 'npm:bcryptjs@2.4.3';
import { create, getNumericDate } from 'jsr:@zaubrik/djwt@3.0.2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const FREE_ROLES = ['buyer', 'seller', 'influencer'];

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function signJwt(payload: Record<string, unknown>): Promise<string> {
  const secret = Deno.env.get('JWT_SECRET') ?? 'change-me';
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
  return await create(
    { alg: 'HS256', typ: 'JWT' },
    { ...payload, exp: getNumericDate(60 * 60 * 24 * 30) },
    key,
  );
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const body = await req.json();
    const action = body.action as string;

    if (action === 'login') {
      const { email, password } = body;
      if (!email || !password) return json({ error: 'Email et mot de passe requis' }, 400);

      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', String(email).toLowerCase().trim())
        .maybeSingle();

      if (error || !user) return json({ error: 'Identifiants invalides' }, 401);
      if (!user.is_active) return json({ error: 'Compte désactivé' }, 403);

      const ok = await compare(password, user.password_hash);
      if (!ok) return json({ error: 'Identifiants invalides' }, 401);

      const token = await signJwt({ sub: user.id, role: user.role, email: user.email });
      delete user.password_hash;
      return json({ token, user });
    }

    if (action === 'register') {
      const { full_name, email, password, phone, role } = body;
      if (!full_name || !email || !password || !role) {
        return json({ error: 'Champs requis manquants' }, 400);
      }
      if (!FREE_ROLES.includes(role)) {
        return json({ error: 'Ce rôle ne peut pas être créé librement' }, 403);
      }
      if (String(password).length < 6) {
        return json({ error: 'Mot de passe trop court (6 caractères min)' }, 400);
      }

      const password_hash = await hash(password, 10);
      const { data: user, error } = await supabase
        .from('users')
        .insert({
          full_name,
          email: String(email).toLowerCase().trim(),
          phone: phone ?? null,
          password_hash,
          role,
        })
        .select()
        .single();

      if (error) {
        const msg = error.code === '23505' ? 'Cet email est déjà utilisé' : error.message;
        return json({ error: msg }, 400);
      }

      const token = await signJwt({ sub: user.id, role: user.role, email: user.email });
      delete user.password_hash;
      return json({ token, user });
    }

    if (action === 'admin_create') {
      // Création de n'importe quel rôle (réservé au super admin / manager côté app)
      const { full_name, email, password, phone, role } = body;
      if (!full_name || !email || !password || !role) {
        return json({ error: 'Champs requis manquants' }, 400);
      }
      const password_hash = await hash(password, 10);
      const { data: user, error } = await supabase
        .from('users')
        .insert({
          full_name,
          email: String(email).toLowerCase().trim(),
          phone: phone || null,
          password_hash,
          role,
        })
        .select()
        .single();
      if (error) {
        const msg = error.code === '23505' ? 'Cet email est déjà utilisé' : error.message;
        return json({ error: msg }, 400);
      }
      delete user.password_hash;
      return json({ user });
    }

    return json({ error: 'Action inconnue' }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'Erreur serveur' }, 500);
  }
});
