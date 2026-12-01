// Herkese açık form ucu (oturum gerekmez).
//   GET  ?slug=...            → form tanımı (yalnızca etkin formlar)
//   POST {slug, answers, hp}  → yanıtı doğrular, kaydeder, yöneticiye e-posta yollar
// Sınırlar: 30 KB gövde, alan başına en çok 2000 karakter, IP başına saatte 8 gönderim, bal küpü alanı.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';
import { emailConfigured, sendEmail } from '../_shared/email.ts';
import { formSubmissionMail } from '../_shared/templates.ts';

const MAX_BODY = 30_000;
const MAX_VALUE = 2000;
const HOURLY_LIMIT = 8;

interface FormField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'email' | 'phone' | 'select' | 'checkbox';
  required?: boolean;
  options?: string[];
}

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[0-9 +()\-]{7,20}$/;

function validate(fields: FormField[], raw: Record<string, unknown>): { ok: true; answers: { id: string; label: string; value: string }[] } | { ok: false; field: string } {
  const answers: { id: string; label: string; value: string }[] = [];
  for (const f of fields) {
    let v = raw[f.id];
    if (f.type === 'checkbox') v = v === true || v === 'true' ? 'Evet' : '';
    const value = typeof v === 'string' ? v.trim() : '';
    if (value.length > MAX_VALUE) return { ok: false, field: f.id };
    if (f.required && !value) return { ok: false, field: f.id };
    if (value) {
      if (f.type === 'email' && !EMAIL_RE.test(value)) return { ok: false, field: f.id };
      if (f.type === 'phone' && !PHONE_RE.test(value)) return { ok: false, field: f.id };
      if (f.type === 'select' && !(f.options ?? []).includes(value)) return { ok: false, field: f.id };
    }
    answers.push({ id: f.id, label: f.label, value });
  }
  return { ok: true, answers };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  if (req.method === 'GET') {
    const slug = new URL(req.url).searchParams.get('slug') ?? '';
    if (!/^[a-z0-9]{6,20}$/.test(slug)) return json({ error: 'not_found' }, 404);
    const { data } = await sb
      .from('forms')
      .select('title, description, fields, submit_label')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();
    if (!data) return json({ error: 'not_found' }, 404);
    return json(data);
  }

  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const text = await req.text();
  if (text.length > MAX_BODY) return json({ error: 'too_large' }, 413);
  let body: { slug?: string; answers?: Record<string, unknown>; hp?: string };
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  if (body.hp) return json({ ok: true }); // bal küpü: bot doldurmuş, sessizce yut
  if (!body.slug || !/^[a-z0-9]{6,20}$/.test(body.slug) || typeof body.answers !== 'object' || body.answers === null) {
    return json({ error: 'bad_request' }, 400);
  }

  const { data: form } = await sb
    .from('forms')
    .select('id, title, fields, notify_email, success_message')
    .eq('slug', body.slug)
    .eq('is_active', true)
    .maybeSingle();
  if (!form) return json({ error: 'not_found' }, 404);

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  const ipHash = (await sha(`${Deno.env.get('SUPABASE_URL')}|${ip}`)).slice(0, 32);
  const { count } = await sb
    .from('form_submissions')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', new Date(Date.now() - 3600_000).toISOString());
  if ((count ?? 0) >= HOURLY_LIMIT) return json({ error: 'rate_limited' }, 429);

  const checked = validate(form.fields as FormField[], body.answers);
  if (!checked.ok) return json({ error: 'invalid', field: checked.field }, 422);

  const { error } = await sb.from('form_submissions').insert({ form_id: form.id, answers: checked.answers, ip_hash: ipHash });
  if (error) return json({ error: 'store_failed' }, 500);

  // Bildirim: kayıt zaten alındı; e-posta başarısız olsa da kullanıcıya başarı döner (yanıt panelde durur).
  if (emailConfigured()) {
    let to: string[] = form.notify_email ? [form.notify_email] : [];
    if (!to.length) {
      const { data: admins } = await sb.from('profiles').select('email').eq('role', 'admin');
      to = (admins ?? []).map((a: { email: string }) => a.email).filter(Boolean);
    }
    const mail = formSubmissionMail({ formTitle: form.title, answers: checked.answers });
    await Promise.all(to.map((addr) => sendEmail(addr, mail)));
  }
  return json({ ok: true, message: form.success_message });
});
