// PayTR Direkt API: kullanıcının bekleyen siparişi için imzalı ödeme formu alanlarını üretir.
// KART BİLGİSİ BU SUNUCUYA GELMEZ: uygulama kart alanlarını bu alanlara ekleyip formu doğrudan https://www.paytr.com/odeme adresine gönderir.
// Tutar istemciden ALINMAZ; siparişten sunucuda hesaplanır. PayTR anahtarları yalnızca burada (secret) bulunur.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { chargeKurus, directTokenHash, groupOidFor, oidFor, utf8ToBase64 } from '../_shared/paytr.ts';
import { fetchUsdTry } from '../_shared/fx.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAYTR_FORM_URL = 'https://www.paytr.com/odeme';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Yalnızca POST' }, 405);

  const merchantId = Deno.env.get('PAYTR_MERCHANT_ID');
  const merchantKey = Deno.env.get('PAYTR_MERCHANT_KEY');
  const merchantSalt = Deno.env.get('PAYTR_MERCHANT_SALT');
  if (!merchantId || !merchantKey || !merchantSalt) return json({ error: 'PayTR anahtarları sunucuda tanımlı değil' }, 500);

  const testMode = Deno.env.get('PAYTR_TEST_MODE') === '1' ? '1' : '0';
  const debugOn = Deno.env.get('PAYTR_DEBUG') === '0' ? '0' : '1'; // 1: PayTR hata nedenlerini açıkça döndürür

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const okUrl = `${supabaseUrl}/functions/v1/paytr-return?r=ok`;
  const failUrl = `${supabaseUrl}/functions/v1/paytr-return?r=fail`;
  const authHeader = req.headers.get('Authorization') ?? '';

  // 1) Kullanıcıyı doğrula
  const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return json({ error: 'Oturum doğrulanamadı', detail: userError?.message }, 401);
  const user = userData.user;

  // 2) Sipariş (tek sipariş) ya da sepet (sipariş grubu)
  let body: { order_id?: string; group_id?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Geçersiz istek gövdesi' }, 400);
  }
  const isGroup = !!body.group_id;
  if (isGroup) {
    if (body.order_id || !UUID.test(body.group_id!)) return json({ error: 'group_id geçersiz' }, 400);
  } else if (!body.order_id || !UUID.test(body.order_id)) {
    return json({ error: 'order_id geçersiz' }, 400);
  }

  type OrderRow = { id: string; user_id: string; quantity: number; amount: number | string; status: string; listings: { title: string } | null };
  const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  let orders: OrderRow[] = [];
  if (isGroup) {
    const { data: group, error: groupError } = await admin.from('order_groups').select('id, user_id, status').eq('id', body.group_id!).maybeSingle();
    if (groupError) return json({ error: 'Sepet okunamadı', detail: groupError.message }, 500);
    if (!group || group.user_id !== user.id) return json({ error: 'Sepet bulunamadı' }, 404);
    if (group.status !== 'pending') return json({ error: `Sepet ödemeye uygun değil (durum: ${group.status})` }, 409);
    const { data: rows, error: rowsError } = await admin
      .from('orders')
      .select('id, user_id, quantity, amount, status, listings(title)')
      .eq('group_id', group.id)
      .order('created_at', { ascending: true });
    if (rowsError) return json({ error: 'Sepet siparişleri okunamadı', detail: rowsError.message }, 500);
    orders = (rows ?? []) as unknown as OrderRow[];
    if (orders.length === 0) return json({ error: 'Sepet boş' }, 422);
    const notPending = orders.find((o) => o.status !== 'pending' || o.user_id !== user.id);
    if (notPending) return json({ error: `Sepetteki bir sipariş ödemeye uygun değil (durum: ${notPending.status})` }, 409);
  } else {
    const { data: single, error: orderError } = await admin
      .from('orders')
      .select('id, user_id, quantity, amount, status, listings(title)')
      .eq('id', body.order_id!)
      .maybeSingle();
    if (orderError) return json({ error: 'Sipariş okunamadı', detail: orderError.message }, 500);
    if (!single || single.user_id !== user.id) return json({ error: 'Sipariş bulunamadı' }, 404);
    if (single.status !== 'pending') return json({ error: `Sipariş ödemeye uygun değil (durum: ${single.status})` }, 409);
    orders = [single as unknown as OrderRow];
  }
  const order = orders[0];
  const totalUsd = orders.reduce((sum, o) => sum + Number(o.amount), 0);

  // 3) Alıcı bilgileri (PayTR için zorunlu)
  const { data: profile } = await admin.from('profiles').select('full_name, phone, address, is_active').eq('id', user.id).maybeSingle();
  if (!profile?.is_active) return json({ error: 'Hesabınız askıya alınmış' }, 403);
  const name = (profile?.full_name ?? '').trim().slice(0, 60);
  const phone = (profile?.phone ?? '').replace(/\D/g, '').slice(0, 20);
  const address = (profile?.address ?? '').trim().slice(0, 400);
  if (name.length < 3 || phone.length < 10 || address.length < 10) {
    return json({ error: 'Ödeme için ad soyad, telefon ve adres bilgisi gerekli' }, 422);
  }

  // 4) Güncel dolar/TL kuru ödeme anında alınır (Frankfurter); sipariş USD'dir, kartdan TL çekilir.
  //    FX_MARGIN_PERCENT (varsayılan 0): kur yalnızca günde bir güncellendiğinden, istenirse yüzde olarak güvenlik payı eklenir.
  let fx;
  try {
    fx = await fetchUsdTry(Deno.env.get('FX_API_URL') || undefined);
  } catch (e) {
    return json({ error: 'Döviz kuru alınamadı, ödeme başlatılamadı', detail: e instanceof Error ? e.message : String(e) }, 502);
  }
  // Güvenlik payı önce yönetim panelindeki ayardan (app_settings), yoksa ortam değişkeninden okunur; 0..20 arasına sıkıştırılır.
  const { data: marginRow } = await admin.from('app_settings').select('value').eq('key', 'fx_margin_percent').maybeSingle();
  const rawMargin = Number(String(marginRow?.value ?? '').replace(',', '.') || Deno.env.get('FX_MARGIN_PERCENT') || '0');
  const margin = Number.isFinite(rawMargin) ? Math.min(Math.max(rawMargin, 0), 20) : 0;
  const appliedRate = fx.rate * (1 + margin / 100);
  // Her sipariş kendi kuruşuna yuvarlanır; toplam, satırların toplamıdır (tek siparişte eskisiyle aynı sonuç).
  const lineKurus = orders.map((o) => chargeKurus(Number(o.amount), appliedRate));
  const totalKurus = lineKurus.reduce((sum, k) => sum + k, 0);
  if (totalKurus < 100) return json({ error: 'Ödeme tutarı en az 1 TL olmalı' }, 422);

  // Direkt API: payment_amount TL, noktalı ve iki ondalık. Sepet toplamı payment_amount ile aynı olmalı.
  const paymentAmount = (totalKurus / 100).toFixed(2);
  const basket = orders.map((o, i) => {
    const title = (o.listings?.title ?? 'Çekiliş bileti').slice(0, 100);
    return [`${title} - ${o.quantity} bilet`, (lineKurus[i] / 100).toFixed(2), 1];
  });
  const userBasket = utf8ToBase64(JSON.stringify(basket));

  // Müşterinin dış IP adresi (PayTR bunu zorunlu tutar). cf-connecting-ip'i Cloudflare kendisi yazar;
  // x-forwarded-for'un ilk değeri istemci tarafından uydurulabildiğinden yalnızca yedek olarak kullanılır.
  const userIp = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '';
  if (!userIp) return json({ error: 'İstemci IP adresi belirlenemedi' }, 400);

  const merchantOid = isGroup ? groupOidFor(body.group_id!, totalKurus) : oidFor(order.id, totalKurus); // tutar oid'de taşınır; bildirimde buradan doğrulanır
  const paymentType = 'card';
  const installmentCount = '0';
  const currency = 'TL';
  const non3d = '0'; // 3D Secure açık

  const paytrToken = await directTokenHash({
    merchantId,
    userIp,
    merchantOid,
    email: user.email ?? '',
    paymentAmount,
    paymentType,
    installmentCount,
    currency,
    testMode,
    non3d,
    salt: merchantSalt,
    key: merchantKey,
  });

  return json({
    action: PAYTR_FORM_URL,
    merchant_oid: merchantOid,
    amount_usd: totalUsd,
    amount_tl: totalKurus / 100,
    rate: appliedRate,
    rate_date: fx.date,
    fields: {
      merchant_id: merchantId,
      user_ip: userIp,
      merchant_oid: merchantOid,
      email: user.email ?? '',
      payment_type: paymentType,
      payment_amount: paymentAmount,
      installment_count: installmentCount,
      currency,
      test_mode: testMode,
      non_3d: non3d,
      paytr_token: paytrToken,
      merchant_ok_url: okUrl,
      merchant_fail_url: failUrl,
      user_name: name,
      user_address: address,
      user_phone: phone,
      user_basket: userBasket,
      client_lang: 'tr',
      debug_on: debugOn,
    },
  });
});
