import { useEffect, useState } from 'react';

// Fiyatlar veritabanında dolar (USD) tutulur. Ekranda kullanıcının para biriminde gösterilir (bkz. contexts/CurrencyContext.tsx);
// ödeme anında sunucu aynı kaynaktan (Frankfurter) güncel kuru alır ve kartdan TL çeker (PayTR yalnızca TL tahsil eder).
// Buradaki kurlar yalnızca ekranda "yaklaşık" tutar göstermek içindir; gerçek tutarı sunucu belirler.
const BASE = 'https://api.frankfurter.dev';
const CACHE_MS = 10 * 60 * 1000;

export interface Rate {
  rate: number; // 1 USD kaç birim
  date: string; // kurun tarihi
}

const cache = new Map<string, { value: Rate; at: number }>();

// 1 USD'nin verilen para birimindeki karşılığı. Hata olursa fırlatır (çağıran USD'ye düşebilir).
export async function fetchUsdRate(currency: string): Promise<Rate> {
  const code = currency.toUpperCase();
  if (code === 'USD') return { rate: 1, date: '' };

  const hit = cache.get(code);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;

  const attempts: { url: string; pick: (j: unknown) => { rate?: number; date?: string } }[] = [
    {
      url: `${BASE}/v2/rates?base=USD&quotes=${code}`,
      pick: (j) => ({ rate: (j as { rate?: number }[])[0]?.rate, date: (j as { date?: string }[])[0]?.date }),
    },
    {
      url: `${BASE}/v1/latest?base=USD&symbols=${code}`,
      pick: (j) => ({ rate: (j as { rates?: Record<string, number> }).rates?.[code], date: (j as { date?: string }).date }),
    },
  ];

  let lastError = 'bilinmeyen hata';
  for (const attempt of attempts) {
    try {
      const res = await fetch(attempt.url);
      if (!res.ok) {
        lastError = `HTTP ${res.status}`;
        continue;
      }
      const { rate, date } = attempt.pick(await res.json());
      if (typeof rate === 'number' && Number.isFinite(rate) && rate > 0) {
        const value = { rate, date: date ?? '' };
        cache.set(code, { value, at: Date.now() });
        return value;
      }
      lastError = `geçersiz kur: ${String(rate)}`;
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    }
  }
  throw new Error(`Döviz kuru alınamadı (${code}): ${lastError}`);
}

// PayTR TL tahsil ettiği için ödeme ekranında TL karşılığı da gösterilir.
export const fetchUsdTry = () => fetchUsdRate('TRY');

// Ekranlarda yaklaşık TL göstermek için: kur gelene kadar rate null döner.
export function useUsdTry() {
  const [fx, setFx] = useState<Rate | null>(cache.get('TRY')?.value ?? null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchUsdTry()
      .then((v) => active && setFx(v))
      .catch((e) => active && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      active = false;
    };
  }, []);

  return { rate: fx?.rate ?? null, date: fx?.date ?? null, error };
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatTry(amount: number): string {
  return `₺${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Sunucudaki hesapla aynı: dolar x kur, kuruşa yuvarlanmış.
export function usdToTry(usd: number, rate: number): number {
  return Math.round(usd * rate * 100) / 100;
}
