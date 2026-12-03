import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from '../utils/supabase';
import { deviceCountry } from '../constants/fx';

/**
 * Ödeme, VIP ve yatırım servisleri — hepsi Supabase'e bağlıdır.
 *
 * Kart bilgileri uygulamada ASLA toplanmaz: ödeme PayTR'nin güvenli sayfasında yapılır
 * (Edge Function `paytr-init` ödeme bağlantısını üretir, `paytr-callback` sonucu işler).
 */

export type PaymentKind = 'courier_membership' | 'vip_deposit';

export interface Round {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  status: 'open' | 'completed';
  badge: string | null;
  image_url: string | null;
  target_valuation: string | null;
  min_investment: string | null;
  funded_percent: number | null;
  closes_in_days: number | null;
  investor_count: number | null;
  highlight: string | null;
  perks: string[];
}

export async function paymentsEnabled(): Promise<boolean> {
  const { data } = await supabase.from('app_settings').select('value').eq('key', 'payments_enabled').maybeSingle();
  return data?.value === true;
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const { data } = await supabase.from('app_settings').select('value').eq('key', key).maybeSingle();
  return (data?.value as T) ?? fallback;
}

export type PayResult = 'paid' | 'failed' | 'cancelled' | 'timeout' | 'not_configured';

/** PayTR ödeme sayfasını açar ve ödeme sonucunu `payments` tablosundan bekler. */
export async function payWithPayTR(
  kind: PaymentKind,
  payload: { vehicles?: string[]; vip_request_id?: string },
  opts: { timeoutMs?: number; isCancelled?: () => boolean } = {},
): Promise<{ result: PayResult; merchantOid?: string; charged?: { amount: number; currency: string } }> {
  const { data, error } = await supabase.functions.invoke('paytr-init', { body: { kind, country: deviceCountry(), ...payload } });
  if (error) {
    // Edge Function henüz yayında değil veya PayTR anahtarları girilmemiş
    const status = (error as any)?.context?.status;
    if (status === 503 || status === 404) return { result: 'not_configured' };
    throw error;
  }
  if (data?.error === 'paytr_not_configured') return { result: 'not_configured' };
  if (!data?.url) throw new Error(data?.error ?? 'payment_init_failed');

  const oid: string = data.merchant_oid;
  const charged = { amount: Number(data.amount), currency: String(data.currency) };
  if (Platform.OS === 'web') window.open(data.url, '_blank');
  else await WebBrowser.openBrowserAsync(data.url);

  const deadline = Date.now() + (opts.timeoutMs ?? 10 * 60 * 1000);
  while (Date.now() < deadline) {
    if (opts.isCancelled?.()) return { result: 'cancelled', merchantOid: oid };
    const { data: row } = await supabase.from('payments').select('status').eq('merchant_oid', oid).maybeSingle();
    if (row?.status === 'paid') return { result: 'paid', merchantOid: oid, charged };
    if (row?.status === 'failed') return { result: 'failed', merchantOid: oid, charged };
    await new Promise((r) => setTimeout(r, 3000));
  }
  return { result: 'timeout', merchantOid: oid };
}

export const vipService = {
  async create(input: {
    segment: string; vehicleCount: number; pickup: string; dropoff: string; when: string; protocols: string[];
  }): Promise<string> {
    const { data, error } = await supabase.rpc('create_vip_request', {
      p_segment: input.segment,
      p_vehicle_count: input.vehicleCount,
      p_pickup: input.pickup,
      p_dropoff: input.dropoff,
      p_scheduled_text: input.when,
      p_protocols: input.protocols,
    });
    if (error) throw error;
    return data as string;
  },
  async rate(id: string, rating: number) {
    const { error } = await supabase.rpc('rate_vip_request', { p_id: id, p_rating: rating });
    if (error) throw error;
  },
};

export const investmentService = {
  async rounds(): Promise<Round[]> {
    const { data, error } = await supabase.from('investment_rounds').select('*').order('sort_order');
    if (error) throw error;
    return (data ?? []) as Round[];
  },
  async send(input: { roundId: string; name: string; email: string; phone: string; amount: string; message: string }) {
    const { error } = await supabase.rpc('create_investment_request', {
      p_round_id: input.roundId,
      p_name: input.name,
      p_email: input.email,
      p_phone: input.phone,
      p_amount: input.amount,
      p_message: input.message,
    });
    if (error) throw error;
  },
};
