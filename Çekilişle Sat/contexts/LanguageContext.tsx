import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Lang, detectLang, installTranslation, isLang, setCurrentLang, translate } from '@/lib/i18n';

// Uygulama dili: ilk açılışta cihaz dilinden seçilir (desteklenmiyorsa İngilizce), kullanıcı istediği zaman değiştirebilir.
// Metinler kodda Türkçe yazılıdır; seçilen dile göre lib/i18n.ts çalışma anında çevirir.
const PREF_KEY = 'pref_lang_v1';

installTranslation();

interface LanguageContextType {
  currentLanguage: Lang;
  setLanguage: (lang: Lang) => void;
  t: (key: string) => string;
}

// Bildirim penceresi metinleri
const KEYED: Record<string, string> = {
  'warning.title': 'Önemli Bilgilendirme',
  'warning.message':
    'Alacağınız tüm biletler, satacağınız tüm ürünler, Çekilişle Sat uygulaması sahibi, Organize Ticaret AŞ. aracılığı ile her iki tarafın da zarar görmeyeceği şekilde çekilişe çıkmaktadır. Çekilişi yapılmayan ürün için alınan bilet ücretleri eksiksiz iade edilir, Çekilişi yapılan ürünler sağlıklı teslim edildikten 3 gün sonra ürün sahibine ödemesi yapılır. Önemli not: çekilişe konan ürünün ücreti resmi sahibinin ya da noter vekaleti ile vekilin hesabına gönderilir.',
  'warning.dontShowAgain': 'Bir Daha Gösterme',
  'warning.close': 'Kapat',
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>(() => {
    const initial = detectLang();
    setCurrentLang(initial);
    return initial;
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(PREF_KEY)
      .then((saved) => {
        if (isLang(saved)) {
          setCurrentLang(saved);
          setLang(saved);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const setLanguage = useCallback((next: Lang) => {
    setCurrentLang(next);
    setLang(next);
    AsyncStorage.setItem(PREF_KEY, next).catch(() => {});
  }, []);

  const value = useMemo<LanguageContextType>(
    () => ({ currentLanguage: lang, setLanguage, t: (key) => translate(KEYED[key] ?? key) }),
    [lang, setLanguage]
  );

  // Kayıtlı dil okunana kadar bekler (yanlış dilde bir an görünmesin).
  if (!ready) return null;
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
