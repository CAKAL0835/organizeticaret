import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { useAuth } from '@/contexts/AuthContext';
import { SETTING_DEFAULTS, SettingKey, Settings, fetchSettings, saveSettings } from '@/lib/settings';
import { colors, radius, spacing } from '@/constants/theme';
import { Button, Card, ScreenHeader, goBack } from '@/components/ui';
import { ImageField } from '@/components/image-field';

interface FieldSpec {
  key: SettingKey;
  label: string;
  hint?: string;
  multiline?: boolean;
  kind?: 'number' | 'switch' | 'image';
  folder?: 'banner' | 'logo';
  aspect?: [number, number];
}

interface SectionSpec {
  title: string;
  note?: string;
  fields: FieldSpec[];
}

// Kullanıcı uygulamasında görünen / uygulanan her ayar buradan değiştirilir; kaydedilince uygulama bir sonraki açılış ya da
// ana sayfa yenilemesinde yeni değeri kullanır. Boş bırakılan alan, yerleşik varsayılan değere döner.
const SECTIONS: SectionSpec[] = [
  {
    title: 'Kur ve ödeme',
    note: 'Fiyatlar dolar tutulur, ödeme anında güncel kurla TL çekilir (kur: Frankfurter).',
    fields: [
      { key: 'fx_margin_percent', label: 'Kur güvenlik payı (%)', hint: 'Canlı kura yüzde olarak eklenir. 0 = canlı kur. En fazla 20.', kind: 'number' },
      { key: 'max_tickets_per_order', label: 'Tek siparişte en fazla bilet', hint: '1 ile 10.000.000 arası tam sayı. Çok yüksek bırakırsanız fiilen sınırsızdır.', kind: 'number' },
    ],
  },
  {
    title: 'Çekiliş zamanlaması',
    note:
      'Otomatik: satıcı ilan verirken "biletler tükendikten kaçıncı gün" çekiliş yapılacağını seçer (aşağıdaki aralıkta). Tüm biletler satıldığı an geri sayım başlar; seçilen gün aşağıdaki saatte sistem çekilişi insan müdahalesi olmadan canlı yapar, sonucu ana sayfada duyurur ve kazanana bildirim gönderir. Gün seçilmemiş eski ilanlarda "kaç saat sonra" ayarı kullanılır.\n\nManuel: biletler tükenince saat boş kalır; "Çekiliş Sonuçları" ekranından tarih ve saati siz belirlersiniz. Kazananı her iki modda da sistem adil yöntemle seçer. Her iki modda saati değiştirebilir, çekilişi bekletebilir veya hemen başlatabilirsiniz.',
    fields: [
      { key: 'draw_auto', label: 'Çekiliş saatini sistem belirlesin (otomatik)', kind: 'switch' },
      { key: 'draw_hour', label: 'Çekiliş saati (0-23)', hint: 'Seçilen gün bu saatte çekiliş yapılır. Örn. 14 = öğleden sonra 14:00.', kind: 'number' },
      { key: 'draw_timezone', label: 'Saat dilimi', hint: 'Varsayılan Europe/Istanbul (Türkiye saati). Örn. Europe/Berlin, Africa/Lagos.' },
      { key: 'draw_days_min', label: 'Satıcının seçebileceği en az gün', hint: 'Varsayılan 5.', kind: 'number' },
      { key: 'draw_days_max', label: 'Satıcının seçebileceği en fazla gün', hint: 'Varsayılan 30.', kind: 'number' },
      { key: 'draw_delay_hours', label: 'Gün seçilmemiş ilanlarda: biletler tükendikten kaç saat sonra', hint: '0 ile 720 arası tam sayı.', kind: 'number' },
      { key: 'listing_expiry_days', label: 'İlan süresi (gün)', hint: 'Bu süre içinde tüm biletler satılmazsa ilan kapanır ve ödemeler iade edilir. Yeni ilanlara uygulanır.', kind: 'number' },
    ],
  },
  {
    title: 'Kazanan mesajı',
    note: 'Çekilişi kazanan kişiye giden bildirim. Metinde {urun} yazan yere ürün adı, {bilet} yazan yere kazanan bilet numarası otomatik yazılır.',
    fields: [
      { key: 'winner_title', label: 'Bildirim başlığı' },
      { key: 'winner_message', label: 'Bildirim metni', multiline: true },
    ],
  },
  {
    title: 'Komisyon',
    note: 'Ana sayfada, banner altında gösterilen komisyon duyurusu. Metinde {percent} yazan yere oran otomatik yazılır.',
    fields: [
      { key: 'commission_percent', label: 'Komisyon oranı (%)', hint: '0 ile 100 arası. Örn. 10 ya da 15.', kind: 'number' },
      { key: 'commission_notice', label: 'Komisyon duyurusu', hint: 'Boş bırakırsanız ana sayfada gösterilmez.', multiline: true },
    ],
  },
  {
    title: 'Bakım modu',
    note: 'Açıkken kullanıcılar bilet satın alamaz; ana sayfada mesaj görünür.',
    fields: [
      { key: 'maintenance_mode', label: 'Bilet satışını durdur', kind: 'switch' },
      { key: 'maintenance_message', label: 'Bakım mesajı', multiline: true },
    ],
  },
  { title: 'İletişim', fields: [{ key: 'contact_email', label: 'İletişim e-postası', hint: 'Yardım > İletişim sayfasında görünür.' }] },
  {
    title: 'Ana sayfa',
    fields: [
      { key: 'home_banner_visible', label: 'Banner\'ı göster', kind: 'switch', hint: 'Kapalıyken ana sayfada banner görünmez; aşağıdaki başlık, metin ve görsel saklanır.' },
      { key: 'home_banner_title', label: 'Banner başlığı' },
      { key: 'home_banner_text', label: 'Banner alt metni' },
      { key: 'home_banner_image_url', label: 'Banner görseli', kind: 'image', folder: 'banner', aspect: [3, 2], hint: 'Boş = varsayılan görsel.' },
      { key: 'home_logo_url', label: 'Üst bant logosu', kind: 'image', folder: 'logo', aspect: [5, 1], hint: 'Boş = "Çekilişle Sat" yazısı.' },
    ],
  },
  {
    title: 'Açılış uyarısı',
    note: '"Bir daha gösterme" diyen kullanıcılar yeni metni görmez.',
    fields: [
      { key: 'warning_title', label: 'Başlık' },
      { key: 'warning_message', label: 'Metin', multiline: true },
    ],
  },
  {
    title: 'İlan verme koşulları',
    note: 'Satıcı "Ürün Ekle" son adımında bu metinleri görür ve onay kutusunu işaretler. Paragraf alanını boş bırakırsanız o paragraf gösterilmez.',
    fields: [
      { key: 'listing_terms_title', label: 'Başlık' },
      { key: 'listing_terms_1', label: '1. paragraf', multiline: true },
      { key: 'listing_terms_2', label: '2. paragraf (komisyon koşulu)', multiline: true },
      { key: 'listing_terms_accept', label: 'Onay kutusu yazısı' },
    ],
  },
  {
    title: 'Sayfa metinleri',
    note: 'Boş bırakırsanız uygulamadaki yerleşik metin gösterilir. Paragrafları boş satırla ayırın.',
    fields: [
      { key: 'page_how', label: 'Nasıl çalışır?', multiline: true },
      { key: 'page_privacy', label: 'Gizlilik politikası', multiline: true },
      { key: 'page_terms', label: 'Kullanım koşulları', multiline: true },
      { key: 'page_about', label: 'Hakkımızda', multiline: true },
    ],
  },
];

