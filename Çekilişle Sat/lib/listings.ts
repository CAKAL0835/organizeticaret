import { supabase } from '@/lib/supabase';

// Fiyatlar USD tutulur; TL karşılığı ödeme anında güncel kurla hesaplanır (bkz. lib/fx.ts).

export type ListingStatus = 'pending' | 'active' | 'rejected' | 'sold_out' | 'drawn' | 'cancelled';

export interface Listing {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  category: string;
  brand: string | null;
  model: string | null;
  year: number | null;
  color: string | null;
  size: string | null;
  km: number | null;
  warranty: boolean;
  target_amount: number;
  ticket_price: number;
  total_tickets: number;
  tickets_sold: number;
  delivery_method: 'cargo' | 'pickup';
  delivery_address: string | null;
  status: ListingStatus;
  rejection_reason: string | null;
  created_at: string;
  /** Satıcının/yöneticinin belirlediği planlanan çekiliş tarihi (boş olabilir). */
  draw_date: string | null;
  drawn_at: string | null;
  /** Biletler tükenince belirlenen canlı çekiliş zamanı; ilan yayına alınırken yazılan tohum mührü. */
  draw_at?: string | null;
  /** Satıcının seçtiği: biletler tükendikten kaç gün sonra çekiliş yapılır (migration 016). */
  draw_delay_days?: number | null;
  seed_hash?: string | null;
  images: string[];
  seller_name: string;
  seller_avatar: string | null;
}

export interface ListingRow extends Omit<Listing, 'images' | 'seller_name' | 'seller_avatar'> {
  listing_images: { url: string; position: number }[] | null;
}

export const SELECT = '*, listing_images(url, position)';

export async function withSellers(rows: ListingRow[]): Promise<Listing[]> {
  const ids = Array.from(new Set(rows.map((r) => r.seller_id)));
  const sellers = new Map<string, { full_name: string | null; avatar_url: string | null }>();
  if (ids.length > 0) {
    const { data } = await supabase.from('public_profiles').select('id, full_name, avatar_url').in('id', ids);
    (data ?? []).forEach((p) => sellers.set(p.id, p));
  }
  return rows.map(({ listing_images, ...row }) => {
    const seller = sellers.get(row.seller_id);
    return {
      ...row,
      target_amount: Number(row.target_amount),
      ticket_price: Number(row.ticket_price),
      images: (listing_images ?? []).sort((a, b) => a.position - b.position).map((i) => i.url),
      seller_name: seller?.full_name || 'Kullanıcı',
      seller_avatar: seller?.avatar_url ?? null,
    };
  });
}

export async function fetchPublicListings(): Promise<Listing[]> {
  const { data, error } = await supabase
    .from('listings')
    .select(SELECT)
    .in('status', ['active', 'sold_out', 'drawn'])
    .order('created_at', { ascending: false })
    .limit(200); // tüm ilanları tek seferde indirmemek için; sayfalama gerekince eklenir
  if (error) throw error;
  return withSellers((data ?? []) as ListingRow[]);
}

export async function fetchListing(id: string): Promise<Listing | null> {
  const { data, error } = await supabase.from('listings').select(SELECT).eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return (await withSellers([data as ListingRow]))[0];
}

