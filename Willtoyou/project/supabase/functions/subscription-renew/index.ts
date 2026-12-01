// Saatlik çalışan aylık yenileme: pg_cron bu fonksiyonu x-cron-secret başlığıyla çağırır (017_recurring.sql).
// Süresi bitmek üzere olan ve otomatik yenilemesi açık üyelikleri PayTR'de kayıtlı karttan (utoken + ctoken) tahsil eder.
// Kartı yalnızca PayTR tutar; burada sadece belirteç vardır. Tahsilat 3D'siz yapılır: mağazada Non3D yetkisi gerekir.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { emailConfigured, sendEmail } from '../_shared/email.ts';
import {
  PAYTR_CARD_LIST_URL, PAYTR_PAY_URL, PLAN_NAMES, cardListSignature, decimalAmount, directSignature, paytrCurrency, paytrKeys, paytrTestMode, planCharge
} from '../_shared/paytr.ts';

const hex = (u: Uint8Array) => Array.from(u).map((b) => b.toString(16).padStart(2, '0')).join('');
const form = (o: Record<string, string>) => new URLSearchParams(o);
const post = async (url: string, body: URLSearchParams) => {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  return (await r.json()) as Record<string, unknown>;
};

/** PayTR kart listesinden ilk kartın ctoken'ını bulur (liste dizi ya da anahtarlı nesne gelebilir). */
function firstCard(res: unknown): { ctoken: string; requireCvv: boolean } | null {
  const list = Array.isArray(res) ? res : res && typeof res === 'object' ? (res as { ctoken?: unknown }).ctoken ? [res] : Object.values(res as object) : [];
  for (const c of list) {
    if (c && typeof c === 'object' && typeof (c as { ctoken?: unknown }).ctoken === 'string') {
      const card = c as { ctoken: string; require_cvv?: unknown };
      return { ctoken: card.ctoken, requireCvv: String(card.require_cvv ?? '0') === '1' };
    }
  }
  return null;
}

Deno.serve(async (req) => {
  const secret = Deno.env.get('CRON_SECRET');
  if (!secret || req.headers.get('x-cron-secret') !== secret) return new Response('unauthorized', { status: 401 });
  const keys = paytrKeys();
  if (!keys) return new Response('not configured', { status: 503 });

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: due, error } = await sb.rpc('renewals_due');
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });

  const testMode = paytrTestMode();
  const summary = { due: (due ?? []).length, paid: 0, pending: 0, failed: 0 };
  const returnUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/paytr-return`;

  for (const u of (due ?? []) as { user_id: string; email: string; full_name: string; phone: string; plan: string; utoken: string }[]) {
    // Aynı gün ikinci kez denenmesin: önce deneme zamanını işle
    await sb.from('billing_profiles').update({ last_attempt_at: new Date().toISOString() }).eq('user_id', u.user_id);

    const charge = await planCharge(sb, u.plan);
    const oid = 'WTY' + hex(crypto.getRandomValues(new Uint8Array(12)));
    const fail = async (reason: string) => {
      if (charge) {
        await sb.from('payments').insert({ merchant_oid: oid, user_id: u.user_id, kind: 'plan', ref: { plan: u.plan, months: 1, recurring: true, usd_cents: charge.usdCents }, amount_cents: charge.amountCents, currency: charge.currency });
        await sb.rpc('paytr_fulfill', { p_oid: oid, p_success: false, p_amount: 0, p_reason: reason });
      } else {
        await sb.from('billing_profiles').update({ fail_count: 3, auto_renew: false }).eq('user_id', u.user_id);
      }
      summary.failed++;
      if (emailConfigured() && u.email) {
        await sendEmail(u.email, {
          subject: 'WillToYou üyeliğiniz yenilenemedi',
          text: `${PLAN_NAMES[u.plan] ?? u.plan} üyeliğiniz kartınızdan otomatik yenilenemedi. Üyeliğiniz devam etsin diye uygulamadan Üyelik > Satın al ile kartınızı güncelleyebilirsiniz.`
        }).catch(() => undefined);
      }
    };
    if (!charge) {
      await fail('price_unavailable');
      continue;
    }

    try {
      const list = await post(PAYTR_CARD_LIST_URL, form({ merchant_id: keys.id, utoken: u.utoken, paytr_token: await cardListSignature(keys, u.utoken) }));
      const card = firstCard(list);
      if (!card) {
        await fail('no_stored_card');
        continue;
      }
      if (card.requireCvv) {
        await fail('cvv_required');
        continue;
      }

      await sb.from('payments').insert({
        merchant_oid: oid,
        user_id: u.user_id,
        kind: 'plan',
        ref: { plan: u.plan, months: 1, recurring: true, usd_cents: charge.usdCents, ...(charge.rate ? { fx_rate: charge.rate, fx_date: charge.rateDate } : {}) },
        amount_cents: charge.amountCents,
        currency: charge.currency
      });
      const cur = paytrCurrency(charge.currency);
      const amount = decimalAmount(charge.amountCents);
      const email = u.email;
      const token = await directSignature(keys, { userIp: '127.0.0.1', oid, email, amount, installment: '0', currency: cur, testMode, non3d: '1' });
      const res = await post(
        PAYTR_PAY_URL,
        form({
          merchant_id: keys.id,
          user_ip: '127.0.0.1',
          merchant_oid: oid,
          email,
          payment_amount: amount,
          payment_type: 'card',
          installment_count: '0',
          currency: cur,
          test_mode: testMode,
          non_3d: '1',
          paytr_token: token,
          user_name: (u.full_name || email).slice(0, 60),
          user_address: 'Dijital hizmet (adres gerekmez)',
          user_phone: (u.phone || '').replace(/[^0-9+]/g, '').slice(0, 20) || '05000000000',
          user_basket: JSON.stringify([[`WillToYou ${PLAN_NAMES[u.plan] ?? u.plan} üyelik (1 ay)`, amount, 1]]),
          merchant_ok_url: returnUrl,
          merchant_fail_url: returnUrl,
          client_lang: 'tr',
          utoken: u.utoken,
          ctoken: card.ctoken,
          recurring_payment: '1',
          debug_on: '0'
        })
      );
      const status = String(res.status ?? '');
      if (status === 'success') {
        await sb.rpc('paytr_fulfill', { p_oid: oid, p_success: true, p_amount: charge.amountCents, p_reason: '' });
        summary.paid++;
      } else if (status === 'wait_callback') {
        summary.pending++; // sonuç Bildirim URL'sine gelir
      } else {
        await sb.rpc('paytr_fulfill', { p_oid: oid, p_success: false, p_amount: 0, p_reason: String(res.msg ?? res.err_msg ?? 'failed').slice(0, 300) });
        summary.failed++;
      }
    } catch (e) {
      await sb.from('payments').update({ failed_reason: `renew_error:${(e as Error).message}`.slice(0, 300) }).eq('merchant_oid', oid);
      summary.failed++;
    }
  }
  return new Response(JSON.stringify(summary), { headers: { 'Content-Type': 'application/json' } });
});