function validate(key: SettingKey, value: string): string | null {
  if (key === 'fx_margin_percent') {
    const n = Number(value.replace(',', '.'));
    if (!Number.isFinite(n) || n < 0 || n > 20) return 'Kur güvenlik payı 0 ile 20 arasında olmalı';
  }
  if (key === 'max_tickets_per_order') {
    if (!/^\d{1,8}$/.test(value) || Number(value) < 1 || Number(value) > 10000000) return 'Bilet sınırı 1 ile 10.000.000 arasında tam sayı olmalı';
  }
  if (key === 'draw_delay_hours') {
    if (!/^\d{1,3}$/.test(value) || Number(value) > 720) return 'Çekiliş gecikmesi 0 ile 720 arasında tam saat olmalı';
  }
  if (key === 'draw_hour' && (!/^\d{1,2}$/.test(value) || Number(value) > 23)) return 'Çekiliş saati 0 ile 23 arasında tam sayı olmalı';
  if ((key === 'draw_days_min' || key === 'draw_days_max') && (!/^\d{1,3}$/.test(value) || Number(value) > 365)) return 'Gün sayısı 0 ile 365 arasında tam sayı olmalı';
  if (key === 'listing_expiry_days' && (!/^\d{1,3}$/.test(value) || Number(value) < 1 || Number(value) > 365)) return 'İlan süresi 1 ile 365 gün arasında olmalı';
  if (key === 'draw_timezone' && value.trim() !== '' && !/^[A-Za-z_]+\/[A-Za-z_\/+-]+$/.test(value.trim())) return 'Saat dilimi Bölge/Şehir biçiminde olmalı (ör. Europe/Istanbul)';
  if (key === 'commission_percent') {
    const n = Number(value.replace(',', '.'));
    if (!Number.isFinite(n) || n < 0 || n > 100) return 'Komisyon oranı 0 ile 100 arasında olmalı';
  }
  if ((key === 'home_banner_image_url' || key === 'home_logo_url') && value.trim() !== '' && !/^https:\/\/\S+$/i.test(value.trim())) {
    return 'Görsel adresi https:// ile başlamalı';
  }
  if (key === 'contact_email' && value.trim() !== '' && !/^\S+@\S+\.\S+$/.test(value.trim())) return 'Geçerli bir e-posta adresi girin';
  return null;
}

