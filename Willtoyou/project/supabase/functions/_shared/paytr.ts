// PayTR Direkt API yardımcıları (imza üretimi ve doğrulama, üyelik tutarı).
// Gizli değerler yalnızca sunucuda ortam değişkeni olarak durur: PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY, PAYTR_MERCHANT_SALT.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { usdTryRate } from './fx.ts';

export const PAYTR_PAY_URL = 'https://www.paytr.com/odeme';
export const PAYTR_CARD_LIST_URL = 'https://www.paytr.com/odeme/capi/list';

export interface PaytrKeys {
  id: string;
  key: string;
  salt: string;
}

export function paytrKeys(): PaytrKeys | null {
  const id = Deno.env.get('PAYTR_MERCHANT_ID');
  const key = Deno.env.get('PAYTR_MERCHANT_KEY');
  const salt = Deno.env.get('PAYTR_MERCHANT_SALT');
  return id && key && salt ? { id, key, salt } : null;
}

const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)));

/** HMAC-SHA256 → base64 (PayTR'nin tüm imzaları bu biçimde). */
export async function hmacBase64(message: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(message)));
}

/** Direkt API ödeme imzası: merchant_id + user_ip + merchant_oid + email + payment_amount + payment_type + installment_count + currency + test_mode + non_3d, sonuna salt. */
export function directSignature(
  k: PaytrKeys,
  f: { userIp: string; oid: string; email: string; amount: string; installment: string; currency: string; testMode: string; non3d: string }
) {
  return hmacBase64(k.id + f.userIp + f.oid + f.email + f.amount + 'card' + f.installment + f.currency + f.testMode + f.non3d + k.salt, k.key);
}

/** Kayıtlı kart listesi imzası: utoken + salt. */
export function cardListSignature(k: PaytrKeys, utoken: string) {
  return hmacBase64(utoken + k.salt, k.key);
}

/** Bildirim imzası: merchant_oid + salt + status + total_amount. */
export function callbackSignature(k: PaytrKeys, oid: string, status: string, total: string) {
  return hmacBase64(oid + k.salt + status + total, k.key);
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/** Veritabanındaki para birimi → PayTR kodu */
export const paytrCurrency = (c: string) => (c === 'TRY' ? 'TL' : c);

/** PayTR'nin istediği tutar biçimi: iki ondalıklı (12.50). */
export const decimalAmount = (cents: number) => (cents / 100).toFixed(2);

/** Canlıya geçene kadar test modu: yalnızca PAYTR_TEST_MODE=0 ise canlı. */
export const paytrTestMode = () => (Deno.env.get('PAYTR_TEST_MODE') === '0' ? '0' : '1');

export const PLAN_NAMES: Record<string, string> = { silver: 'Gümüş', platinum: 'Platin', gold: 'Altın' };

export interface PlanCharge {
  /** Tahsil edilecek tutar (kuruş/cent) ve para birimi */
  amountCents: number;
  currency: string;
  /** Panelde girilen dolar fiyatı (cent) */
  usdCents: number;
  /** TL'ye çevrildiyse kullanılan kur (1 USD = rate TL), değilse null */
  rate: number | null;
  rateDate: string | null;
}

/**
 * Üyelik tutarı SUNUCUDA hesaplanır. Panelde fiyatlar dolar olarak girilir ve uygulamada dolar gösterilir.
 * PAYTR_PLAN_CURRENCY=TRY (varsayılan): ödeme anında Frankfurter kuruyla TL'ye çevrilip TL tahsil edilir.
 * PAYTR_PLAN_CURRENCY=USD: PayTR hesabında dolar tahsilatı açıkça tanımlıysa doğrudan dolar tahsil edilir.
 * Kur alınamazsa null döner (ödeme başlatılmaz).
 */
export async function planCharge(sb: SupabaseClient, plan: string): Promise<PlanCharge | null> {
  if (!PLAN_NAMES[plan]) return null;
  const { data: cfg } = await sb.from('app_config').select('value').eq('key', 'pricing').maybeSingle();
  const price = Number((cfg?.value as Record<string, { current?: number }> | null)?.[plan]?.current);
  if (!Number.isFinite(price) || price <= 0) return null;
  const usdCents = Math.round(price * 100);
  if (Deno.env.get('PAYTR_PLAN_CURRENCY') === 'USD') return { amountCents: usdCents, currency: 'USD', usdCents, rate: null, rateDate: null };

  const fx = await usdTryRate(sb);
  if (!fx) return null;
  return { amountCents: Math.round(usdCents * fx.rate), currency: 'TRY', usdCents, rate: fx.rate, rateDate: fx.date };
}
