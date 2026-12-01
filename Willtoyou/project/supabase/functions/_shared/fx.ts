// Döviz kurları (1 USD = ? birim): Frankfurter herkese açık API'si (https://api.frankfurter.dev, günlük güncellenir).
// Kurlar app_config tablosunda önbelleğe alınır; API ulaşılamazsa son bilinen kurlar 3 güne kadar kullanılır.
// TRY (tahsilat para birimi) zorunludur: TRY yoksa ya da şüpheli sıçrama varsa yeni veri kabul edilmez.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';

const KEY = 'fx_usd_rates';
const FRESH_MS = 6 * 3600_000; // 6 saatten yeni kur yeniden sorulmaz
const STALE_MS = 3 * 86_400_000; // API yokken en çok 3 günlük kur kullanılır
const MAX_JUMP = 0.15; // TRY kuru öncekinden %15'ten fazla sapıyorsa güvenilmez sayılır (hatalı veri koruması)

export interface UsdRates {
  /** 1 USD kaç birim: { TRY: 49.99, EUR: 0.89, ... } */
  rates: Record<string, number>;
  date: string;
}

interface Cached extends UsdRates {
  fetched_at: string;
}

async function fetchRates(): Promise<UsdRates | null> {
  try {
    const res = await fetch('https://api.frankfurter.dev/v1/latest?base=USD', { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const j = (await res.json()) as { date?: string; rates?: Record<string, number> };
    const rates: Record<string, number> = {};
    for (const [k, v] of Object.entries(j.rates ?? {})) if (Number.isFinite(Number(v)) && Number(v) > 0) rates[k] = Number(v);
    return rates.TRY ? { rates, date: String(j.date ?? '') } : null;
  } catch {
    return null;
  }
}

/** USD bazlı tüm kurlar. Alınamazsa null (ödeme başlatılmaz; yanlış tutarla tahsilat yapılmaz). */
export async function usdRates(sb: SupabaseClient): Promise<UsdRates | null> {
  const { data } = await sb.from('app_config').select('value').eq('key', KEY).maybeSingle();
  const cached = (data?.value ?? null) as Cached | null;
  const age = cached ? Date.now() - new Date(cached.fetched_at).getTime() : Infinity;
  if (cached && age < FRESH_MS) return { rates: cached.rates, date: cached.date };

  const fresh = await fetchRates();
  if (fresh && (!cached || age > STALE_MS || Math.abs(fresh.rates.TRY / cached.rates.TRY - 1) <= MAX_JUMP)) {
    await sb.from('app_config').upsert({ key: KEY, value: { ...fresh, fetched_at: new Date().toISOString() } as Cached });
    return fresh;
  }
  // API ulaşılamıyor ya da sapma şüpheli: yeterince yeni son kurlar varsa onları kullan
  if (cached && age < STALE_MS) return { rates: cached.rates, date: cached.date };
  return null;
}

/** 1 USD kaç TL. */
export async function usdTryRate(sb: SupabaseClient): Promise<{ rate: number; date: string } | null> {
  const r = await usdRates(sb);
  return r ? { rate: r.rates.TRY, date: r.date } : null;
}
