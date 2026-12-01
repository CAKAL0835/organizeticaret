import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { SETTING_DEFAULTS, Settings, fetchSettings } from '@/lib/settings';

// Kullanıcı uygulaması: yönetim panelinden değiştirilen ayarları açılışta ve ana sayfa odaklandıkça yeniler.
interface SettingsContextValue {
  settings: Settings;
  maintenance: boolean;
  maxTicketsPerOrder: number;
  /** Her başarılı yenilemede artar; ayara bağlı diğer veriler (ör. slider) bununla yenilenir. */
  version: number;
  refresh: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>({ ...SETTING_DEFAULTS });
  const [version, setVersion] = useState(0);

  const refresh = useCallback(async () => {
    try {
      setSettings(await fetchSettings());
      setVersion((v) => v + 1);
    } catch (e) {
      // Ayar tablosu okunamazsa (ör. migration henüz çalışmadıysa) yerleşik varsayılanlarla devam edilir.
      console.warn('Uygulama ayarları okunamadı, varsayılanlar kullanılıyor:', e);
    }
  }, []);

  useEffect(() => {
    refresh();
    // Uygulama arka plandan öne gelince (ör. yönetim uygulamasından dönünce) ayarlar yeniden okunur.
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    // Uygulama açık kalırsa da yönetim panelindeki değişiklikler birkaç dakika içinde görünsün.
    const timer = setInterval(refresh, 3 * 60 * 1000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, [refresh]);

  const value = useMemo<SettingsContextValue>(() => {
    const max = parseInt(settings.max_tickets_per_order, 10);
    return {
      settings,
      maintenance: settings.maintenance_mode === '1',
      maxTicketsPerOrder: Number.isFinite(max) && max >= 1 ? Math.min(max, 10000000) : 10000000,
      version,
      refresh,
    };
  }, [settings, version, refresh]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useAppSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useAppSettings, SettingsProvider içinde kullanılmalı');
  return ctx;
}
