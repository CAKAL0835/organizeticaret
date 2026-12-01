// Motor nabız kontrolü ve haftalık rapor. pg_cron x-cron-secret ile çağırır (007_monitoring.sql).
//   {}                      -> motor durmuş / teslimat takılmış mı bak, sorun varsa uyarı e-postası gönder
//   {"mode":"weekly"}       -> haftalık özet e-postası
import { createClient } from 'npm:@supabase/supabase-js@2';
import { emailConfigured, sendEmail } from '../_shared/email.ts';

const HOUR = 3_600_000;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

Deno.serve(async (req) => {
  const secret = Deno.env.get('CRON_SECRET');
  if (!secret || req.headers.get('x-cron-secret') !== secret) return new Response('unauthorized', { status: 401 });

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const body = await req.json().catch(() => ({}));
  const mode = body?.mode === 'weekly' ? 'weekly' : 'check';
  const now = new Date();

  const { data: st } = await sb.from('engine_settings').select('*').eq('id', 1).maybeSingle();

  // Alıcı: ayardaki adres, yoksa ALERT_EMAIL, yoksa ilk yönetici
  let to: string = st?.alert_email || Deno.env.get('ALERT_EMAIL') || '';
  if (!to) {
    const { data: admin } = await sb.from('profiles').select('email').eq('role', 'admin').limit(1).maybeSingle();
    to = admin?.email || '';
  }
  if (!to || !emailConfigured()) {
    return Response.json({ ok: false, reason: !to ? 'no_recipient' : 'email_not_configured' });
  }

  const count = async (table: string, build: (q: any) => any) => {
    const { count: c } = await build(sb.from(table).select('id', { count: 'exact', head: true }));
    return c ?? 0;
  };
  const since = (h: number) => new Date(now.getTime() - h * HOUR).toISOString();

  if (mode === 'check') {
    const problems: string[] = [];
    const last = st?.last_tick_at ? new Date(st.last_tick_at) : null;
    if (!last || now.getTime() - last.getTime() > 3 * HOUR) {
      problems.push(`Teslimat motoru çalışmıyor görünüyor. Son çalışma: ${last ? last.toISOString() : 'hiç kayıt yok'}.`);
    }
    const stuck = await count('deliveries', (q) => q.eq('status', 'pending').lt('scheduled_for', since(3)));
    if (stuck > 0) problems.push(`${stuck} teslimat 3 saatten uzun süredir gönderilmeyi bekliyor.`);
    const failed = await count('deliveries', (q) => q.eq('status', 'failed').gte('created_at', since(24)));
    if (failed > 0) problems.push(`Son 24 saatte ${failed} teslimat başarısız oldu.`);

    if (problems.length === 0) return Response.json({ ok: true, problems: 0 });

    const lastAlert = st?.last_alert_at ? new Date(st.last_alert_at) : null;
    if (lastAlert && now.getTime() - lastAlert.getTime() < 12 * HOUR) return Response.json({ ok: true, problems: problems.length, skipped: 'cooldown' });

    const html = `<p><strong>WillToYou uyarısı</strong></p><ul>${problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul><p>Yönetici panelindeki "Teslimat motoru" sayfasından kontrol edebilirsiniz.</p>`;
    const r = await sendEmail(to, { subject: 'WillToYou: motor uyarısı', html, text: problems.join('\n') });
    if (r.ok) await sb.from('engine_settings').update({ last_alert_at: now.toISOString() }).eq('id', 1);
    return Response.json({ ok: r.ok, problems: problems.length, error: r.error });
  }

  // Haftalık özet
  const week = since(24 * 7);
  const [users, newUsers, warnings, sent, failed, errors, deceased] = await Promise.all([
    count('profiles', (q) => q),
    count('profiles', (q) => q.gte('created_at', week)),
    count('engine_events', (q) => q.eq('kind', 'warning').gte('created_at', week)),
    count('deliveries', (q) => q.eq('status', 'sent').gte('sent_at', week)),
    count('deliveries', (q) => q.eq('status', 'failed').gte('created_at', week)),
    count('client_errors', (q) => q.gte('created_at', week)),
    count('profiles', (q) => q.eq('engine_status', 'deceased'))
  ]);
  const rows: [string, number][] = [
    ['Toplam kullanıcı', users],
    ['Bu hafta yeni kullanıcı', newUsers],
    ['Bu hafta gönderilen giriş uyarısı', warnings],
    ['Bu hafta başarıyla teslim edilen', sent],
    ['Bu hafta başarısız teslimat', failed],
    ['Bu hafta uygulama hatası kaydı', errors],
    ['Teslimatı başlamış hesap (toplam)', deceased]
  ];
  const html = `<p><strong>WillToYou haftalık özet</strong></p><table cellpadding="6">${rows
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td><strong>${v}</strong></td></tr>`)
    .join('')}</table><p>Son motor çalışması: ${esc(st?.last_tick_at ?? 'kayıt yok')}</p>`;
  const r = await sendEmail(to, { subject: 'WillToYou: haftalık özet', html, text: rows.map(([k, v]) => `${k}: ${v}`).join('\n') });
  return Response.json({ ok: r.ok, error: r.error });
});
