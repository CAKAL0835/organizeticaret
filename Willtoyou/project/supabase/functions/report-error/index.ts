// Uygulamadaki beklenmeyen hataları kaydeder (kişisel veri içermez). Herkese açık, bu yüzden sınırlıdır:
// kısa metinler, saatte en çok 200 kayıt. Kayıtları yalnızca yönetici okuyabilir.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const clip = (v: unknown, n: number) => String(v ?? '').slice(0, n);
// E-posta ve oturum belirteci benzeri metinler kayda girmeden silinir
const scrub = (s: string) => s.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[e-posta]').replace(/eyJ[\w-]{20,}\.[\w-]+\.[\w-]+/g, '[belirteç]');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405, headers: cors });

  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') return new Response('bad request', { status: 400, headers: cors });
  // Mesajı olmayan kayıt işe yaramaz; boş istekler tabloyu ve saatlik kotayı doldurmasın
  if (!String(b.message ?? '').trim()) return new Response('bad request', { status: 400, headers: cors });

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  const { count } = await sb
    .from('client_errors')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', new Date(Date.now() - 3_600_000).toISOString());
  if ((count ?? 0) >= 200) return new Response('rate limited', { status: 429, headers: cors });

  // Adres: sorgu ve parça (belirteç içerebilir) atılır, yalnızca yol saklanır
  const path = clip(b.path, 200).split('?')[0].split('#')[0];
  const { error } = await sb.from('client_errors').insert({
    platform: clip(b.platform, 20) || 'web',
    app_version: clip(b.version, 30),
    message: scrub(clip(b.message, 500)),
    stack: scrub(clip(b.stack, 2000)),
    path
  });
  return new Response(error ? 'error' : 'ok', { status: error ? 500 : 200, headers: cors });
});
