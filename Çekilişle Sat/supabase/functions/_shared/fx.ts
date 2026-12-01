// Döviz kuru: Frankfurter (açık kaynak, merkez bankası kaynaklı kurlar). https://github.com/lineofflight/frankfurter
// Kendi sunucunuzda barındırırsanız FX_API_URL ile adresini verin; yoksa herkese açık örnek kullanılır.
export interface FxRate {
  rate: number; // 1 USD kaç TL
  date: string; // kurun tarihi (yayımlandığı iş günü)
  source: string;
}

const DEFAULT_BASE = 'https://api.frankfurter.dev';

interface V1 {
  date?: string;
  rates?: { TRY?: number };
}
type V2 = { date?: string; rate?: number }[];

export async function fetchUsdTry(baseUrl: string = DEFAULT_BASE): Promise<FxRate> {
  const attempts: { url: string; pick: (json: unknown) => { rate?: number; date?: string } }[] = [
    {
      url: `${baseUrl}/v1/latest?base=USD&symbols=TRY`,
      pick: (j) => ({ rate: (j as V1).rates?.TRY, date: (j as V1).date }),
    },
    {
      url: `${baseUrl}/v2/rates?base=USD&quotes=TRY`,
      pick: (j) => ({ rate: (j as V2)[0]?.rate, date: (j as V2)[0]?.date }),
    },
  ];

  let lastError = 'bilinmeyen hata';
  for (const attempt of attempts) {
    try {
      const res = await fetch(attempt.url, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) {
        lastError = `HTTP ${res.status} (${attempt.url})`;
        continue;
      }
      const { rate, date } = attempt.pick(await res.json());
      // Akıl sağlığı sınırı: bozuk yanıtla yanlış tutar çekilmesin
      if (typeof rate === 'number' && Number.isFinite(rate) && rate >= 1 && rate <= 1000) {
        return { rate, date: date ?? '', source: attempt.url };
      }
      lastError = `geçersiz kur: ${String(rate)}`;
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    }
  }
  throw new Error(`Döviz kuru alınamadı: ${lastError}`);
}
