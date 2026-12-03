// FastBird — PayTR Bildirim URL'si (ödeme sonucu)
//
// PayTR sunucusu ödeme sonucunu buraya POST eder (form-urlencoded).
// Hash doğrulanır, sonuç `fb_apply_payment` ile işlenir ve düz metin "OK" döndürülür.
// PayTR "OK" görmezse bildirimi tekrar tekrar gönderir; fb_apply_payment idempotenttir.
//
// Bu fonksiyon PayTR tarafından çağrılır (JWT yok) → deploy ederken:
//   npx supabase functions deploy paytr-callback --no-verify-jwt --project-ref <ref>
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.87.1";
import { createHmac, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });

  const merchantKey = Deno.env.get("PAYTR_MERCHANT_KEY");
  const merchantSalt = Deno.env.get("PAYTR_MERCHANT_SALT");
  if (!merchantKey || !merchantSalt) return new Response("not configured", { status: 503 });

  const f = await req.formData();
  const oid = String(f.get("merchant_oid") ?? "");
  const status = String(f.get("status") ?? "");
  const total = String(f.get("total_amount") ?? "");
  const hash = String(f.get("hash") ?? "");

  const expected = createHmac("sha256", merchantKey).update(oid + merchantSalt + status + total).digest("base64");
  const a = Buffer.from(hash);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return new Response("bad hash", { status: 400 });

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  // Tutar kontrolü: PayTR'nin bildirdiği tutar kayıtla uyuşmalı
  const { data: pay } = await admin.from("payments").select("amount").eq("merchant_oid", oid).maybeSingle();
  if (!pay) return new Response("OK"); // bilinmeyen sipariş: PayTR tekrar denemesin
  if (status === "success" && Math.round(Number(pay.amount) * 100) !== Number(total)) {
    await admin.rpc("fb_apply_payment", { p_oid: oid, p_success: false, p_reason: "amount_mismatch" });
    return new Response("OK");
  }

  const { error } = await admin.rpc("fb_apply_payment", {
    p_oid: oid,
    p_success: status === "success",
    p_reason: status === "success" ? null : String(f.get("failed_reason_msg") ?? "failed"),
  });
  if (error) return new Response("error", { status: 500 }); // PayTR tekrar dener
  return new Response("OK");
});
