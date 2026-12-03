import * as Localization from 'expo-localization';

/**
 * Fiyatlar USD olarak gösterilir; tahsilat kullanıcının ülkesinin para biriminde yapılır.
 *
 * PayTR yalnızca TL, EUR, USD, GBP (ve RUB) ile tahsilat yapabilir. Frankfurter (ECB) kurlarında
 * RUB yok. Bu yüzden: TR → TRY, euro bölgesi → EUR, Birleşik Krallık → GBP, diğer tüm ülkeler → USD.
 * (Aynı eşleme supabase/functions/paytr-init/index.ts içinde de vardır — ikisini birlikte güncelleyin.)
 */
export type ChargeCurrency = 'USD' | 'TRY' | 'EUR' | 'GBP';

const EURO = new Set([
  'AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK',
]);

export function currencyForCountry(country?: string | null): ChargeCurrency {
  const c = (country ?? 'TR').toUpperCase();
  if (c === 'TR') return 'TRY';
  if (c === 'GB') return 'GBP';
  if (EURO.has(c)) return 'EUR';
  return 'USD';
}

/** Cihazın bölge kodu (ör. 'NL'); bilinmiyorsa 'TR'. */
export function deviceCountry(): string {
  try {
    return (Localization.getLocales()[0]?.regionCode ?? 'TR').toUpperCase();
  } catch {
    return 'TR';
  }
}

export function formatMoney(amount: number, currency: string, locale?: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

/** Gösterim amaçlı tahmini kur (kesin kur ödeme anında sunucuda belirlenir). */
export async function fetchRate(to: ChargeCurrency): Promise<number | null> {
  if (to === 'USD') return 1;
  try {
    const res = await fetch(`https://api.frankfurter.dev/v1/latest?base=USD&symbols=${to}`);
    const j = await res.json();
    const r = Number(j?.rates?.[to]);
    return r > 0 ? r : null;
  } catch {
    return null;
  }
}
