// Ödeme başlatır (PayTR Direkt API): tutarı sunucuda hesaplar, "pending" ödeme kaydı açar ve imzalı form alanlarını döner.
//   POST {kind:'plan', plan:'silver'|'platinum'|'gold', storeCard?:boolean}  veya  {kind:'gift', orderIds:[...]}   (oturum gerekir)
// Kart bilgileri uygulamadaki formdan DOĞRUDAN PayTR'ye gönderilir; bu fonksiyona ve sunucumuza hiç uğramaz.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';
import { PAYTR_PAY_URL, PLAN_NAMES, decimalAmount, directSignature, paytrCurrency, paytrKeys, paytrTestMode, planCharge } from '../_shared/paytr.ts';

const hex = (u: Uint8Array) => Array.from(u).map((b) => b.toString(16).padStart(2, '0')).join('');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ascii = (s: string) =>
  s.replace(/[ğĞ]/g, (c) => (c === 'ğ' ? 'g' : 'G')).replace(/[üÜ]/g, (c) => (c === 'ü' ? 'u' : 'U')).replace(/[şŞ]/g, (c) => (c === 'ş' ? 's' : 'S'))
    .replace(/[ıİ]/g, (c) => (c === 'ı' ? 'i' : 'I')).replace(/[öÖ]/g, (c) => (c === 'ö' ? 'o' : 'O')).replace(/[çÇ]/g, (c) => (c === 'ç' ? 'c' : 'C'));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const keys = paytrKeys();
  if (!keys) return json({ error: 'payments_not_configured' }, 503);

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: auth } = await sb.auth.getUser(jwt);
  const user = auth?.user;
  if (!user?.email) return json({ error: 'unauthorized' }, 401);

  let body: { kind?: string; plan?: string; orderIds?: string[]; storeCard?: boolean; quote?: boolean };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  const { data: profile } = await sb.from('profiles').select('full_name, phone').eq('id', user.id).maybeSingle();

  let amountCents = 0;
  let currency = 'TRY';
  let ref: Record<string, unknown> = {};
  let items: { name: string; cents: number; qty: number }[] = [];
  let address = 'Dijital hizmet (adres gerekmez)';
  let storeCard = false;

  if (body.kind === 'plan') {
    const plan = String(body.plan ?? '');
    if (!PLAN_NAMES[plan]) return json({ error: 'invalid_plan' }, 422);
    const charge = await planCharge(sb, plan);
    if (!charge) return json({ error: 'price_unavailable' }, 422);
    // Ödeme ekranı tutarı göstersin diye: kayıt açmadan yalnızca teklif döner (aynı gün aynı kur kullanılır)
    if (body.quote === true) return json({ amountCents: charge.amountCents, currency: charge.currency, usdCents: charge.usdCents, rate: charge.rate, rateDate: charge.rateDate });
    amountCents = charge.amountCents;
    currency = charge.currency;
    storeCard = body.storeCard === true; // kullanıcı kutuyu açıkça işaretlediyse kart saklanır, her ay yenilenir
    ref = { plan, months: 1, usd_cents: charge.usdCents, ...(charge.rate ? { fx_rate: charge.rate, fx_date: charge.rateDate } : {}), ...(storeCard ? { store_card: true } : {}) };
    items = [{ name: `WillToYou ${PLAN_NAMES[plan]} üyelik (1 ay)`, cents: amountCents, qty: 1 }];
  } else if (body.kind === 'gift') {
    const ids = Array.isArray(body.orderIds) ? [...new Set(body.orderIds.map(String))] : [];
    if (ids.length === 0 || ids.length > 50 || !ids.every((i) => UUID.test(i))) return json({ error: 'invalid_orders' }, 422);
    const { data: orders } = await sb
      .from('gift_orders')
      .select('id, quantity, unit_price_cents, currency, ship_to, product_id')
      .eq('user_id', user.id)
      .eq('status', 'selected')
      .in('id', ids);
    if (!orders || orders.length !== ids.length) return json({ error: 'orders_not_payable' }, 422);
    if (new Set(orders.map((o) => o.currency)).size !== 1) return json({ error: 'mixed_currency' }, 422);
    currency = orders[0].currency;
    const { data: prods } = await sb.from('gift_products').select('id, titles').in('id', orders.map((o) => o.product_id));
    const title = (id: string) => {
      const t = (prods ?? []).find((p) => p.id === id)?.titles as Record<string, string> | undefined;
      return (t?.tr || t?.en || 'Hediye').slice(0, 80);
    };
    items = orders.map((o) => ({ name: title(o.product_id), cents: o.unit_price_cents, qty: o.quantity }));
    amountCents = orders.reduce((s, o) => s + o.unit_price_cents * o.quantity, 0);
    address = orders.map((o) => o.ship_to).find((a) => a && a.trim()) || 'Adres uygulamada kayıtlı';
    ref = { order_ids: ids };
  } else {
    return json({ error: 'invalid_kind' }, 422);
  }
  if (amountCents <= 0 || !['TRY', 'USD', 'EUR'].includes(currency)) return json({ error: 'invalid_amount' }, 422);

  const oid = 'WTY' + hex(crypto.getRandomValues(new Uint8Array(12)));
  const { error: insErr } = await sb.from('payments').insert({ merchant_oid: oid, user_id: user.id, kind: body.kind, ref, amount_cents: amountCents, currency });
  if (insErr) return json({ error: 'store_failed' }, 500);

  const userIp = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || '127.0.0.1';
  const testMode = paytrTestMode();
  const cur = paytrCurrency(currency);
  const amount = decimalAmount(amountCents);
  const returnUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/paytr-return`;
  const email = ascii(user.email);

  const paytr_token = await directSignature(keys, { userIp, oid, email, amount, installment: '0', currency: cur, testMode, non3d: '0' });
  const fields: Record<string, string> = {
    merchant_id: keys.id,
    user_ip: userIp,
    merchant_oid: oid,
    email,
    payment_amount: amount,
    payment_type: 'card',
    installment_count: '0',
    currency: cur,
    test_mode: testMode,
    non_3d: '0',
    paytr_token,
    user_name: ascii(profile?.full_name || user.email).slice(0, 60),
    user_address: ascii(address).slice(0, 400),
    user_phone: (profile?.phone || '').replace(/[^0-9+]/g, '').slice(0, 20) || '05000000000',
    user_basket: JSON.stringify(items.map((i) => [ascii(i.name), decimalAmount(i.cents), i.qty])),
    merchant_ok_url: returnUrl,
    merchant_fail_url: returnUrl,
    client_lang: 'tr',
    debug_on: testMode === '1' ? '1' : '0'
  };
  return json({ oid, action: PAYTR_PAY_URL, fields, testMode: testMode === '1', canStoreCard: body.kind === 'plan' });
});
