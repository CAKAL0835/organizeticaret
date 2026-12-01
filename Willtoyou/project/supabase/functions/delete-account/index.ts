// Kullanıcının kendi hesabını ve tüm verisini kalıcı olarak siler (JWT doğrulaması açık).
// Mağaza kuralı: uygulama içinde hesap silme zorunludur.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false }
  });

  const { data: auth } = await sb.auth.getUser(jwt);
  const user = auth?.user;
  if (!user) return json({ error: 'unauthorized' }, 401);

  // Yanlışlıkla silmeye karşı: kullanıcı e-postasını yazarak onaylar.
  const body = await req.json().catch(() => ({}));
  if (String(body.confirmEmail ?? '').trim().toLowerCase() !== (user.email ?? '').toLowerCase()) {
    return json({ error: 'confirm_mismatch' }, 400);
  }

  // Yönetici hesapları buradan silinemez (yetkisiz el değiştirmeyi önler); SQL ile kaldırılır.
  const { data: profile } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (profile?.role === 'admin') return json({ error: 'admin_account' }, 403);

  // 1) Depolanan videoları sil (klasör adı kullanıcı kimliğidir)
  try {
    for (let page = 0; page < 100; page++) {
      const { data: files, error } = await sb.storage.from('videos').list(user.id, { limit: 100 });
      if (error || !files || files.length === 0) break;
      await sb.storage.from('videos').remove(files.map((f) => `${user.id}/${f.name}`));
      if (files.length < 100) break;
    }
  } catch (_) {
    // Dosya silme başarısız olsa bile hesap silinir; artık sahipsiz dosyalar bakım sırasında temizlenir.
  }

  // 2) Kullanıcıyı sil: profil, kişiler, mektuplar, günlük, teslimatlar vb. zincirleme (cascade) silinir.
  const { error: delErr } = await sb.auth.admin.deleteUser(user.id);
  if (delErr) return json({ error: 'delete_failed', detail: delErr.message }, 500);

  return json({ ok: true });
});
