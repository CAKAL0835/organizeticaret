// FastBird — "AI'a Sor" müşteri hizmetleri asistanı (Google Gemini, ücretsiz model)
//
// Gizlilik: API anahtarı yalnızca bu fonksiyonun gizli ayarındadır (GEMINI_API_KEY), uygulamada yoktur.
// Modele yalnızca kullanıcının yazdığı sohbet metni gider; ad, telefon, adres vb. kişisel veri gönderilmez.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.87.1";
import { buildAssistantPrompt } from "../_shared/knowledge.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const SUPPORT_EMAIL = Deno.env.get("SUPPORT_EMAIL") ?? "support@fastbird.com";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return json({ error: "ai_not_configured" }, 503);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: u, error: uerr } = await admin.auth.getUser(token);
  if (uerr || !u?.user) return json({ error: "not_authenticated" }, 401);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const msgs = Array.isArray(body.messages) ? body.messages : [];
  const history = msgs
    .filter((m: any) => (m?.role === "user" || m?.role === "assistant") && typeof m?.content === "string" && m.content.trim())
    .slice(-10)
    .map((m: any) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.content.slice(0, 1000) }] }));
  if (!history.length || history[history.length - 1].role !== "user") return json({ error: "bad_request" }, 400);

  // Ayarlar + güncel fiyatlar (bilgi tabanı gerçek verilerle birlikte gider)
  const { data: rows } = await admin.from("app_settings").select("key, value");
  const s: Record<string, any> = Object.fromEntries((rows ?? []).map((r: any) => [r.key, r.value]));
  if (s.ai_chat_enabled === false) return json({ error: "ai_disabled" }, 503);

  const { data: ok } = await admin.rpc("fb_ai_consume", {
    p_user: u.user.id, p_kind: "chat", p_limit: Number(s.ai_daily_chat_limit ?? 30),
  });
  if (ok === false) return json({ error: "daily_limit" }, 429);

  const prices = s.package_prices ?? { light: 3, standard: 5, vip: 10 };
  const system = buildAssistantPrompt({
    light: prices.light, standard: prices.standard, vip: prices.vip,
    vipDeposit: Number(s.vip_deposit ?? 20), trialDays: Number(s.trial_days ?? 30),
    membershipDays: Number(s.membership_days ?? 30), paymentsEnabled: s.payments_enabled === true,
  }, SUPPORT_EMAIL) + (body.lang ? `\nKullanıcının uygulama dili: ${String(body.lang).slice(0, 5)}.` : "");

  const model = Deno.env.get("AI_CHAT_MODEL") ?? "gemini-3.5-flash-lite";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: history,
      generationConfig: { temperature: 0.3, maxOutputTokens: 700 },
    }),
  });
  const out = await res.json().catch(() => null);
  const reply = out?.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? "").join("").trim();
  if (!res.ok || !reply) {
    console.error("gemini_error", res.status, JSON.stringify(out?.error ?? out?.promptFeedback ?? {}).slice(0, 300));
    return json({ error: res.status === 429 ? "ai_busy" : "ai_failed" }, 502);
  }
  return json({ reply });
});
