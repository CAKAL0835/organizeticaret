// PayTR "Bildirim URL" ucu: ödeme sonucu buraya imzalı olarak gelir. İmza doğrulanmazsa hiçbir şey uygulanmaz.
// PayTR yanıt olarak düz metin "OK" bekler; aksi halde bildirimi tekrar tekrar yollar.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { callbackSignature, paytrKeys, safeEqual } from '../_shared/paytr.ts';

const text = (body: string, status = 200) => new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return text('method not allowed', 405);
  const keys = paytrKeys();
  if (!keys) return text('not configured', 503);

  const form = await req.formData().catch(() => null);
  if (!form) return text('bad request', 400);
  const oid = String(form.get('merchant_oid') ?? '');
  const status = String(form.get('status') ?? '');
  const total = String(form.get('total_amount') ?? '');
  const hash = String(form.get('hash') ?? '');

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  // Teşhis kaydı: bildirimin gelip gelmediği yönetim panelindeki hata kayıtlarında görünür (yalnızca sipariş no ve alan adları, değer yok)
  const trace = (result: string) =>
    sb.from('client_errors').insert({
      platform: 'paytr',
      app_version: 'callback',
      message: `paytr-callback ${result}`.slice(0, 500),
      stack: [...form.keys()].join(',').slice(0, 300),
      path: oid.slice(0, 64)
    });

  const expected = await callbackSignature(keys, oid, status, total);
  if (!oid || !safeEqual(expected, hash)) {
    await trace('bad hash');
    return text('PAYTR notification failed: bad hash', 400);
  }
  const reason = String(form.get('failed_reason_msg') ?? form.get('failed_reason_code') ?? '');
  // Kart saklama açıksa PayTR bildirimde "utoken" yollar. Hangi alanların geldiğini kaydediyoruz (yalnızca alan adları, değerler değil).
  const utoken = String(form.get('utoken') ?? '');
  await sb.from('payments').update({ callback_fields: [...form.keys()].join(',').slice(0, 300) }).eq('merchant_oid', oid);
  const { error } = await sb.rpc('paytr_fulfill', {
    p_oid: oid,
    p_success: status === 'success',
    p_amount: Number(total),
    p_reason: reason,
    p_utoken: utoken || null
  });
  // Kayıt yazılamadıysa "OK" dönme: PayTR daha sonra yeniden dener
  await trace(error ? `fulfill error: ${error.message}` : `ok status=${status}`);
  if (error) return text('retry later', 500);
  return text('OK');
});
