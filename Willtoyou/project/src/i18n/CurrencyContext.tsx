import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchGeo } from '../lib/geo';
import { availableLanguages, isLanguageAuto, localeFor, useLanguage } from './LanguageContext';

// Gösterim para birimi. Fiyatlar USD olarak tanımlıdır; burada yalnızca kullanıcının yerel para biriminde NASIL GÖRÜNECEĞİ seçilir.
// Kart her zaman TL ile çekilir (PayTR). Varsayılanı IP'den bulunan ülke belirler, kullanıcı değiştirebilir.
const CUR_KEY = 'willtoyou-currency';
const AUTO_KEY = 'willtoyou-currency-auto';
const FX_KEY = 'willtoyou-fx';

interface FxCache {
  rates: Record<string, number>;
  date: string | null;
}

const read = (k: string): string | null => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* depolama kapalıysa her açılışta yeniden algılanır */
  }
};
const readFx = (): FxCache => {
  try {
    const v = JSON.parse(read(FX_KEY) ?? 'null') as FxCache | null;
    return v && typeof v.rates === 'object' ? v : { rates: {}, date: null };
  } catch {
    return { rates: {}, date: null };
  }
};

interface CurrencyContextType {
  /** Seçili gösterim para birimi (kuru yoksa gösterimde USD'ye düşülür) */
  currency: string;
  setCurrency: (c: string) => void;
  /** Seçilebilir para birimleri (USD ve kuru bilinenler) */
  currencies: string[];
  /** USD cinsinden bir tutarı seçili para biriminde biçimler */
  formatUsd: (usd: number) => string;
  /** Gösterim para birimi USD dışındaysa true (ödemenin TL olduğu notu gösterilir) */
  converted: boolean;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const { language, setLanguage } = useLanguage();
  const [currency, setCurrencyState] = useState(() => read(CUR_KEY) || 'USD');
  const [fx, setFx] = useState<FxCache>(readFx);

  // Açılışta ülkeyi IP'den bul; kullanıcı kendisi seçmediyse dil ve para birimini ona göre ayarla
  useEffect(() => {
    let alive = true;
    void fetchGeo().then((g) => {
      if (!alive || !g) return;
      if (g.rates && Object.keys(g.rates).length > 0) {
        const next = { rates: g.rates, date: g.rateDate };
        setFx(next);
        write(FX_KEY, JSON.stringify(next));
      }
      const currencyAuto = read(CUR_KEY) === null || read(AUTO_KEY) === '1';
      if (currencyAuto && g.currency) {
        setCurrencyState(g.currency);
        write(CUR_KEY, g.currency);
        write(AUTO_KEY, '1');
      }
      if (isLanguageAuto() && availableLanguages.some((l) => l.code === g.language)) setLanguage(g.language, true);
    });
    return () => {
      alive = false;
    };
    // yalnızca açılışta
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCurrency = useCallback((c: string) => {
    setCurrencyState(c);
    write(CUR_KEY, c);
    write(AUTO_KEY, null); // artık kullanıcının seçimi
  }, []);

  const currencies = useMemo(() => ['USD', ...Object.keys(fx.rates).filter((c) => c !== 'USD').sort()], [fx.rates]);
  const rate = currency === 'USD' ? 1 : fx.rates[currency];
  const shown = rate ? currency : 'USD';

  const formatUsd = useCallback(
    (usd: number) => new Intl.NumberFormat(localeFor(language), { style: 'currency', currency: shown }).format(usd * (rate || 1)),
    [language, shown, rate]
  );

  const value = useMemo(() => ({ currency: shown, setCurrency, currencies, formatUsd, converted: shown !== 'USD' }), [shown, setCurrency, currencies, formatUsd]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within a CurrencyProvider');
  return ctx;
}

/** "EUR — Euro" gibi, kullanıcının dilinde para birimi adı */
export function currencyLabel(code: string, language: string): string {
  try {
    const name = new Intl.DisplayNames([localeFor(language)], { type: 'currency' }).of(code);
    return name && name !== code ? `${code} — ${name}` : code;
  } catch {
    return code;
  }
}
