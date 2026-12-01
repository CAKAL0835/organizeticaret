import { supabase } from '@/lib/supabase';

export interface Draw {
  listingId: string;
  title: string;
  winnerId: string;
  winnerName: string;
  ticketNumber: number | null;
  drawnAt: string;
}

interface DrawRow {
  listing_id: string;
  winner_id: string;
  drawn_at: string;
  listings: { title: string } | null;
  tickets: { ticket_number: number } | null;
}

async function toDraws(rows: DrawRow[]): Promise<Draw[]> {
  const ids = Array.from(new Set(rows.map((r) => r.winner_id)));
  const names = new Map<string, string>();
  if (ids.length > 0) {
    const { data } = await supabase.from('public_profiles').select('id, full_name').in('id', ids);
    (data ?? []).forEach((p) => names.set(p.id, p.full_name ?? ''));
  }
  return rows.map((r) => ({
    listingId: r.listing_id,
    title: r.listings?.title ?? 'Çekiliş',
    winnerId: r.winner_id,
    winnerName: names.get(r.winner_id) || 'Kullanıcı',
    ticketNumber: r.tickets?.ticket_number ?? null,
    drawnAt: r.drawn_at,
  }));
}

const SELECT = 'listing_id, winner_id, drawn_at, listings(title), tickets(ticket_number)';

export async function fetchDraw(listingId: string): Promise<Draw | null> {
  const { data, error } = await supabase.from('draws').select(SELECT).eq('listing_id', listingId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return (await toDraws([data as unknown as DrawRow]))[0];
}

export async function fetchRecentDraws(limit = 10): Promise<Draw[]> {
  const { data, error } = await supabase.from('draws').select(SELECT).order('drawn_at', { ascending: false }).limit(limit);
  if (error) throw error;
  return toDraws((data ?? []) as unknown as DrawRow[]);
}

// Kullanıcının kazandığı çekilişlerin ilan kimlikleri
export async function fetchMyWinIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase.from('draws').select('listing_id').eq('winner_id', userId);
  if (error) throw error;
  return (data ?? []).map((d) => d.listing_id as string);
}
