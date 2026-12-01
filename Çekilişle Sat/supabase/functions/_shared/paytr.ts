// PayTR iFrame API yardımcıları (Deno ve Node'da çalışır; yalnızca Web Crypto kullanır).

const enc = new TextEncoder();

export async function hmacBase64(message: string, key: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message));
  let binary = '';
  new Uint8Array(signature).forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

export function utf8ToBase64(text: string): string {
  let binary = '';
  enc.encode(text).forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

// get-token isteği için paytr_token: HMAC-SHA256(merchant_id + user_ip + merchant_oid + email + payment_amount +
// user_basket + no_installment + max_installment + currency + test_mode + merchant_salt, merchant_key)
export function tokenHash(p: {
  merchantId: string;
  userIp: string;
  merchantOid: string;
  email: string;
  paymentAmount: string;
  userBasket: string;
  noInstallment: string;
  maxInstallment: string;
  currency: string;
  testMode: string;
  salt: string;
  key: string;
}): Promise<string> {
  const data =
    p.merchantId + p.userIp + p.merchantOid + p.email + p.paymentAmount + p.userBasket + p.noInstallment + p.maxInstallment + p.currency + p.testMode;
  return hmacBase64(data + p.salt, p.key);
}

// Direkt API paytr_token: HMAC-SHA256(merchant_id + user_ip + merchant_oid + email + payment_amount + payment_type +
// installment_count + currency + test_mode + non_3d + merchant_salt, merchant_key)
export function directTokenHash(p: {
  merchantId: string;
  userIp: string;
  merchantOid: string;
  email: string;
  paymentAmount: string;
  paymentType: string;
  installmentCount: string;
  currency: string;
  testMode: string;
  non3d: string;
  salt: string;
  key: string;
}): Promise<string> {
  const data =
    p.merchantId + p.userIp + p.merchantOid + p.email + p.paymentAmount + p.paymentType + p.installmentCount + p.currency + p.testMode + p.non3d;
  return hmacBase64(data + p.salt, p.key);
}

// Bildirim (callback) imzası: HMAC-SHA256(merchant_oid + merchant_salt + status + total_amount, merchant_key)
export function callbackHash(p: { merchantOid: string; salt: string; status: string; totalAmount: string; key: string }): Promise<string> {
  return hmacBase64(p.merchantOid + p.salt + p.status + p.totalAmount, p.key);
}

// İmza karşılaştırması sabit sürede yapılır.
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// PayTR merchant_oid yalnızca harf ve rakam kabul eder. Ödemenin TL tutarı (kuruş) oid içine gömülür:
//   <32 haneli sipariş no (tiresiz)>K<kuruş>
// Oid, imzalı token'ın parçasıdır; istemci değiştirirse PayTR işlemi reddeder. Bildirimde tutar buradan doğrulanır,
// böylece kur ödeme anında alındığı hâlde sonradan değişse bile bildirim doğru tutarı bekler.
export const oidFor = (orderId: string, kurus: number) => orderId.replace(/-/g, '') + 'K' + kurus;

export function parseOid(oid: string): { orderId: string; kurus: number } | null {
  const m = /^([0-9a-f]{32})K(\d{1,12})$/i.exec(oid);
  if (!m) return null;
  const h = m[1].toLowerCase();
  const orderId = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  return { orderId, kurus: Number(m[2]) };
}

// Sepet ödemesi: birden çok sipariş tek PayTR işleminde ödenir. Oid'in başına G konur (siparişler hex ile başladığından karışmaz):
//   G<32 haneli sipariş grubu no (tiresiz)>K<toplam kuruş>
export const groupOidFor = (groupId: string, kurus: number) => 'G' + groupId.replace(/-/g, '') + 'K' + kurus;

export function parseGroupOid(oid: string): { groupId: string; kurus: number } | null {
  const m = /^G([0-9a-f]{32})K(\d{1,12})$/i.exec(oid);
  if (!m) return null;
  const h = m[1].toLowerCase();
  const groupId = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  return { groupId, kurus: Number(m[2]) };
}

// Sipariş tutarı (USD) x güncel kur, kuruşa yuvarlanmış TL.
export const chargeKurus = (amountUsd: number, usdTry: number) => Math.round(amountUsd * usdTry * 100);