export default function AppSettingsScreen() {
  const { user } = useAuth();
  const [values, setValues] = useState<Settings>({ ...SETTING_DEFAULTS });
  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchSettings()
        .then(setValues)
        .catch((e) => Alert.alert('Ayarlar okunamadı', `${describeError(e)}\n\nsupabase/migrations/006_app_settings.sql çalıştırıldı mı?`))
        .finally(() => setLoading(false));
    }, [])
  );

  const save = async (section: SectionSpec) => {
    if (!user) return;
    const payload: Partial<Record<SettingKey, string>> = {};
    for (const field of section.fields) {
      const raw = field.kind === 'number' ? values[field.key].replace(',', '.').trim() : field.key.endsWith('_url') ? values[field.key].trim() : values[field.key];
      const problem = validate(field.key, raw);
      if (problem) {
        Alert.alert('Hatalı değer', problem);
        return;
      }
      payload[field.key] = raw;
    }
    setSavingSection(section.title);
    try {
      await saveSettings(payload, user.id);
      Alert.alert('Kaydedildi', `${section.title} güncellendi.`);
    } catch (e) {
      Alert.alert('Kaydedilemedi', `${describeError(e)}\n\nsupabase/migrations/006_app_settings.sql çalıştırıldı mı?`);
    } finally {
      setSavingSection(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Uygulama Ayarları" onBack={() => goBack('/dashboard')} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {loading && <Text style={styles.muted}>Yükleniyor...</Text>}
        {SECTIONS.map((section) => (
          <Card key={section.title} style={{ gap: spacing.md }}>
            <Text style={styles.title}>{section.title}</Text>
            {!!section.note && <Text style={styles.muted}>{section.note}</Text>}

            {section.fields.map((field) => (
              <View key={field.key} style={{ gap: 4 }}>
                {field.kind === 'image' ? (
                  <ImageField
                    label={field.label}
                    value={values[field.key]}
                    onChange={(url) => setValues({ ...values, [field.key]: url })}
                    folder={field.folder ?? 'banner'}
                    aspect={field.aspect ?? [3, 2]}
                    emptyHint={field.hint}
                  />
                ) : field.kind === 'switch' ? (
                  <View style={styles.switchRow}>
                    <Text style={styles.label}>{field.label}</Text>
                    <Switch
                      value={values[field.key] === '1'}
                      onValueChange={(on) => setValues({ ...values, [field.key]: on ? '1' : '0' })}
                      trackColor={{ false: colors.border, true: colors.orange }}
                      thumbColor={colors.white}
                    />
                  </View>
                ) : (
                  <>
                    <Text style={styles.label}>{field.label}</Text>
                    <TextInput
                      style={[styles.input, field.multiline && styles.textArea]}
                      value={values[field.key]}
                      onChangeText={(v) => setValues({ ...values, [field.key]: v })}
                      multiline={field.multiline}
                      keyboardType={field.kind === 'number' ? 'decimal-pad' : 'default'}
                      autoCapitalize="none"
                      placeholderTextColor={colors.textMuted}
                      placeholder={field.multiline ? 'Boş = yerleşik metin' : undefined}
                    />
                  </>
                )}
                {!!field.hint && field.kind !== 'image' && <Text style={styles.muted}>{field.hint}</Text>}
              </View>
            ))}

            <Button title="Kaydet" loading={savingSection === section.title} onPress={() => save(section)} />
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  title: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold' },
  muted: { color: colors.textMuted, fontSize: 12, lineHeight: 17, fontFamily: 'Inter-Regular' },
  label: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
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
  textArea: { minHeight: 110, paddingTop: spacing.md, textAlignVertical: 'top' },
});
