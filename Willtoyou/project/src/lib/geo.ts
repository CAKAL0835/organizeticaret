import { supabase } from './supabase';

export interface GeoInfo {
  country: string | null;
  language: string;
  currency: string;
  /** 1 USD kaç birim (örn. EUR: 0.89) */
  rates: Record<string, number>;
  rateDate: string | null;
}

/** Cihazın bölge kodu (tr-TR → TR); IP'den ülke bulunamazsa sunucuya yedek olarak verilir. */
function regionHint(): string {
  const l = (typeof navigator !== 'undefined' && (navigator.languages?.[0] ?? navigator.language)) || '';
  const m = /-([A-Za-z]{2})$/.exec(String(l));
  return m ? m[1].toUpperCase() : '';
}

/** Sunucudan IP'ye göre ülke, varsayılan dil, para birimi ve kurları ister. Hata olursa null (varsayılanlar korunur). */
export async function fetchGeo(): Promise<GeoInfo | null> {
  try {
    const { data, error } = await supabase.functions.invoke('geo', { body: { hint: regionHint() } });
    if (error || !data || typeof data !== 'object') return null;
    return data as GeoInfo;
  } catch {
    return null;
  }
}
