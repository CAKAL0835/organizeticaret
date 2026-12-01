// Güvenilir kişinin "hayatta" / "vefatı doğruluyorum" yanıtı.
// GET  ?token=...                -> doğrulama sayfası için bilgi
// POST { token, action }         -> yanıtı kaydeder (e-posta tarayıcılarının yanlışlıkla tetiklememesi için yalnızca POST)
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false }
  });

  let token = new URL(req.url).searchParams.get('token') ?? '';
  let action = '';
  if (req.method === 'POST') {
    const body = await req.json().catch(() => ({}));
    token = String(body.token ?? '');
    action = String(body.action ?? '');
  }
  if (!/^[a-f0-9]{48}$/.test(token)) return json({ error: 'not_found' }, 404);

  const { data: check } = await sb.from('death_checks').select('*').eq('token', token).maybeSingle();
  if (!check) return json({ error: 'not_found' }, 404);
  const { data: profile } = await sb.from('profiles').select('full_name, engine_status').eq('id', check.user_id).maybeSingle();
  const userName = profile?.full_name ?? '';

  if (req.method === 'GET') {
    return json({ userName, contactName: check.contact_name, status: check.status, profileStatus: profile?.engine_status });
  }

  if (check.status !== 'pending') return json({ ok: true, status: check.status, userName });

  const now = new Date().toISOString();
  if (action === 'alive') {
    await sb.from('death_checks').update({ status: 'alive', responded_at: now }).eq('id', check.id);
    // Süreç hemen durur: sayaç sıfırlanır.
    await sb
      .from('profiles')
      .update({ engine_status: 'active', warnings_sent: 0, last_warning_at: null, pending_since: null, last_seen_at: now })
      .eq('id', check.user_id)
      .neq('engine_status', 'deceased');
    await sb.from('death_checks').delete().eq('user_id', check.user_id).neq('id', check.id);
    await sb.from('engine_events').insert({ user_id: check.user_id, kind: 'vouched', detail: { by: check.contact_name } });
    return json({ ok: true, status: 'alive', userName });
  }

  if (action === 'confirm') {
    // Yalnızca bekleme aşamasındaki (uyarılar tamamlanmış) hesaplar için geçerli.
    if (profile?.engine_status !== 'pending') return json({ error: 'not_pending' }, 409);
    await sb.from('death_checks').update({ status: 'confirmed', responded_at: now }).eq('id', check.id);
    await sb.from('engine_events').insert({ user_id: check.user_id, kind: 'trusted_confirmed', detail: { by: check.contact_name } });
    return json({ ok: true, status: 'confirmed', userName });
  }

  return json({ error: 'bad_action' }, 400);
});
