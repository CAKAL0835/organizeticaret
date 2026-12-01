import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager, Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { LOCALES, Dict } from './locales';
import { LANGUAGES, DEFAULT_LANGUAGE, FALLBACK_LANGUAGE, languageInfo } from './languages';

export const STORAGE_KEY = 'selectedLanguage';

/** "{{name}}" yer tutucularını doldurur: fmt('Merhaba {{name}}', { name: 'Ali' }) */
export function fmt(template: string, vars: Record<string, string | number> = {}) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
}

function deviceLanguage(): string {
  try {
    const code = Localization.getLocales()[0]?.languageCode ?? '';
    if (LOCALES[code]) return code;
    return code ? FALLBACK_LANGUAGE : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function applyDirection(rtl: boolean, notify: boolean, message: string) {
  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    return;
  }
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
    // Yerel platformlarda yön değişikliği uygulama yeniden açılınca uygulanır
    if (notify) Alert.alert('FastBird', message);
  }
}

interface I18nValue {
  t: Dict;
  lang: string;
  locale: string;
  isRTL: boolean;
  setLanguage: (code: string) => Promise<void>;
  fmt: typeof fmt;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      const code = saved && LOCALES[saved] ? saved : deviceLanguage();
      setLang(code);
      applyDirection(!!languageInfo(code).rtl, false, '');
    });
  }, []);

  const setLanguage = useCallback(async (code: string) => {
    if (!LOCALES[code]) return;
    await AsyncStorage.setItem(STORAGE_KEY, code);
    setLang(code);
    applyDirection(!!languageInfo(code).rtl, true, LOCALES[code].language.restartForDirection);
  }, []);

  const value = useMemo<I18nValue | null>(() => {
    if (!lang) return null;
    const info = languageInfo(lang);
    return { t: LOCALES[lang], lang, locale: info.locale, isRTL: !!info.rtl, setLanguage, fmt };
  }, [lang, setLanguage]);

  // Dil yüklenene kadar (AsyncStorage okunuyor) hiçbir şey çizme
  if (!value) return null;
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Sağdan sola dillerde yönü ters olan ikonlar (ok, chevron) */
export function useDirIcons() {
  const { isRTL } = useI18n();
  return isRTL
    ? { Fwd: ArrowLeft, Back: ArrowRight, Chev: ChevronLeft }
    : { Fwd: ArrowRight, Back: ArrowLeft, Chev: ChevronRight };
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

/** Dinamik anahtarla erişim: tx(t.statuses, status) */
export function tx<T>(obj: object, key: string, fallback?: T): T {
  return ((obj as Record<string, T>)[key] ?? fallback) as T;
}

export { LANGUAGES };
export type { Dict };
