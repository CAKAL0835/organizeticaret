// Yönetici girişinin ikinci adımı: giriş yapmış YÖNETİCİNİN e-postasına 6 haneli tek kullanımlık kod gönderir.
// Kod yalnızca özet (sha256 + tuz) olarak saklanır; doğrulama admin_verify_code() işleviyle yapılır.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';
import { emailConfigured, sendEmail } from '../_shared/email.ts';
import { adminCodeMail } from '../_shared/templates.ts';

const CODE_TTL_MS = 10 * 60 * 1000;
const COOLDOWN_MS = 45 * 1000; // arka arkaya istek arası
const HOURLY_LIMIT = 6;

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');

function randomCode(): string {
  // 0–999999 arası, kalıp yanlılığı olmadan
  const max = 4_294_967_296 - (4_294_967_296 % 1_000_000);
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a);
  while (a[0] >= max);
  return String(a[0] % 1_000_000).padStart(6, '0');
}

function sessionIdOf(jwt: string): string | null {
  try {
    const payload = JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.session_id === 'string' ? payload.session_id : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false }
  });
  const { data: auth } = await sb.auth.getUser(jwt);
  const user = auth?.user;
  const sessionId = sessionIdOf(jwt);
  if (!user?.email || !sessionId) return json({ error: 'unauthorized' }, 401);

  // Yönetici olmayan hesaba kod gönderilmez; yanıt, hesabın yönetici olup olmadığını belli etmez.
  const { data: profile } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (profile?.role !== 'admin') return json({ ok: true });

  if (!emailConfigured()) return json({ error: 'email_not_configured' }, 503);

  const now = Date.now();
  const { data: recent } = await sb
    .from('admin_login_codes')
    .select('created_at')
    .eq('user_id', user.id)
    .gte('created_at', new Date(now - 3600_000).toISOString())
    .order('created_at', { ascending: false });
  if (recent && recent.length >= HOURLY_LIMIT) return json({ error: 'rate_limited' }, 429);
  if (recent?.[0] && now - new Date(recent[0].created_at).getTime() < COOLDOWN_MS) return json({ error: 'too_soon' }, 429);

  const code = randomCode();
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  const hash = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + code)));

  // Bu oturum için eski kullanılmamış kodlar geçersiz olur
  await sb.from('admin_login_codes').update({ used: true }).eq('user_id', user.id).eq('session_id', sessionId).eq('used', false);
  const { error: insErr } = await sb.from('admin_login_codes').insert({
    user_id: user.id,
    session_id: sessionId,
    code_hash: hash,
    salt,
    expires_at: new Date(now + CODE_TTL_MS).toISOString()
  });
  if (insErr) return json({ error: 'store_failed' }, 500);

  const r = await sendEmail(user.email, adminCodeMail({ code }));
  if (!r.ok) return json({ error: 'send_failed', detail: r.error }, 502);
  return json({ ok: true });
});
