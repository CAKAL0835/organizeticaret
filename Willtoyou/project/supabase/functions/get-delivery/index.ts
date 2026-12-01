// Alıcının e-postadaki özel bağlantıyla içeriği okuması (oturum gerekmez).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const token = new URL(req.url).searchParams.get('token') ?? '';
  if (!/^[a-f0-9]{48}$/.test(token)) return json({ error: 'not_found' }, 404);

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false }
  });

  const { data: dl } = await sb.from('deliveries').select('*').eq('token', token).maybeSingle();
  // Yalnızca gönderilmiş (e-postayla bağlantısı iletilmiş) teslimatlar açılır.
  if (!dl || dl.status !== 'sent') return json({ error: 'not_found' }, 404);
  // Bağlantılar gönderimden 180 gün sonra kapanır (eski bir e-posta sonsuza kadar kapı olarak kalmasın).
  if (!dl.sent_at || Date.now() - Date.parse(dl.sent_at) > 180 * 24 * 3_600_000) return json({ error: 'not_found' }, 404);

  const { data: sender } = await sb.from('profiles').select('full_name, language').eq('id', dl.user_id).maybeSingle();

  const out: Record<string, unknown> = {
    kind: dl.kind,
    sender: sender?.full_name ?? '',
    language: sender?.language ?? 'tr',
    recipientName: dl.recipient_name,
    sentAt: dl.sent_at
  };

  if (dl.kind === 'message') {
    const { data: m } = await sb.from('messages').select('title, content, created_at').eq('id', dl.item_id).maybeSingle();
    if (!m) return json({ error: 'not_found' }, 404);
    Object.assign(out, { title: m.title, content: m.content, createdAt: m.created_at });
  } else if (dl.kind === 'video') {
    const { data: v } = await sb.from('videos').select('title, description, storage_path, created_at').eq('id', dl.item_id).maybeSingle();
    if (!v) return json({ error: 'not_found' }, 404);
    let videoUrl: string | null = null;
    if (v.storage_path) {
      const { data: signed } = await sb.storage.from('videos').createSignedUrl(v.storage_path, 6 * 3600);
      videoUrl = signed?.signedUrl ?? null;
    }
    Object.assign(out, { title: v.title, content: v.description, videoUrl, createdAt: v.created_at });
  } else {
    let q = sb.from('diary_entries').select('entry_date, content').eq('user_id', dl.user_id).order('entry_date', { ascending: true });
    if (dl.contact_id) q = q.contains('recipient_ids', [dl.contact_id]);
    const { data: entries } = await q;
    Object.assign(out, { entries: entries ?? [] });
  }

  if (!dl.opened_at) await sb.from('deliveries').update({ opened_at: new Date().toISOString() }).eq('id', dl.id);
  return json(out);
});
