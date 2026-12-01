import { supabase } from '@/lib/supabase';

// Ana sayfa slider'ı (tablo: home_slides, migration 007). Yönetim panelinden yönetilir.
export interface Slide {
  id: string;
  title: string;
  body: string;
  image_url: string;
  link_url: string;
  position: number;
  is_active: boolean;
}

export const MAX_SLIDES = 10;

// Kullanıcı uygulaması: etkin kayıtlar, sıraya göre en fazla 10 adet. Hata olursa boş liste (slider gizlenir).
export async function fetchActiveSlides(): Promise<Slide[]> {
  const { data, error } = await supabase
    .from('home_slides')
    .select('id, title, body, image_url, link_url, position, is_active')
    .eq('is_active', true)
    .order('position', { ascending: true })
    .order('created_at', { ascending: true })
    .limit(MAX_SLIDES);
  if (error) throw error;
  return (data ?? []) as Slide[];
}

// Yönetim uygulaması: etkin olmayanlar dahil tümü.
export async function fetchAllSlides(): Promise<Slide[]> {
  const { data, error } = await supabase
    .from('home_slides')
    .select('id, title, body, image_url, link_url, position, is_active')
    .order('position', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Slide[];
}

export type SlideInput = Pick<Slide, 'title' | 'body' | 'image_url' | 'link_url' | 'position' | 'is_active'>;

export async function saveSlide(id: string | null, input: SlideInput): Promise<void> {
  const { error } = id
    ? await supabase.from('home_slides').update(input).eq('id', id)
    : await supabase.from('home_slides').insert(input);
  if (error) throw error;
}

export async function deleteSlide(id: string): Promise<void> {
  const { error } = await supabase.from('home_slides').delete().eq('id', id);
  if (error) throw error;
}
