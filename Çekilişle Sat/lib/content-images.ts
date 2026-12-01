import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/lib/supabase';

// Yönetim uygulaması: ana sayfa görsellerini (banner, logo, slider) telefonun galerisinden seçip depolamaya yükler.
// Dönen değer görselin herkese açık adresidir; kullanıcı uygulaması bu adresi gösterir. İptal edilirse null döner.
const BUCKET = 'app-content';

export async function pickAndUploadImage(folder: 'banner' | 'logo' | 'slides', aspect: [number, number]): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect,
    quality: 0.8,
  });
  if (result.canceled || !result.assets[0]) return null;

  const asset = result.assets[0];
  const mime = asset.mimeType ?? 'image/jpeg';
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const contentType = ext === 'jpg' ? 'image/jpeg' : mime;
  const path = `${folder}/${Date.now()}.${ext}`;

  const body = await (await fetch(asset.uri)).arrayBuffer();
  if (body.byteLength > 5 * 1024 * 1024) throw new Error('Görsel 5 MB sınırını aşıyor, daha küçük bir görsel seçin');

  const { error } = await supabase.storage.from(BUCKET).upload(path, body, { contentType });
  if (error) throw error;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
