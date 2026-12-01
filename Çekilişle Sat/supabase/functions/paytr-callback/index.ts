// PayTR "Bildirim URL"i: ödeme sonucunu PayTR sunucusu buraya gönderir. Tarayıcıdan/uygulamadan ÇAĞRILMAZ.
// Yalnızca imzası doğrulanan bildirim işlenir; biletler ancak burada (service role) verilir.
// PayTR'ye her geçerli bildirim için düz metin "OK" dönmek gerekir, aksi halde bildirimi tekrar eder.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { callbackHash, parseGroupOid, parseOid, safeEqual } from '../_shared/paytr.ts';

const ok = () => new Response('OK', { status: 200, headers: { 'Content-Type': 'text/plain' } });
const reject = (message: string, status = 400) => new Response(message, { status, headers: { 'Content-Type': 'text/plain' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reject('Yalnızca POST', 405);

  const merchantKey = Deno.env.get('PAYTR_MERCHANT_KEY');
  const merchantSalt = Deno.env.get('PAYTR_MERCHANT_SALT');
  if (!merchantKey || !merchantSalt) return reject('PayTR anahtarları tanımlı değil', 500);
  const testModeOn = Deno.env.get('PAYTR_TEST_MODE') === '1';

  const form = new URLSearchParams(await req.text());
  const merchantOid = form.get('merchant_oid') ?? '';
  const status = form.get('status') ?? '';
  const totalAmount = form.get('total_amount') ?? '';
  const hash = form.get('hash') ?? '';

  // 1) İmza: PayTR'den geldiğini doğrular
  const expected = await callbackHash({ merchantOid, salt: merchantSalt, status, totalAmount, key: merchantKey });
  if (!hash || !safeEqual(hash, expected)) return reject('PAYTR notification failed: bad hash');

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  // Sepet ödemesi (oid "G" ile başlar): birden çok sipariş tek işlemde ödenmiştir.
  const groupParsed = parseGroupOid(merchantOid);
  if (groupParsed) return handleGroup(admin, form, merchantOid, groupParsed, status, totalAmount, testModeOn);

  const parsed = parseOid(merchantOid);
  const orderId = parsed?.orderId ?? null;
  const audit = (action: string, details: Record<string, unknown>) =>
    admin.from('audit_log').insert({ action, entity: 'orders', entity_id: orderId ?? merchantOid, details });

  if (!parsed || !orderId) {
    await audit('paytr_unknown_oid', { merchantOid });
    return ok();
  }

  const { data: order, error: orderError } = await admin
    .from('orders')
    .select('id, user_id, quantity, amount, status, listings(title)')
    .eq('id', orderId)
    .maybeSingle();
  if (orderError) return reject('Sipariş okunamadı: ' + orderError.message, 500); // PayTR tekrar dener
  if (!order) {
    await audit('paytr_order_not_found', { merchantOid });
    return ok();
  }

  // Aynı bildirim tekrar gelirse sipariş zaten işlenmiştir
  if (order.status !== 'pending') return ok();

  if (status !== 'success') {
    // Sipariş "beklemede" kalır: kullanıcı aynı siparişi başka bir kartla yeniden deneyebilir ve eski bir denemenin
    // gecikmiş hata bildirimi, sonraki başarılı ödemeyi geçersiz kılmaz. Neden kullanıcıya bildirim olarak bırakılır.
    const reasonCode = form.get('failed_reason_code');
    const reasonMsg = form.get('failed_reason_msg');
    await audit('paytr_payment_failed', { reason_code: reasonCode, reason_msg: reasonMsg });
    // Kullanıcı nedeni uygulamada görebilsin diye bildirim olarak da bırakılır
    await admin.from('notifications').insert({
      user_id: order.user_id,
      title: 'Ödeme tamamlanamadı',
      body: `Ödeme onaylanmadı${reasonMsg ? `: ${reasonMsg}` : ''}${reasonCode ? ` (kod: ${reasonCode})` : ''}. Kartınızdan çekim yapılmadı.`,
    });
    return ok();
  }

  // 2) Gerçek ödeme mi? Test modunda yapılmış işlem için bilet verilmez (mağaza canlı iken PAYTR_TEST_MODE=0)
  if (form.get('test_mode') === '1' && !testModeOn) {
    await audit('paytr_test_payment_ignored', { merchantOid });
    return ok();
  }

  // 3) Tutar doğrulaması. Beklenen TL tutarı, ödeme oturumu açılırken oid'e gömülen kuruştur (oid imzalı token'ın parçası,
  //    istemci değiştiremez). Ödenen tutar ona eşit olmalı; ayrıca kur makul aralıkta (1-1000 TL/USD) olmalı.
  const paidKurus = Number(form.get('payment_amount') ?? totalAmount);
  const impliedRate = parsed.kurus / 100 / Number(order.amount);
  if (paidKurus !== parsed.kurus || !(impliedRate >= 1 && impliedRate <= 1000)) {
    await audit('paytr_amount_mismatch', { merchantOid, paidKurus, expectedKurus: parsed.kurus, impliedRate });
    return ok(); // Tekrar denemek sonucu değiştirmez; yönetici inceler
  }

  // 4) Biletleri ver
  const { error: fulfillError } = await admin.rpc('fulfill_order', {
    p_order_id: order.id,
    p_provider: 'paytr',
    p_reference: merchantOid,
  });
  if (fulfillError) {
    const msg = fulfillError.message ?? '';
    if (msg.includes('beklemede değil')) return ok(); // aynı anda gelen ikinci bildirim
    if (msg.includes('bilet kalmadı')) {
      // Ödeme alındı ama bilet kalmadı: iade gerekir. (fulfill_order içindeki "failed" güncellemesi istisna yüzünden
      // geri alındığından sipariş burada işaretlenir; böylece sürekli "beklemede" kalmaz.)
      await admin.from('orders').update({ status: 'failed', provider_reference: merchantOid }).eq('id', order.id).eq('status', 'pending');
      await audit('paytr_refund_needed', { merchantOid, paidKurus, message: msg });
      await admin.from('notifications').insert({
        user_id: order.user_id,
        title: 'Siparişin tamamlanamadı',
        body: 'Ödeme alındı ancak biletler tükendiği için siparişin tamamlanamadı. Ödemen iade edilecek.',
      });
      return ok();
    }
    return reject('Bilet verilemedi: ' + msg, 500); // PayTR tekrar dener
  }

  const title = (order.listings as unknown as { title: string } | null)?.title ?? 'çekiliş';
  await admin.from('notifications').insert({
    user_id: order.user_id,
    title: 'Bilet satın alma işlemin tamamlandı',
    body: `${title} çekilişi için ${order.quantity} bilet hesabına eklendi.`,
  });

  return ok();
});

type Admin = ReturnType<typeof createClient>;

// Sepet bildirimi: tutar toplam sipariş tutarına göre doğrulanır; her sipariş ayrı ayrı işlenir.
// Bir siparişte bilet kalmadıysa yalnızca o sipariş "iade gerekli" olarak işaretlenir, diğerleri tamamlanır.
async function handleGroup(
  admin: Admin,
  form: URLSearchParams,
  merchantOid: string,
  parsed: { groupId: string; kurus: number },
  status: string,
  totalAmount: string,
  testModeOn: boolean
): Promise<Response> {
  const audit = (action: string, details: Record<string, unknown>) =>
    admin.from('audit_log').insert({ action, entity: 'order_groups', entity_id: parsed.groupId, details });

  const { data: group, error: groupError } = await admin.from('order_groups').select('id, user_id, status').eq('id', parsed.groupId).maybeSingle();
  if (groupError) return reject('Sepet okunamadı: ' + groupError.message, 500);
  if (!group) {
    await audit('paytr_order_not_found', { merchantOid });
    return ok();
  }
  if (group.status !== 'pending') return ok();

  const { data: rows, error: rowsError } = await admin
    .from('orders')
    .select('id, user_id, quantity, amount, status, listings(title)')
    .eq('group_id', group.id);
  if (rowsError) return reject('Sepet siparişleri okunamadı: ' + rowsError.message, 500);
  const orders = (rows ?? []) as unknown as { id: string; user_id: string; quantity: number; amount: number | string; status: string; listings: { title: string } | null }[];

  if (status !== 'success') {
    const reasonCode = form.get('failed_reason_code');
    const reasonMsg = form.get('failed_reason_msg');
    await audit('paytr_payment_failed', { reason_code: reasonCode, reason_msg: reasonMsg });
    await admin.from('notifications').insert({
      user_id: group.user_id,
      title: 'Ödeme tamamlanamadı',
      body: `Ödeme onaylanmadı${reasonMsg ? `: ${reasonMsg}` : ''}${reasonCode ? ` (kod: ${reasonCode})` : ''}. Kartınızdan çekim yapılmadı.`,
    });
    return ok();
  }

  if (form.get('test_mode') === '1' && !testModeOn) {
    await audit('paytr_test_payment_ignored', { merchantOid });
    return ok();
  }

  // Tutar doğrulaması: oid'e gömülü kuruş = ödenen tutar; kur makul aralıkta (1-1000 TL/USD)
  const totalUsd = orders.reduce((sum, o) => sum + Number(o.amount), 0);
  const paidKurus = Number(form.get('payment_amount') ?? totalAmount);
  const impliedRate = totalUsd > 0 ? parsed.kurus / 100 / totalUsd : 0;
  if (paidKurus !== parsed.kurus || !(impliedRate >= 1 && impliedRate <= 1000)) {
    await audit('paytr_amount_mismatch', { merchantOid, paidKurus, expectedKurus: parsed.kurus, impliedRate });
    return ok();
  }

  const completed: string[] = [];
  for (const o of orders) {
    if (o.status !== 'pending') continue; // daha önce işlenmiş (bildirim tekrarı)
    const { error: fulfillError } = await admin.rpc('fulfill_order', { p_order_id: o.id, p_provider: 'paytr', p_reference: merchantOid });
    const title = o.listings?.title ?? 'çekiliş';
    if (!fulfillError) {
      completed.push(`${title} (${o.quantity})`);
      continue;
    }
    const msg = fulfillError.message ?? '';
    if (msg.includes('beklemede değil')) continue;
    if (msg.includes('bilet kalmadı')) {
      await admin.from('orders').update({ status: 'failed', provider_reference: merchantOid }).eq('id', o.id).eq('status', 'pending');
      await admin.from('audit_log').insert({
        action: 'paytr_refund_needed',
        entity: 'orders',
        entity_id: o.id,
        details: { merchantOid, groupId: parsed.groupId, amountUsd: Number(o.amount), message: msg },
      });
      await admin.from('notifications').insert({
        user_id: o.user_id,
        title: 'Siparişin tamamlanamadı',
        body: `${title} için ödeme alındı ancak biletler tükendiği için bu sipariş tamamlanamadı. Bu kalemin ödemesi iade edilecek.`,
      });
      continue;
    }
    return reject('Bilet verilemedi: ' + msg, 500); // PayTR tekrar dener; tamamlanan siparişler tekrar işlenmez
  }

  // Grubun son durumu: en az bir sipariş ödendiyse "paid", hiçbiri ödenmediyse "failed"
  const { data: after } = await admin.from('orders').select('status').eq('group_id', group.id);
  const anyPaid = (after ?? []).some((r: { status: string }) => r.status === 'paid');
  await admin
    .from('order_groups')
    .update({ status: anyPaid ? 'paid' : 'failed', provider_reference: merchantOid, paid_at: anyPaid ? new Date().toISOString() : null })
    .eq('id', group.id)
    .eq('status', 'pending');

  if (completed.length > 0) {
    await admin.from('notifications').insert({
      user_id: group.user_id,
      title: 'Bilet satın alma işlemin tamamlandı',
      body: `Sepetindeki biletler hesabına eklendi: ${completed.join(', ')}.`,
    });
  }
  return ok();
}
