// Ülke → varsayılan uygulama dili ve gösterim para birimi.
// Gösterim para birimi yalnızca fiyatın nasıl görüneceğidir; kart HER ZAMAN TL ile çekilir (PayTR).
// Desteklenen diller: tr, en, de, fr, ru, zh, ar. Para birimi, kur sağlayıcıda (Frankfurter) yoksa USD'ye düşülür.

type Entry = [language: string, currency: string];

const E = (language: string, currency: string): Entry => [language, currency];

const COUNTRIES: Record<string, Entry> = {
  // Türkiye: dolar gösterilir (istenen davranış)
  TR: E('tr', 'USD'),
  // Almanca
  DE: E('de', 'EUR'), AT: E('de', 'EUR'), LI: E('de', 'CHF'), CH: E('de', 'CHF'),
  // Fransızca
  FR: E('fr', 'EUR'), BE: E('fr', 'EUR'), LU: E('fr', 'EUR'), MC: E('fr', 'EUR'),
  // Rusça
  RU: E('ru', 'USD'), BY: E('ru', 'USD'), KZ: E('ru', 'USD'), KG: E('ru', 'USD'),
  // Çince
  CN: E('zh', 'CNY'), HK: E('zh', 'HKD'), TW: E('zh', 'USD'), MO: E('zh', 'USD'),
  // Arapça (yerel para birimleri kur sağlayıcıda yok: dolar)
  SA: E('ar', 'USD'), AE: E('ar', 'USD'), EG: E('ar', 'USD'), IQ: E('ar', 'USD'), JO: E('ar', 'USD'), KW: E('ar', 'USD'),
  QA: E('ar', 'USD'), BH: E('ar', 'USD'), OM: E('ar', 'USD'), LB: E('ar', 'USD'), MA: E('ar', 'USD'), DZ: E('ar', 'USD'),
  TN: E('ar', 'USD'), LY: E('ar', 'USD'), SY: E('ar', 'USD'), YE: E('ar', 'USD'), SD: E('ar', 'USD'),
  // İngilizce
  US: E('en', 'USD'), GB: E('en', 'GBP'), IE: E('en', 'EUR'), AU: E('en', 'AUD'), NZ: E('en', 'NZD'), CA: E('en', 'CAD'),
  IN: E('en', 'INR'), ZA: E('en', 'ZAR'), SG: E('en', 'SGD'), MY: E('en', 'MYR'), PH: E('en', 'PHP'),
  // Avro bölgesi (dili desteklenmiyorsa İngilizce)
  ES: E('en', 'EUR'), IT: E('en', 'EUR'), PT: E('en', 'EUR'), NL: E('en', 'EUR'), GR: E('en', 'EUR'), FI: E('en', 'EUR'),
  SK: E('en', 'EUR'), SI: E('en', 'EUR'), EE: E('en', 'EUR'), LV: E('en', 'EUR'), LT: E('en', 'EUR'), MT: E('en', 'EUR'),
  CY: E('en', 'EUR'), HR: E('en', 'EUR'),
  // Diğer
  SE: E('en', 'SEK'), NO: E('en', 'NOK'), DK: E('en', 'DKK'), PL: E('en', 'PLN'), CZ: E('en', 'CZK'), HU: E('en', 'HUF'),
  RO: E('en', 'RON'), IS: E('en', 'ISK'), BR: E('en', 'BRL'), MX: E('en', 'MXN'), JP: E('en', 'JPY'), KR: E('en', 'KRW'),
  ID: E('en', 'IDR'), TH: E('en', 'THB'), IL: E('en', 'ILS')
};

export interface GeoDefaults {
  country: string | null;
  language: string;
  currency: string;
}

/** Ülke koduna göre varsayılanlar. Bilinmeyen ülke: İngilizce + USD. Kuru olmayan para birimi USD'ye düşer. */
export function geoDefaults(country: string | null, supportedCurrencies: string[]): GeoDefaults {
  const code = (country ?? '').toUpperCase();
  const [language, currency] = COUNTRIES[code] ?? ['en', 'USD'];
  return { country: /^[A-Z]{2}$/.test(code) ? code : null, language, currency: currency === 'USD' || supportedCurrencies.includes(currency) ? currency : 'USD' };
}

/** İstemci IP'sinden ülke kodu. Önce barındırıcının başlığı, sonra iki herkese açık servis. IP saklanmaz. */
export async function countryFromRequest(req: Request): Promise<string | null> {
  const header = (req.headers.get('cf-ipcountry') ?? '').toUpperCase();
  if (/^[A-Z]{2}$/.test(header) && header !== 'XX' && header !== 'T1') return header;

  const ip = (req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
  if (!ip || !/^[0-9a-fA-F:.]+$/.test(ip)) return null;
  const tryFetch = async (url: string, pick: (j: Record<string, unknown>) => unknown) => {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(2500) });
      if (!r.ok) return null;
      const v = String(pick((await r.json()) as Record<string, unknown>) ?? '').toUpperCase();
      return /^[A-Z]{2}$/.test(v) ? v : null;
    } catch {
      return null;
    }
  };
  return (
    (await tryFetch(`https://api.country.is/${ip}`, (j) => j.country)) ??
    (await tryFetch(`https://ipwho.is/${ip}?fields=success,country_code`, (j) => (j.success === false ? null : j.country_code)))
  );
}
