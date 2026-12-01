import { supabase } from '@/lib/supabase';

// Yönetim panelinden değiştirilen uygulama ayarları (tablo: app_settings, migration 006).
// Tablo henüz yoksa ya da değer boşsa buradaki varsayılanlar kullanılır; böylece uygulama her durumda çalışır.
export const SETTING_DEFAULTS = {
  fx_margin_percent: '0',
  max_tickets_per_order: '10000000',
  maintenance_mode: '0',
  maintenance_message: 'Uygulama kısa süreli bakımda. Lütfen daha sonra tekrar deneyin.',
  contact_email: 'info@organizeticaret.com',
  home_banner_visible: '0',
  home_banner_title: 'Hayalindeki ürün sana çok yakın!',
  home_banner_text: 'Bilet al, çekilişe katıl, şansını dene.',
  home_banner_image_url: '',
  home_logo_url: '',
  commission_percent: '15',
  draw_auto: '1',
  draw_delay_hours: '24',
  draw_hour: '14',
  draw_timezone: 'Europe/Istanbul',
  draw_days_min: '5',
  draw_days_max: '30',
  listing_expiry_days: '90',
  winner_title: 'Tebrikler, kazandınız!',
  winner_message:
    '{urun} çekilişini kazandınız, sizi tebrik ediyoruz! Kazanan bilet #{bilet}. Ürününüzü teslim almanızla ilgili sizinle iletişime geçilecektir. Lütfen profil sayfanızdaki iletişim bilgilerinizin güncel olduğundan emin olun.',
  commission_notice:
    'Çekilişi gerçekleştirilen her ürünün bedelinden %{percent} oranında komisyon, Çekilişle Sat Organize Ticaret A.Ş. tarafından kesilir; kalan bedel ürün sahibine (ilan sahibine) teslim edilir.',
  warning_title: 'Önemli Bilgilendirme',
  warning_message:
    'Alacağınız tüm biletler, satacağınız tüm ürünler, Çekilişle Sat uygulaması sahibi, Organize Ticaret AŞ. aracılığı ile her iki tarafın da zarar görmeyeceği şekilde çekilişe çıkmaktadır. Çekilişi yapılmayan ürün için alınan bilet ücretleri eksiksiz iade edilir, Çekilişi yapılan ürünler sağlıklı teslim edildikten 3 gün sonra ürün sahibine ödemesi yapılır. Önemli not: çekilişe konan ürünün ücreti resmi sahibinin ya da noter vekaleti ile vekilin hesabına gönderilir.',
  listing_terms_title: 'Önemli',
  listing_terms_1:
    'İlanınızdaki bilgilerde tutarsızlık ya da yanıltıcı bilgi olması durumunda, satılan biletler içinden masraflar kesilerek size ödeme yapılacağını kabul edersiniz.',
  listing_terms_2:
    "Çekiliş bittiğinde, asgari satış tutarı üzerinden %15 komisyon kesilir; asgari tutarı aşan kısmın %50'si komisyon ve masraf olarak kesilir.",
  listing_terms_accept: 'Yukarıdaki koşulları okudum ve kabul ediyorum.',
  page_privacy: '',
  page_terms: '',
  page_how: '',
  page_about: '',
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type Settings = Record<SettingKey, string>;

// Boş değer, "varsayılanı kullan" demektir (sayfa metinlerinde yerleşik metin); komisyon duyurusu ve görsel adreslerinde ise "gösterme / varsayılan görsel" demektir.
const EMPTY_IS_VALUE = new Set<string>(['commission_notice', 'home_banner_image_url', 'home_logo_url', 'listing_terms_1', 'listing_terms_2']);
export async function fetchSettings(): Promise<Settings> {
  const merged: Settings = { ...SETTING_DEFAULTS };
  const { data, error } = await supabase.from('app_settings').select('key, value');
  if (error) throw error;
  (data ?? []).forEach((row) => {
    const key = row.key as SettingKey;
    if (key in SETTING_DEFAULTS && typeof row.value === 'string' && (row.value.trim() !== '' || EMPTY_IS_VALUE.has(key))) merged[key] = row.value;
  });
  return merged;
}

// Yalnızca yönetim uygulaması kullanır; yazma yetkisi sunucuda (RLS) yalnızca yöneticidedir.
export async function saveSettings(values: Partial<Record<SettingKey, string>>, userId: string): Promise<void> {
  const rows = Object.entries(values).map(([key, value]) => ({
    key,
    value: value ?? '',
    updated_by: userId,
    updated_at: new Date().toISOString(),
  }));
  if (rows.length === 0) return;
  const { error } = await supabase.from('app_settings').upsert(rows, { onConflict: 'key' });
  if (error) throw error;
}

// Sayfa metni paragraflara bölünür (boş satırla ayrılmış). Boş metin için null döner (yerleşik metin kullanılır).
export function paragraphs(text: string): string[] | null {
  const parts = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : null;
}
