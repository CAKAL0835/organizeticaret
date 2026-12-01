import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { currencyForCountry, formatMoney } from '@/lib/currency';
import { fetchUsdRate, formatUsd } from '@/lib/fx';

// Kullanıcının ülkesini IP'den (yedek: cihaz bölgesi) algılar, o ülkenin para birimini seçer ve fiyatları
// Frankfurter kuruyla o birimde gösterir. Ayarlar'dan elle de seçilebilir. Veritabanı fiyatları dolardır.
const PREF_KEY = 'pref_currency_v1'; // 'auto' | ISO para birimi kodu
const GEO_KEY = 'geo_country_v1';
const GEO_TTL_MS = 24 * 60 * 60 * 1000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([promise, new Promise<T>((_, reject) => setTimeout(() => reject(new Error('zaman aşımı')), ms))]);
}

async function detectCountry(): Promise<string | null> {
  try {
    const raw = await AsyncStorage.getItem(GEO_KEY);
    if (raw) {
      const { code, at } = JSON.parse(raw) as { code?: string; at?: number };
      if (code && at && Date.now() - at < GEO_TTL_MS) return code;
    }
  } catch {
    // önbellek okunamazsa ağdan alınır
  }

  const services: (() => Promise<unknown>)[] = [
    async () => ((await (await fetch('https://api.country.is')).json()) as { country?: string }).country,
    async () => {
      const j = (await (await fetch('https://ipwho.is/?fields=success,country_code')).json()) as { success?: boolean; country_code?: string };
      return j.success ? j.country_code : null;
    },
  ];
  for (const service of services) {
    try {
      const code = await withTimeout(service(), 5000);
      if (typeof code === 'string' && /^[A-Za-z]{2}$/.test(code)) {
        const upper = code.toUpperCase();
        AsyncStorage.setItem(GEO_KEY, JSON.stringify({ code: upper, at: Date.now() })).catch(() => {});
        return upper;
      }
    } catch {
      // sıradaki servise geç
    }
  }

  // Yedek: cihazın bölge ayarı (örn. "fr-FR" -> FR)
  try {
    const match = /-([A-Za-z]{2})\b/.exec(Intl.DateTimeFormat().resolvedOptions().locale);
    if (match) return match[1].toUpperCase();
  } catch {
    // Intl yoksa USD kalır
  }
  return null;
}

interface CurrencyState {
  currency: string;
  rate: number; // 1 USD kaç birim
  date: string;
  country: string | null;
  ready: boolean;
}

interface CurrencyContextValue extends CurrencyState {
  preference: string;
  setPreference: (value: string) => void;
  fmt: (usd: number) => string; // dolar tutarı kullanıcının para biriminde
  fmtBoth: (usd: number) => string; // kullanıcının birimi (+ dolar karşılığı)
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState('auto');
  const [prefLoaded, setPrefLoaded] = useState(false);
  const [state, setState] = useState<CurrencyState>({ currency: 'USD', rate: 1, date: '', country: null, ready: false });

  useEffect(() => {
    AsyncStorage.getItem(PREF_KEY)
      .then((v) => v && setPreferenceState(v))
      .catch(() => {})
      .finally(() => setPrefLoaded(true));
  }, []);

  useEffect(() => {
    if (!prefLoaded) return;
    let active = true;
    (async () => {
      // Elle seçilen para biriminde ülke algılama (IP sorgusu) yapılmaz
      const country = preference === 'auto' ? await detectCountry() : null;
      const code = preference === 'auto' ? currencyForCountry(country) : preference;
      if (code === 'USD') {
        if (active) setState({ currency: 'USD', rate: 1, date: '', country, ready: true });
        return;
      }
      try {
        const r = await fetchUsdRate(code);
        if (active) setState({ currency: code, rate: r.rate, date: r.date, country, ready: true });
      } catch {
        // Kur alınamazsa fiyatlar dolar olarak gösterilir
        if (active) setState({ currency: 'USD', rate: 1, date: '', country, ready: true });
      }
    })();
    return () => {
      active = false;
    };
  }, [preference, prefLoaded]);

  const setPreference = useCallback((value: string) => {
    setPreferenceState(value);
    AsyncStorage.setItem(PREF_KEY, value).catch(() => {});
  }, []);

  const value = useMemo<CurrencyContextValue>(() => {
    const fmt = (usd: number) => formatMoney(usd * state.rate, state.currency);
    return {
      ...state,
      preference,
      setPreference,
      fmt,
      fmtBoth: (usd: number) => (state.currency === 'USD' ? fmt(usd) : `${fmt(usd)} (${formatUsd(usd)})`),
    };
  }, [state, preference, setPreference]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency, CurrencyProvider içinde kullanılmalı');
  return ctx;
}
