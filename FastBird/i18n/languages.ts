/**
 * Desteklenen diller.
 * Yeni dil eklemek için:
 *   1. i18n/locales/<kod>.ts dosyasını tr.ts'i kopyalayarak oluşturun (eksik anahtar derleme hatası verir)
 *   2. Aşağıdaki listeye ekleyin
 *   3. i18n/locales/index.ts içine import edin
 */
export interface LanguageInfo {
  code: string;
  name: string;      // kendi dilinde adı
  flag: string;
  locale: string;    // tarih/sayı biçimi için
  rtl?: boolean;     // sağdan sola
}

export const LANGUAGES: LanguageInfo[] = [
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷', locale: 'tr-TR' },
  { code: 'en', name: 'English', flag: '🇬🇧', locale: 'en-GB' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦', locale: 'ar', rtl: true },
  { code: 'ru', name: 'Русский', flag: '🇷🇺', locale: 'ru-RU' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', locale: 'de-DE' },
  { code: 'fr', name: 'Français', flag: '🇫🇷', locale: 'fr-FR' },
  { code: 'zh', name: '中文', flag: '🇨🇳', locale: 'zh-CN' },
];

export const DEFAULT_LANGUAGE = 'tr';
export const FALLBACK_LANGUAGE = 'en'; // cihaz dili desteklenmiyorsa

export const languageInfo = (code: string) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
