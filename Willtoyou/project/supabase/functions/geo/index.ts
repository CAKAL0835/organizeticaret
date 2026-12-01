// İlk açılış ayarları: ziyaretçinin IP'sinden ülkeyi bulur, o ülkeye göre varsayılan dil ve gösterim para birimini,
// ayrıca fiyat çevirmek için güncel kurları döner. Oturum gerekmez (giriş ekranında da çalışır). IP kaydedilmez.
//   POST {hint?: 'TR'}  →  { country, language, currency, rates: {EUR: 0.89, ...}, rateDate }
// "hint": IP'den ülke bulunamazsa cihazın bölge koduyla yedek olarak kullanılır.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';
import { usdRates } from '../_shared/fx.ts';
import { countryFromRequest, geoDefaults } from '../_shared/geo.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST' && req.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);

  const hint = await req.json().then((b: { hint?: unknown }) => String(b?.hint ?? '').toUpperCase()).catch(() => '');
  const country = (await countryFromRequest(req)) ?? (/^[A-Z]{2}$/.test(hint) ? hint : null);

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const fx = await usdRates(sb).catch(() => null);
  const rates = fx?.rates ?? {};
  const d = geoDefaults(country, Object.keys(rates));
  return json({ country: d.country, language: d.language, currency: d.currency, rates, rateDate: fx?.date ?? null });
});
