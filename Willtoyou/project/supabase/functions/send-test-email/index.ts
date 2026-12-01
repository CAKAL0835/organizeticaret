// Giriş yapmış kullanıcının kendi adresine test e-postası gönderir (JWT doğrulaması açık).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';
import { emailConfigured, sendEmail } from '../_shared/email.ts';
import { pickLang, testMail } from '../_shared/templates.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false }
  });
  const { data: auth } = await sb.auth.getUser(jwt);
  const user = auth?.user;
  if (!user?.email) return json({ error: 'unauthorized' }, 401);
  if (!emailConfigured()) return json({ error: 'email_not_configured' }, 503);

  // Dakikada en fazla 1 test e-postası
  const since = new Date(Date.now() - 60_000).toISOString();
  const { count } = await sb
    .from('engine_events')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('kind', 'test_email')
    .gte('created_at', since);
  if ((count ?? 0) > 0) return json({ error: 'rate_limited' }, 429);

  const { data: profile } = await sb.from('profiles').select('full_name, language').eq('id', user.id).maybeSingle();
  const r = await sendEmail(user.email, testMail(pickLang(profile?.language), { name: profile?.full_name || user.email }));
  await sb.from('engine_events').insert({ user_id: user.id, kind: 'test_email', detail: { ok: r.ok } });
  if (!r.ok) return json({ error: 'send_failed', detail: r.error }, 502);
  return json({ ok: true, to: user.email });
});
