const TR_NAME_TO_REGION: Record<string, string> = {
  'Türkiye': 'TR',
  'ABD': 'US',
  'İngiltere': 'GB',
  'Almanya': 'DE',
  'Fransa': 'FR',
  'Rusya': 'RU',
  'Çin': 'CN',
  'Suudi Arabistan': 'SA'
};

const locales: Record<string, string> = { tr: 'tr', en: 'en', de: 'de', ru: 'ru', zh: 'zh', ar: 'ar', fr: 'fr' };

/** Türkçe ülke adını seçili dile çevirir (tarayıcının Intl verisiyle). */
export function countryLabel(trName: string, language: string): string {
  const region = TR_NAME_TO_REGION[trName];
  if (!region || language === 'tr') return trName;
  try {
    return new Intl.DisplayNames([locales[language] || 'en'], { type: 'region' }).of(region) || trName;
  } catch {
    return trName;
  }
}
