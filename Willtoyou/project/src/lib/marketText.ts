/** Ödeme altyapısı hazır olana kadar market kapalıdır (yalnızca "yakında" sayfası gösterilir). */
export const MARKET_OPEN = false;

/** Çok dilli metin: seçili dil, yoksa İngilizce, yoksa Türkçe, yoksa ilk bulunan. */
export function pickText(map: Record<string, string>, language: string): string {
  return map[language] || map.en || map.tr || Object.values(map).find(Boolean) || '';
}

export function formatPrice(cents: number, currency: string, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
}
