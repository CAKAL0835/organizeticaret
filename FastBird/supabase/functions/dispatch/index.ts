// FastBird — eşleştirme adımı + kuryeye push bildirimi
//
// İstemci (talep eden kişinin uygulaması) talep aktif olduğu sürece bu fonksiyonu çağırır.
// Fonksiyon `dispatch_next` ile sıradaki en yakın kuryeye 10 saniyelik teklif açar ve
// teklif yeni açıldıysa o kuryeye FastBird sesiyle push bildirimi gönderir.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.87.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

const COURIER_TYPE_NAMES: Record<string, string> = {
  walking: "Yaya Kurye",
  bicycle: "Bisikletli Kurye",
  motorcycle: "Motokurye",
  car: "Araçlı Kurye",
  van: "Kamyonetli Kurye",
  truck: "Kamyon Kurye",
  tir: "Tır Kurye",
  aircraft: "Helikopter & Uçak",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "not_authenticated" }, 401);

    const { request_id } = await req.json();
    if (!request_id) return json({ error: "request_id_required" }, 400);

    // Kullanıcının kendi yetkisiyle çağır (yetki kontrolü SQL fonksiyonunda)
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data, error } = await userClient.rpc("dispatch_next", { p_request_id: request_id });
    if (error) return json({ error: error.message }, 400);

    const offer = data?.offer;
    if (offer && !offer.push_sent) {
      const admin = createClient(supabaseUrl, serviceKey);

      // Aynı teklif için iki kez bildirim gitmesin
      const { data: claimed } = await admin
        .from("request_offers")
        .update({ push_sent: true })
        .eq("id", offer.id)
        .eq("push_sent", false)
        .select("id")
        .maybeSingle();

      if (claimed) {
        const [{ data: courier }, { data: request }] = await Promise.all([
          admin.from("courier_status").select("push_token").eq("courier_id", offer.courier_id).maybeSingle(),
          admin.from("courier_requests").select("courier_type, pickup_address, dropoff_address").eq("id", request_id).maybeSingle(),
        ]);

        if (courier?.push_token && request) {
          const typeName = COURIER_TYPE_NAMES[request.courier_type] ?? "Kurye";
          await fetch("https://exp.host/--/api/v2/push/send", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              to: courier.push_token,
              title: `🐦 Yeni ${typeName} talebi — ${Number(offer.distance_km).toFixed(1)} km`,
              body: `${request.pickup_address} → ${request.dropoff_address}\n10 saniye içinde kabul et!`,
              sound: "fastbird_offer.wav",
              channelId: "courier-offers",
              priority: "high",
              ttl: 10,
              data: { type: "courier_offer", offerId: offer.id, requestId: request_id },
            }),
          }).catch((e) => console.error("push failed", e));
        }
      }
    }

    return json(data);
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, 500);
  }
});
