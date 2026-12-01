import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Content = Record<string, any>;

// Önbellek 60 sn geçerli; ekran açılırken ve uygulama arka plandan dönünce yenilenir (yönetici panelindeki değişiklik
// uygulama tamamen kapatılmadan da görünür). Eski içerik anında gösterilir, yenisi gelince güncellenir.
const MAX_AGE_MS = 60_000;
let cache: Content | null = null;
let fetchedAt = 0;
let inflight: Promise<Content> | null = null;

function load(force = false): Promise<Content> {
  if (cache && !force && Date.now() - fetchedAt < MAX_AGE_MS) return Promise.resolve(cache);
  if (!inflight) {
    inflight = Promise.resolve(supabase.from('app_config').select('key, value'))
      .then(({ data }) => {
        if (data) {
          cache = Object.fromEntries(data.map((r: { key: string; value: unknown }) => [r.key, r.value]));
          fetchedAt = Date.now();
        }
        return cache ?? {};
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/** Fiyat, limit ve özellik ayarları (yönetici panelinden yönetilir). Yüklenene kadar içerik boştur; ekranlar varsayılanlara düşer. */
export function useAppConfig() {
  const [content, setContent] = useState<Content>(cache ?? {});
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    let alive = true;
    const refresh = (force: boolean) =>
      load(force).then((c) => {
        if (alive) {
          setContent(c);
          setLoading(false);
        }
      });
    refresh(false);
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh(false);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return { content, loading };
}
