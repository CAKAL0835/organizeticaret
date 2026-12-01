import { supabase } from '@/lib/supabase';

export interface Ticket {
  id: string;
  listing_id: string;
  ticket_number: number;
  created_at: string;
}

// Sunucu tutarı hesaplar ve uygunluğu kontrol eder; sipariş "pending" başlar.
export async function createOrder(listingId: string, quantity: number): Promise<string> {
  const { data, error } = await supabase.rpc('create_order', {
    p_listing_id: listingId,
    p_quantity: quantity,
  });
  if (error) throw error;
  return data as string;
}

export async function fetchMyTickets(userId: string): Promise<Ticket[]> {
  const { data, error } = await supabase
    .from('tickets')
    .select('id, listing_id, ticket_number, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}