export async function fetchMyListings(userId: string): Promise<Listing[]> {
  const { data, error } = await supabase
    .from('listings')
    .select(SELECT)
    .eq('seller_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return withSellers((data ?? []) as ListingRow[]);
}

export interface NewListingInput {
  category: string;
  title: string;
  description: string;
  brand?: string;
  model?: string;
  year?: string;
  color?: string;
  size?: string;
  km?: string;
  warranty: boolean;
  targetAmount: number;
  ticketPrice: number;
  deliveryMethod: 'cargo' | 'pickup';
  deliveryAddress?: string;
  /** İlanın son geçerlilik tarihi (ISO): bu tarihe kadar biletler satılmazsa ilan kapanır, ödemeler iade edilir. */
  drawDate?: string;
  /** Biletler tükendikten kaç gün sonra çekiliş otomatik yapılır. */
  drawDelayDays?: number;
  imageUris: string[];
}

const toInt = (v?: string) => {
  const n = parseInt(v ?? '', 10);
  return Number.isFinite(n) ? n : null;
};

async function uploadImage(userId: string, uri: string, index: number): Promise<string> {
  const ext = (uri.split('?')[0].split('.').pop() || 'jpg').toLowerCase();
  const contentType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  const path = `${userId}/${Date.now()}-${index}.${ext === 'png' || ext === 'webp' ? ext : 'jpg'}`;
  const body = await (await fetch(uri)).arrayBuffer();
  const { error } = await supabase.storage.from('listing-images').upload(path, body, { contentType });
  if (error) throw error;
  return supabase.storage.from('listing-images').getPublicUrl(path).data.publicUrl;
}

export async function createListing(userId: string, input: NewListingInput): Promise<string> {
  const totalTickets = Math.ceil(input.targetAmount / input.ticketPrice);

  const base = {
      seller_id: userId,
      category: input.category,
      title: input.title.trim(),
      description: input.description.trim(),
      brand: input.brand?.trim() || null,
      model: input.model?.trim() || null,
      year: toInt(input.year),
      color: input.color?.trim() || null,
      size: input.size?.trim() || null,
      km: toInt(input.km),
      warranty: input.warranty,
      target_amount: input.targetAmount,
      ticket_price: input.ticketPrice,
      total_tickets: totalTickets,
      delivery_method: input.deliveryMethod,
      delivery_address: input.deliveryAddress?.trim() || null,
  };
  let { data, error } = await supabase
    .from('listings')
    .insert({ ...base, draw_date: input.drawDate ?? null, draw_delay_days: input.drawDelayDays ?? null })
    .select('id')
    .single();
  // draw_delay_days sütunu (migration 016) henüz yoksa gün bilgisi olmadan oluşturulur.
  if (error && /draw_delay_days/i.test(error.message ?? '')) {
    ({ data, error } = await supabase.from('listings').insert({ ...base, draw_date: input.drawDate ?? null }).select('id').single());
  }
  // draw_date sütunu veritabanına (migration 009) henüz eklenmediyse, ilan tarihsiz olarak yine oluşturulur.
  if (error && /draw_date/i.test(error.message ?? '')) {
    ({ data, error } = await supabase.from('listings').insert(base).select('id').single());
  }
  if (error || !data) throw error ?? new Error('İlan oluşturulamadı');

  try {
    const urls: string[] = [];
    for (let i = 0; i < input.imageUris.length; i++) {
      urls.push(await uploadImage(userId, input.imageUris[i], i));
    }
    const { error: imgError } = await supabase
      .from('listing_images')
      .insert(urls.map((url, position) => ({ listing_id: data.id, url, position })));
    if (imgError) throw imgError;
  } catch (e) {
    // Yarım kalan ilan görünmesin: görseller yüklenemediyse ilanı geri al.
    await supabase.from('listings').delete().eq('id', data.id);
    throw e;
  }

  return data.id;
}

// Planlanan çekilişler: yayındaki ve henüz çekilişi yapılmamış ilanlar; planlanan tarihe göre en yakından uzağa
// (tarihi olmayanlar sonda). Tamamlananlar: çekilişi yapılmış ilanlar, en yeni önce.
export async function fetchPlannedDraws(): Promise<Listing[]> {
  const query = () => supabase.from('listings').select(SELECT).in('status', ['active', 'sold_out']).limit(200);
  // Önce çekiliş saati belli olanlar (en yakın önce), sonra yayındakiler
  let { data, error } = await query().order('draw_at', { ascending: true, nullsFirst: false }).order('created_at', { ascending: true });
  // draw_date sütunu henüz yoksa (migration 009), yalnızca oluşturulma tarihine göre sıralanır.
  if (error && /draw_at/i.test(error.message ?? '')) ({ data, error } = await query().order('created_at', { ascending: true }));
  if (error) throw error;
  return withSellers((data ?? []) as ListingRow[]);
}

export async function fetchCompletedDraws(): Promise<Listing[]> {
  const { data, error } = await supabase
    .from('listings')
    .select(SELECT)
    .eq('status', 'drawn')
    .order('drawn_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return withSellers((data ?? []) as ListingRow[]);
}
