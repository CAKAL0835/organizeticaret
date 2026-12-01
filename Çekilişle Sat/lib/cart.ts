import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';

// Sepet: birden çok çekilişten bilet seçilir, en sonda tek ödemeyle alınır. Sepet bu cihazda saklanır;
// asıl siparişler ödemeye geçerken sunucuda (create_cart_order) oluşturulur ve fiyat/uygunluk orada yeniden denetlenir.
export interface CartItem {
  listingId: string;
  quantity: number;
}

const KEY = 'cart_v1';
export const MAX_CART_ITEMS = 20;
export const MAX_QTY = 10000000;

let items: CartItem[] = [];
let loaded = false;
const listeners = new Set<() => void>();

const emit = () => {
  listeners.forEach((fn) => fn());
  AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
};

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    if (Array.isArray(parsed)) {
      items = parsed.filter((i) => typeof i.listingId === 'string' && Number.isInteger(i.quantity) && i.quantity > 0).slice(0, MAX_CART_ITEMS);
      listeners.forEach((fn) => fn());
    }
  } catch {
    // okunamazsa boş sepetle devam edilir
  }
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  load();
  return () => {
    listeners.delete(fn);
  };
};
const snapshot = () => items;

const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(n)));

export const cartActions = {
  /** Sepete ekler; aynı çekiliş varsa adedi artırır. Sepet doluysa false döner. */
  add(listingId: string, quantity: number): boolean {
    const existing = items.find((i) => i.listingId === listingId);
    if (existing) {
      items = items.map((i) => (i.listingId === listingId ? { ...i, quantity: clampQty(i.quantity + quantity) } : i));
    } else {
      if (items.length >= MAX_CART_ITEMS) return false;
      items = [...items, { listingId, quantity: clampQty(quantity) }];
    }
    emit();
    return true;
  },
  setQuantity(listingId: string, quantity: number) {
    items = items.map((i) => (i.listingId === listingId ? { ...i, quantity: clampQty(quantity) } : i));
    emit();
  },
  remove(listingId: string) {
    items = items.filter((i) => i.listingId !== listingId);
    emit();
  },
  clear() {
    items = [];
    emit();
  },
};

export function useCart() {
  const list = useSyncExternalStore(subscribe, snapshot, snapshot);
  return { items: list, count: list.reduce((s, i) => s + i.quantity, 0), lines: list.length, ...cartActions };
}

// Sepeti sunucuda siparişe çevirir: her çekiliş için bekleyen sipariş açılır, hepsi bir grupta toplanır. Grup numarasını döner.
export async function createCartOrder(cartItems: CartItem[]): Promise<string> {
  const { data, error } = await supabase.rpc('create_cart_order', {
    p_items: cartItems.map((i) => ({ listing_id: i.listingId, quantity: i.quantity })),
  });
  if (error) throw error;
  return data as string;
}
