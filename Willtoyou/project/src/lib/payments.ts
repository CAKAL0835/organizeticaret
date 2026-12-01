import { supabase } from './supabase';

export type PayRequest = { kind: 'plan'; plan: 'silver' | 'platinum' | 'gold'; storeCard?: boolean } | { kind: 'gift'; orderIds: string[] };
export type PayStatus = 'pending' | 'paid' | 'failed';

export interface PayStart {
  oid: string;
  /** Kart formunun gönderileceği PayTR adresi */
  action: string;
  /** Sunucunun imzaladığı gizli form alanları */
  fields: Record<string, string>;
  testMode: boolean;
  canStoreCard: boolean;
}

async function callToken<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('paytr-token', { body });
  if (error) {
    let code = 'failed';
    try {
      const res = await (error as { context?: Response }).context?.json();
      if (res?.error) code = String(res.error);
    } catch {
      /* gövde okunamazsa genel hata */
    }
    throw new Error(code);
  }
  return data as T;
}

/** Ödemeyi başlatır; tutar sunucuda hesaplanır. Hata olursa sunucunun hata kodu ile fırlatır (örn. "payments_not_configured"). */
export function createPayment(req: PayRequest): Promise<PayStart> {
  return callToken<PayStart>({ ...req });
}

export interface PlanQuote {
  /** Tahsil edilecek tutar (kuruş) ve para birimi (dolar paketi TL'ye çevrilmiş olarak gelir) */
  amountCents: number;
  currency: string;
  usdCents: number;
  /** TL'ye çevrildiyse kullanılan kur (1 USD = rate TL) */
  rate: number | null;
  rateDate: string | null;
}

/** Ödemeden önce kullanıcıya gösterilecek tutar: sunucu, güncel kurla dolar fiyatı TL'ye çevirir. */
export function quotePlan(plan: 'silver' | 'platinum' | 'gold'): Promise<PlanQuote> {
  return callToken<PlanQuote>({ kind: 'plan', plan, quote: true });
}

export async function paymentStatus(oid: string): Promise<PayStatus> {
  const { data } = await supabase.from('payments').select('status').eq('merchant_oid', oid).maybeSingle();
  return ((data as { status?: PayStatus } | null)?.status ?? 'pending') as PayStatus;
}

export interface AutoRenew {
  plan: string;
  auto_renew: boolean;
  fail_count: number;
}

/** Kullanıcının otomatik yenileme kaydı (yoksa null). Kart belirteci istemciye hiç verilmez. */
export async function getAutoRenew(): Promise<AutoRenew | null> {
  const { data } = await supabase.from('billing_profiles').select('plan, auto_renew, fail_count').maybeSingle();
  return (data as AutoRenew | null) ?? null;
}

export async function setAutoRenew(on: boolean): Promise<void> {
  await supabase.rpc('set_auto_renew', { p_on: on });
}
