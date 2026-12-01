import { supabase } from '@/lib/supabase';
import { Listing, ListingRow, SELECT, withSellers } from '@/lib/listings';

// Yalnızca yönetim uygulamasında kullanılır; yetki sunucuda (RLS ve admin_review_listing) denetlenir.
export async function fetchPendingListings(): Promise<Listing[]> {
  const { data, error } = await supabase
    .from('listings')
    .select(SELECT)
    .eq('status', 'pending')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return withSellers((data ?? []) as ListingRow[]);
}

export async function fetchAllListings(): Promise<Listing[]> {
  const { data, error } = await supabase.from('listings').select(SELECT).order('created_at', { ascending: false }).limit(200);
  if (error) throw error;
  return withSellers((data ?? []) as ListingRow[]);
}

// Hiç bilet satılmamış ilan yayından kaldırılır; satılmış biletli ilan iptal edilemez (iade gerekir).
export async function cancelListing(listingId: string) {
  const { data, error } = await supabase
    .from('listings')
    .update({ status: 'cancelled' })
    .eq('id', listingId)
    .eq('tickets_sold', 0)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('İlan iptal edilemedi: bilet satılmış olabilir ya da yetkiniz yok');
}

export async function reviewListing(listingId: string, approve: boolean, reason?: string) {
  const { error } = await supabase.rpc('admin_review_listing', {
    p_listing_id: listingId,
    p_approve: approve,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}
