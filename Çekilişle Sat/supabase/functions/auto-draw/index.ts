// Otomatik çekiliş: zamanı gelmiş (draw_at <= şimdi) ve tüm biletleri satılmış ilanların çekilişini yapar.
// Zamanlayıcı (pg_cron, bkz. 012_schedule_jobs.sql) bu fonksiyonu dakikada bir çağırır. Girdi almaz; yalnızca zamanı gelmiş çekilişleri işler,
// bu yüzden herkese açıktır ve tekrar çağrılması zararsızdır (çekiliş yalnızca bir kez kaydedilir).
//
// Adillik: kazanan, ilan onaylanırken mühürlenen gizli tohum ile, çekiliş zamanından SONRAKİ ilk drand turunun halka açık
// rastgeleliğinden hesaplanır. Hesap veritabanında (record_draw) yapılır; bu fonksiyon yalnızca drand verisini getirir.
import { createClient } from 'npm:@supabase/supabase-js@2';

const DRAND = 'https://api.drand.sh';
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

async function getJson(url: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

Deno.serve(async () => {
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const { data: due, error } = await admin
    .from('listings')
    .select('id, draw_at')
    .in('status', ['active', 'sold_out'])
    .not('draw_at', 'is', null)
    .lte('draw_at', new Date().toISOString())
    .order('draw_at', { ascending: true })
    .limit(10);
  if (error) return json({ error: error.message }, 500);
  if (!due || due.length === 0) return json({ processed: 0 });

  const info = await getJson(`${DRAND}/info`);
  const genesis = Number(info?.genesis_time);
  const period = Number(info?.period);
  const chain = String(info?.hash ?? '');
  if (!genesis || !period || !chain) return json({ error: 'drand bilgisi alınamadı' }, 502);

  const results: { listing: string; ok: boolean; detail?: string }[] = [];
  for (const l of due) {
    const t = Date.parse(l.draw_at as string) / 1000;
    const round = Math.ceil((t - genesis) / period) + 1; // çekiliş zamanından sonraki ilk tur
    const beacon = await getJson(`${DRAND}/public/${round}`);
    const randomness = String(beacon?.randomness ?? '');
    if (!beacon || Number(beacon.round) !== round || !/^[0-9a-f]{64}$/.test(randomness)) {
      results.push({ listing: l.id as string, ok: false, detail: `drand turu ${round} henüz hazır değil` }); // sonraki dakikada tekrar denenir
      continue;
    }
    const { error: drawError } = await admin.rpc('record_draw', {
      p_listing_id: l.id,
      p_round: round,
      p_randomness: randomness,
      p_chain: chain,
    });
    results.push({ listing: l.id as string, ok: !drawError, detail: drawError?.message });
  }
  return json({ processed: results.length, results });
});
