import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Switch, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { X } from 'lucide-react-native';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/categories';
import { colors, radius, spacing } from '@/constants/theme';
import { Badge, Button, Card, Chip, ScreenHeader, goBack } from '@/components/ui';

type Status = 'pending' | 'active' | 'rejected' | 'sold_out' | 'drawn' | 'cancelled';

const STATUS_LABEL: Record<Status, string> = {
  pending: 'Onay bekliyor',
  active: 'Yayında',
  rejected: 'Reddedildi',
  sold_out: 'Biletler bitti',
  drawn: 'Çekiliş yapıldı',
  cancelled: 'İptal',
};

interface Form {
  title: string;
  description: string;
  category: string;
  brand: string;
  model: string;
  year: string;
  color: string;
  size: string;
  km: string;
  warranty: boolean;
  delivery_method: 'cargo' | 'pickup';
  delivery_address: string;
  target_amount: string;
  ticket_price: string;
  status: Status;
  draw_date: string;
  draw_delay_days: string;
}

interface Photo {
  id: string;
  url: string;
}

// Çekiliş (ilan) verilerinin tamamı: metinler, kategori, ürün bilgileri, teslimat, fiyat ve durum, fotoğrafların silinmesi.
// Satılmış bileti olan ilanın fiyat ve hedef tutarı değiştirilemez (alıcılar etkilenmesin).
export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [form, setForm] = useState<Form | null>(null);
  const [sold, setSold] = useState(0);
  const [origDrawDate, setOrigDrawDate] = useState('');
  const [origDelay, setOrigDelay] = useState('');
  const [total, setTotal] = useState(0);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('listings').select('*, listing_images(id, url, position)').eq('id', String(id)).single();
      if (error) throw error;
      const l = data as Record<string, unknown> & { listing_images?: { id: string; url: string; position: number }[] };
      setSold(Number(l.tickets_sold));
      setTotal(Number(l.total_tickets));
      setPhotos((l.listing_images ?? []).sort((a, b) => a.position - b.position).map(({ id: pid, url }) => ({ id: pid, url })));
      setForm({
        title: String(l.title ?? ''),
        description: String(l.description ?? ''),
        category: String(l.category ?? ''),
        brand: String(l.brand ?? ''),
        model: String(l.model ?? ''),
        year: l.year == null ? '' : String(l.year),
        color: String(l.color ?? ''),
        size: String(l.size ?? ''),
        km: l.km == null ? '' : String(l.km),
        warranty: !!l.warranty,
        delivery_method: l.delivery_method === 'pickup' ? 'pickup' : 'cargo',
        delivery_address: String(l.delivery_address ?? ''),
        target_amount: String(l.target_amount ?? ''),
        ticket_price: String(l.ticket_price ?? ''),
        status: l.status as Status,
        draw_date: l.draw_date ? String(l.draw_date).slice(0, 10) : '',
        draw_delay_days: l.draw_delay_days == null ? '' : String(l.draw_delay_days),
      });
      setOrigDelay(l.draw_delay_days == null ? '' : String(l.draw_delay_days));
      setOrigDrawDate(l.draw_date ? String(l.draw_date).slice(0, 10) : '');
    } catch (e) {
      Alert.alert('Çekiliş okunamadı', describeError(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => (f ? { ...f, [key]: value } : f));

  const removePhoto = (p: Photo) =>
    Alert.alert('Fotoğrafı sil', 'Bu fotoğraf ilandan kaldırılsın mı?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('listing_images').delete().eq('id', p.id);
          if (error) return Alert.alert('Silinemedi', describeError(error));
          setPhotos((list) => list.filter((x) => x.id !== p.id));
        },
      },
    ]);

  const save = async () => {
    if (!form) return;
    if (!form.title.trim() || !form.description.trim()) return Alert.alert('Eksik bilgi', 'Başlık ve açıklama boş olamaz');
    const num = (v: string) => (v.trim() === '' ? null : Number(v.replace(',', '.')));
    const year = num(form.year);
    const km = num(form.km);
    if ((year !== null && !Number.isFinite(year)) || (km !== null && !Number.isFinite(km))) return Alert.alert('Hatalı değer', 'Yıl ve kilometre sayı olmalı');

    const patch: Record<string, unknown> = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      brand: form.brand.trim() || null,
      model: form.model.trim() || null,
      year: year === null ? null : Math.round(year),
      color: form.color.trim() || null,
      size: form.size.trim() || null,
      km: km === null ? null : Math.round(km),
      warranty: form.warranty,
      delivery_method: form.delivery_method,
      delivery_address: form.delivery_address.trim() || null,
      status: form.status,
    };
    const dd = form.draw_date.trim();
    if (dd && !/^\d{4}-\d{2}-\d{2}$/.test(dd)) return Alert.alert('Hatalı tarih', 'Çekiliş tarihi YYYY-AA-GG biçiminde olmalı (örn. 2026-12-31)');
    if (dd && Number.isNaN(new Date(dd).getTime())) return Alert.alert('Hatalı tarih', 'Geçerli bir tarih girin');
    // Yalnızca değiştirildiyse gönderilir (draw_date sütunu 009 ile gelir; değişmediyse diğer alanların kaydı etkilenmesin)
    if (dd !== origDrawDate) patch.draw_date = dd ? new Date(`${dd}T12:00:00Z`).toISOString() : null;
    const delay = form.draw_delay_days.trim();
    if (delay && (!/^\d{1,3}$/.test(delay) || Number(delay) > 365)) return Alert.alert('Hatalı değer', 'Çekiliş günü 0 ile 365 arasında tam sayı olmalı');
    // Yalnızca değiştirildiyse gönderilir (sütun 016 ile gelir)
    if (delay !== origDelay) patch.draw_delay_days = delay ? Number(delay) : null;

    if (sold === 0) {
      const target = num(form.target_amount);
      const price = num(form.ticket_price);
      if (target === null || price === null || !(target > 0) || !(price > 0)) return Alert.alert('Hatalı değer', 'Hedef tutar ve bilet fiyatı sıfırdan büyük olmalı');
      if (price > target) return Alert.alert('Hatalı değer', 'Bilet fiyatı hedef tutardan büyük olamaz');
      const count = Math.ceil(target / price);
      if (count > 10000000) return Alert.alert('Hatalı değer', 'Bilet sayısı çok fazla; bilet fiyatını artırın');
      patch.target_amount = target;
      patch.ticket_price = price;
      patch.total_tickets = count;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase.from('listings').update(patch).eq('id', String(id)).select('id');
      if (error) throw error;
      if (!data || data.length === 0) throw new Error('Kaydedilemedi: yetkiniz yok ya da kayıt bulunamadı');
      Alert.alert('Kaydedildi', 'Çekiliş bilgileri güncellendi.');
      load();
    } catch (e) {
      Alert.alert('Kaydedilemedi', describeError(e));
    } finally {
      setSaving(false);
    }
  };

  const input = (label: string, field: keyof Form, opts?: { multiline?: boolean; keyboard?: 'default' | 'numeric' }) => {
    const { multiline, keyboard } = opts ?? {};
    return (
    <View key={field} style={{ gap: 4 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.textArea]}
        value={String(form?.[field] ?? '')}
        onChangeText={(v) => set(field, v as never)}
        multiline={multiline}
        keyboardType={keyboard ?? 'default'}
        placeholderTextColor={colors.textMuted}
      />
    </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Çekiliş Düzenle" onBack={() => goBack('/all-listings')} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {loading && <Text style={styles.muted}>Yükleniyor...</Text>}
        {form && (
          <>
            <Card style={{ gap: spacing.xs }}>
              <View style={styles.row}>
                <Badge label={STATUS_LABEL[form.status]} tone="navy" />
                <Badge label={`Satılan ${sold}/${total}`} tone="muted" />
              </View>
              <Text style={styles.muted}>
                Satılmış bileti olan çekilişte fiyat ve hedef tutar değiştirilemez; alıcıların ödediği tutar sabit kalır.
              </Text>
            </Card>

            {photos.length > 0 && (
              <Card style={{ gap: spacing.sm }}>
                <Text style={styles.title}>Fotoğraflar</Text>
                <View style={styles.photoGrid}>
                  {photos.map((p) => (
                    <View key={p.id} style={styles.photoBox}>
                      <Image source={{ uri: p.url }} style={styles.photo} />
                      <TouchableOpacity style={styles.photoX} onPress={() => removePhoto(p)} accessibilityLabel="Fotoğrafı sil">
                        <X size={14} color={colors.white} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </Card>
            )}

            <Card style={{ gap: spacing.md }}>
              <Text style={styles.title}>Ürün bilgileri</Text>
              {input('Başlık', 'title')}
              {input('Açıklama', 'description', { multiline: true })}
              <Text style={styles.label}>Kategori</Text>
              <View style={styles.chips}>
                {CATEGORIES.map((c) => (
                  <Chip key={c.key} label={c.label} active={form.category === c.key} onPress={() => set('category', c.key)} />
                ))}
              </View>
              {input('Marka', 'brand')}
              {input('Model', 'model')}
              {input('Yıl', 'year', { keyboard: 'numeric' })}
              {input('Renk', 'color')}
              {input('Boyut', 'size')}
              {input('Kilometre', 'km', { keyboard: 'numeric' })}
              <View style={styles.switchRow}>
                <Text style={styles.label}>Garanti var</Text>
                <Switch value={form.warranty} onValueChange={(v) => set('warranty', v)} trackColor={{ false: colors.border, true: colors.orange }} thumbColor={colors.white} />
              </View>
            </Card>

            <Card style={{ gap: spacing.md }}>
              <Text style={styles.title}>Teslimat</Text>
              <View style={styles.chips}>
                <Chip label="Kargo" active={form.delivery_method === 'cargo'} onPress={() => set('delivery_method', 'cargo')} />
                <Chip label="Elden" active={form.delivery_method === 'pickup'} onPress={() => set('delivery_method', 'pickup')} />
              </View>
              {input('Adres', 'delivery_address', { multiline: true })}
            </Card>

            <Card style={{ gap: spacing.md }}>
              <Text style={styles.title}>Bilet ve durum</Text>
              {input('Otomatik çekiliş günü: biletler tükendikten kaç gün sonra (boş = genel ayar)', 'draw_delay_days', { keyboard: 'numeric' })}
              <Text style={styles.muted}>Biletler zaten tükendiyse çekiliş saatini "Çekiliş Sonuçları" ekranından değiştirin.</Text>
              {input('İlan son geçerlilik tarihi (YYYY-AA-GG): bu tarihe kadar biletler bitmezse ilan kapanır ve ödemeler iade edilir', 'draw_date')}
              {sold === 0 ? (
                <>
                  {input('Hedef tutar ($)', 'target_amount', { keyboard: 'numeric' })}
                  {input('Bilet fiyatı ($)', 'ticket_price', { keyboard: 'numeric' })}
                  <Text style={styles.muted}>Toplam bilet sayısı bu iki değerden otomatik hesaplanır (en fazla 10.000.000).</Text>
                </>
              ) : (
                <Text style={styles.muted}>
                  Hedef ${form.target_amount} · bilet ${form.ticket_price} · {total} bilet (satılmış bilet olduğu için kilitli)
                </Text>
              )}
              <Text style={styles.label}>Durum</Text>
              <View style={styles.chips}>
                {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                  <Chip key={s} label={STATUS_LABEL[s]} active={form.status === s} onPress={() => set('status', s)} />
                ))}
              </View>
              <Text style={styles.muted}>
                Dikkat: "Çekiliş yapıldı" ve "Biletler bitti" durumları çekiliş sonucunu etkiler; yalnızca hatayı düzeltmek için değiştirin.
              </Text>
            </Card>

            <View style={styles.actions}>
              <Button title="Vazgeç" variant="secondary" style={{ flex: 1 }} onPress={() => router.back()} />
              <Button title="Kaydet" loading={saving} style={{ flex: 1 }} onPress={save} />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  title: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  muted: { color: colors.textMuted, fontSize: 12.5, lineHeight: 18, fontFamily: 'Inter-Regular' },
  label: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  row: { flexDirection: 'row', gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  photoBox: { width: 84, height: 84 },
  photo: { width: 84, height: 84, borderRadius: radius.md, backgroundColor: colors.border },
  photoX: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(3,25,53,0.8)', alignItems: 'center', justifyContent: 'center' },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    minHeight: 46,
    color: colors.text,
    fontSize: 15,
    fontFamily: 'Inter-Regular',
  },
  textArea: { minHeight: 90, paddingTop: spacing.md, textAlignVertical: 'top' },
});
