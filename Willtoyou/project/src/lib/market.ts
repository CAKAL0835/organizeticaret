import { supabase } from './supabase';
import type { DeliveryMode } from './data';

export type GiftCategory = 'flowers' | 'sweets' | 'keepsake' | 'personalized' | 'experience' | 'other';
export type GiftStatus = 'selected' | 'paid' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';

export interface GiftProduct {
  id: string;
  titles: Record<string, string>;
  descriptions: Record<string, string>;
  category: GiftCategory;
  priceCents: number;
  currency: string;
  imageUrl: string;
  needsDesign: boolean;
}

export interface GiftSelection {
  id: string;
  contactId: string;
  productId: string;
  quantity: number;
  note: string;
  deliveryMode: DeliveryMode;
  sendMonth: number | null;
  sendDay: number | null;
  shipTo: string;
  unitPriceCents: number;
  currency: string;
  status: GiftStatus;
  createdAt: string;
}

export interface GiftInput {
  contactId: string;
  productId: string;
  quantity: number;
  note: string;
  deliveryMode: DeliveryMode;
  sendMonth: number | null;
  sendDay: number | null;
  shipTo: string;
}

const fail = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

interface ProductRow {
  id: string;
  titles: Record<string, string> | null;
  descriptions: Record<string, string> | null;
  category: GiftCategory;
  price_cents: number;
  currency: string;
  image_url: string;
  needs_design: boolean;
}

interface OrderRow {
  id: string;
  contact_id: string;
  product_id: string;
  quantity: number;
  gift_note: string;
  delivery_mode: DeliveryMode;
  send_month: number | null;
  send_day: number | null;
  ship_to: string;
  unit_price_cents: number;
  currency: string;
  status: GiftStatus;
  created_at: string;
}

const toProduct = (r: ProductRow): GiftProduct => ({
  id: r.id,
  titles: r.titles ?? {},
  descriptions: r.descriptions ?? {},
  category: r.category,
  priceCents: r.price_cents,
  currency: r.currency,
  imageUrl: r.image_url,
  needsDesign: r.needs_design
});

const toSelection = (r: OrderRow): GiftSelection => ({
  id: r.id,
  contactId: r.contact_id,
  productId: r.product_id,
  quantity: r.quantity,
  note: r.gift_note,
  deliveryMode: r.delivery_mode,
  sendMonth: r.send_month,
  sendDay: r.send_day,
  shipTo: r.ship_to,
  unitPriceCents: r.unit_price_cents,
  currency: r.currency,
  status: r.status,
  createdAt: r.created_at
});

export { pickText, formatPrice } from './marketText';

export async function listGiftProducts(): Promise<GiftProduct[]> {
  const { data, error } = await supabase
    .from('gift_products')
    .select('id, titles, descriptions, category, price_cents, currency, image_url, needs_design')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  fail(error);
  return (data as ProductRow[]).map(toProduct);
}

export async function listGifts(): Promise<GiftSelection[]> {
  const { data, error } = await supabase.from('gift_orders').select('*').order('created_at', { ascending: false });
  fail(error);
  return (data as OrderRow[]).map(toSelection);
}

export async function addGift(input: GiftInput): Promise<void> {
  const { error } = await supabase.from('gift_orders').insert({
    contact_id: input.contactId,
    product_id: input.productId,
    quantity: input.quantity,
    gift_note: input.note.trim(),
    delivery_mode: input.deliveryMode,
    send_month: input.deliveryMode === 'on_date' ? input.sendMonth : null,
    send_day: input.deliveryMode === 'on_date' ? input.sendDay : null,
    ship_to: input.shipTo.trim()
  });
  fail(error);
}

export async function removeGift(id: string): Promise<void> {
  const { error } = await supabase.from('gift_orders').delete().eq('id', id);
  fail(error);
}
