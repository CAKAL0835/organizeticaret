import { supabase } from '@/lib/supabase';

export interface OrderSummary {
  id: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  quantity: number;
  title: string;
  totalUSD: number; // sipariş tutarı dolar; TL karşılığı ödeme anında güncel kurla hesaplanır
}

interface OrderRow {
  id: string;
  status: OrderSummary['status'];
  quantity: number;
  amount: number | string;
  listings: { title: string } | null;
}

export async function fetchOrder(orderId: string): Promise<OrderSummary> {
  const { data, error } = await supabase
    .from('orders')
    .select('id, status, quantity, amount, listings(title)')
    .eq('id', orderId)
    .single();
  if (error) throw error;
  const row = data as unknown as OrderRow;
  return {
    id: row.id,
    status: row.status,
    quantity: row.quantity,
    title: row.listings?.title ?? 'Çekiliş',
    totalUSD: Number(row.amount),
  };
}

interface GroupOrderRow {
  status: OrderSummary['status'];
  quantity: number;
  amount: number | string;
  listings: { title: string } | null;
}

// Sepet (sipariş grubu) özeti: tüm siparişlerin toplamı. Durum: hiç bekleyen kalmadıysa ve en az biri ödendiyse "paid",
// hiç bekleyen kalmadıysa ve hiçbiri ödenmediyse "failed", aksi halde "pending".
function summarizeGroup(groupId: string, rows: GroupOrderRow[]): OrderSummary {
  const anyPending = rows.some((r) => r.status === 'pending');
  const anyPaid = rows.some((r) => r.status === 'paid');
  const status: OrderSummary['status'] = anyPending ? 'pending' : anyPaid ? 'paid' : 'failed';
  const title = rows.length === 1 ? rows[0].listings?.title ?? 'Çekiliş' : `${rows.length} çekiliş`;
  return {
    id: groupId,
    status,
    quantity: rows.reduce((s, r) => s + r.quantity, 0),
    title,
    totalUSD: rows.reduce((s, r) => s + Number(r.amount), 0),
  };
}

export async function fetchGroup(groupId: string): Promise<OrderSummary> {
  const { data, error } = await supabase.from('orders').select('status, quantity, amount, listings(title)').eq('group_id', groupId);
  if (error) throw error;
  const rows = (data ?? []) as unknown as GroupOrderRow[];
  if (rows.length === 0) throw new Error('Sepet bulunamadı');
  return summarizeGroup(groupId, rows);
}

export async function fetchGroupStatus(groupId: string): Promise<OrderSummary['status']> {
  return (await fetchGroup(groupId)).status;
}

export async function fetchOrderStatus(orderId: string): Promise<OrderSummary['status']> {
  const { data, error } = await supabase.from('orders').select('status').eq('id', orderId).single();
  if (error) throw error;
  return (data as { status: OrderSummary['status'] }).status;
}

// Sunucu fonksiyonunun gövdesindeki ayrıntıyı (error + detail) okunur hâle getirir.
async function functionErrorText(error: unknown): Promise<string> {
  const ctx = (error as { context?: Response }).context;
  if (ctx && typeof ctx.json === 'function') {
    try {
      const body = (await ctx.json()) as { error?: string; detail?: string };
      if (body.error) return body.detail ? `${body.error}\nAyrıntı: ${body.detail}` : body.error;
    } catch {
      // gövde JSON değilse aşağıdaki genel mesaja düşer
    }
  }
  return (error as { message?: string }).message ?? 'Bilinmeyen hata';
}

export interface PaymentForm {
  action: string;
  fields: Record<string, string>;
}

// PayTR'ye gönderilecek imzalı form alanlarını sunucudan ister. Tutar sunucuda hesaplanır, istemci göndermez.
// Kart bilgisi bu çağrıya GİTMEZ; istemci kart alanlarını ekleyip formu doğrudan PayTR'ye gönderir.
export async function startPayment(target: string | { groupId: string }): Promise<PaymentForm> {
  const body = typeof target === 'string' ? { order_id: target } : { group_id: target.groupId };
  const { data, error } = await supabase.functions.invoke('paytr-create-payment', { body });
  if (error) throw new Error(await functionErrorText(error));
  const form = data as Partial<PaymentForm> | null;
  if (!form?.action || !form.fields) throw new Error('Sunucu ödeme formunu vermedi');
  return { action: form.action, fields: form.fields };
}

// Başarısız ödemenin nedeni sunucu bildirimiyle kullanıcıya bildirim olarak bırakılır.
export async function latestPaymentFailure(userId: string, sinceMs: number = Date.now() - 30 * 60 * 1000): Promise<string | null> {
  const since = new Date(sinceMs).toISOString();
  const { data } = await supabase
    .from('notifications')
    .select('body')
    .eq('user_id', userId)
    .eq('title', 'Ödeme tamamlanamadı')
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(1);
  return (data?.[0] as { body: string } | undefined)?.body ?? null;
}
