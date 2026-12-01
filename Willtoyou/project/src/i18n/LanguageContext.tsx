import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, Translation } from './translations';
import { panelStrings, PanelStrings } from './panels';

interface LanguageContextType {
  language: string;
  /** auto=true: uygulama kendisi seçti (ülke/cihaz algısı); kullanıcı sonradan seçerse otomatik güncelleme durur */
  setLanguage: (lang: string, auto?: boolean) => void;
  t: Translation & PanelStrings;
  availableLanguages: { code: string; name: string; flag: string }[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const availableLanguages = [
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
];

const AUTO_KEY = 'willtoyou-language-auto';

/** Dil hâlâ uygulamanın seçtiği (kullanıcı değiştirmedi) mi? Yalnızca bu durumda ülke algısı dili günceller. */
export function isLanguageAuto(): boolean {
  try {
    return localStorage.getItem(AUTO_KEY) === '1';
  } catch {
    return false;
  }
}

/** İlk açılışta telefonun diline bakar (desteklenen 7 dilden biriyse onu, değilse İngilizce'yi seçer). */
export function deviceLanguage(): string {
  const prefs = (typeof navigator !== 'undefined' && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
  for (const l of prefs) {
    const code = String(l).toLowerCase().split('-')[0];
    if (availableLanguages.some((a) => a.code === code)) return code;
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('willtoyou-language');
    if (saved) return saved;
    // Hata iletileri ve e-postalar da aynı dili kullansın diye ilk seçim kaydedilir
    const detected = deviceLanguage();
    try {
      localStorage.setItem('willtoyou-language', detected);
      localStorage.setItem(AUTO_KEY, '1');
    } catch {
      /* depolama kapalıysa her açılışta yeniden algılanır */
    }
    return detected;
  });

  const setLanguage = (lang: string, auto = false) => {
    setLanguageState(lang);
    localStorage.setItem('willtoyou-language', lang);
    if (auto) localStorage.setItem(AUTO_KEY, '1');
    else localStorage.removeItem(AUTO_KEY);

    // Set document direction for RTL languages
    if (lang === 'ar') {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = lang;
    }
  };

  useEffect(() => {
    // Set initial direction
    if (language === 'ar') {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  const t = { ...(translations[language] || translations.tr), ...(panelStrings[language] || panelStrings.tr) };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, availableLanguages }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

const locales: Record<string, string> = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', ru: 'ru-RU', zh: 'zh-CN', ar: 'ar-SA', fr: 'fr-FR' };
export const localeFor = (lang: string) => locales[lang] || 'en-US';

/** "{0}" gibi yer tutucuları verilen değerlerle doldurur. */
export const fmt = (template: string, args: unknown[]) =>
  template.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)] ?? ''));
