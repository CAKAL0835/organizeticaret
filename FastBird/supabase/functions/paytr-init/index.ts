// FastBird — PayTR iFrame ödeme başlatma
//
// İstemci (oturum açmış kullanıcı) { kind, vehicles? | vip_request_id? } gönderir.
// Tutar SUNUCUDA veritabanından hesaplanır; istemciye güvenilmez.
// Dönüş: { url, merchant_oid } — istemci url'yi açar, ödeme durumunu `payments` tablosundan izler.
//
// Gerekli Edge Function secret'ları (Supabase → Edge Functions → Secrets):
//   PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY, PAYTR_MERCHANT_SALT
//   PAYTR_TEST_MODE   ("1" = test, "0" = canlı; varsayılan "1")
//   PAYTR_OK_URL, PAYTR_FAIL_URL  (ödeme sonrası kullanıcının döneceği sayfalar)
// PayTR panelinde "Bildirim URL" olarak paytr-callback fonksiyonunun adresi girilmelidir.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.87.1";
import { createHmac } from "node:crypto";
import { Buffer } from "node:buffer";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

// ---- Ülke → tahsilat para birimi (constants/fx.ts ile aynı eşleme) -------------------------
// PayTR yalnız TL/EUR/USD/GBP/RUB tahsil eder; Frankfurter (ECB) RUB sunmaz → diğer ülkeler USD.
const EURO = new Set(["AT","BE","CY","DE","EE","ES","FI","FR","GR","HR","IE","IT","LT","LU","LV","MT","NL","PT","SI","SK"]);
function currencyForCountry(country: string): "USD" | "TRY" | "EUR" | "GBP" {
  const c = (country || "TR").toUpperCase();
  if (c === "TR") return "TRY";
  if (c === "GB") return "GBP";
  if (EURO.has(c)) return "EUR";
  return "USD";
}

// Frankfurter güncel kuru (1 saat önbellek). 1 USD = rate × currency
let rateCache: Record<string, { rate: number; at: number }> = {};
async function usdRate(to: string): Promise<number | null> {
  if (to === "USD") return 1;
  const hit = rateCache[to];
  if (hit && Date.now() - hit.at < 3600_000) return hit.rate;
  try {
    const r = await fetch(`https://api.frankfurter.dev/v1/latest?base=USD&symbols=${to}`);
    const j = await r.json();
    const rate = Number(j?.rates?.[to]);
    if (!(rate > 0)) return hit?.rate ?? null;
    rateCache[to] = { rate, at: Date.now() };
    return rate;
  } catch {
    return hit?.rate ?? null; // ağ hatasında son bilinen kur
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const merchantId = Deno.env.get("PAYTR_MERCHANT_ID");
  const merchantKey = Deno.env.get("PAYTR_MERCHANT_KEY");
  const merchantSalt = Deno.env.get("PAYTR_MERCHANT_SALT");
  if (!merchantId || !merchantKey || !merchantSalt) return json({ error: "paytr_not_configured" }, 503);

  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  // Kullanıcıyı doğrula
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: u, error: uerr } = await admin.auth.getUser(token);
  if (uerr || !u?.user) return json({ error: "not_authenticated" }, 401);
  const user = u.user;

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }

  const meta = body.kind === "courier_membership"
    ? { vehicles: Array.isArray(body.vehicles) ? body.vehicles.map(String) : [] }
    : { vip_request_id: String(body.vip_request_id ?? "") };

  const { data: prof } = await admin.from("profiles").select("full_name, phone, city, district, country").eq("id", user.id).maybeSingle();

  // Kullanıcının ülkesi: profil → istemcinin gönderdiği cihaz bölgesi → TR
  const country = String(prof?.country ?? body.country ?? "TR").toUpperCase().slice(0, 2);
  const chargeCurrency = currencyForCountry(country);
  const rate = await usdRate(chargeCurrency);
  if (rate === null) return json({ error: "fx_unavailable" }, 503);

  const { data: pay, error: perr } = await admin.rpc("fb_create_payment", {
    p_user: user.id, p_kind: body.kind, p_meta: meta, p_currency: chargeCurrency, p_rate: rate,
  });
  if (perr) return json({ error: perr.message }, 400);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "127.0.0.1";
  const kuruş = String(Math.round(Number(pay.amount) * 100));
  const itemName = pay.kind === "courier_membership" ? "FastBird Kurye Uyeligi (30 gun)" : "FastBird VIP Kaparo";
  const basket = Buffer.from(JSON.stringify([[itemName, Number(pay.amount).toFixed(2), 1]])).toString("base64");
  const noInstallment = "1";
  const maxInstallment = "0";
  const currency = pay.currency === "TRY" ? "TL" : pay.currency;
  const testMode = Deno.env.get("PAYTR_TEST_MODE") ?? "1";
  const email = user.email ?? "noemail@fastbird.app";

  const hashStr = merchantId + ip + pay.merchant_oid + email + kuruş + basket + noInstallment + maxInstallment + currency + testMode;
  const paytrToken = createHmac("sha256", merchantKey).update(hashStr + merchantSalt).digest("base64");

  const form = new URLSearchParams({
    merchant_id: merchantId,
    user_ip: ip,
    merchant_oid: pay.merchant_oid,
    email,
    payment_amount: kuruş,
    paytr_token: paytrToken,
    user_basket: basket,
    debug_on: testMode === "1" ? "1" : "0",
    no_installment: noInstallment,
    max_installment: maxInstallment,
    user_name: prof?.full_name ?? "FastBird Kullanici",
    user_address: [prof?.district, prof?.city].filter(Boolean).join(" / ") || "Turkiye",
    user_phone: prof?.phone ?? "05000000000",
    merchant_ok_url: Deno.env.get("PAYTR_OK_URL") ?? "https://fastbird.app/odeme-basarili",
    merchant_fail_url: Deno.env.get("PAYTR_FAIL_URL") ?? "https://fastbird.app/odeme-hata",
    timeout_limit: "30",
    currency,
    test_mode: testMode,
    lang: "tr",
  });

  const res = await fetch("https://www.paytr.com/odeme/api/get-token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const out = await res.json().catch(() => null);
  if (!out || out.status !== "success") {
    await admin.rpc("fb_apply_payment", { p_oid: pay.merchant_oid, p_success: false, p_reason: String(out?.reason ?? "get_token_failed") });
    return json({ error: "paytr_token_failed", reason: out?.reason ?? null }, 502);
  }
  return json({
    url: `https://www.paytr.com/odeme/guvenli/${out.token}`,
    merchant_oid: pay.merchant_oid,
    amount: Number(pay.amount),          // tahsil edilen tutar
    currency: pay.currency,              // tahsil edilen para birimi
    usd_amount: Number(pay.usd_amount),  // liste fiyatı
    fx_rate: Number(pay.fx_rate),
  });
});
