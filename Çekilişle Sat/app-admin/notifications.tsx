import React, { useEffect, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { colors, radius, spacing } from '@/constants/theme';
import { Button, Card, Chip, ScreenHeader, goBack } from '@/components/ui';

type Gender = '' | 'female' | 'male';
interface Opt {
  v: string;
  n: number;
}
interface Options {
  total: number;
  countries: Opt[];
  regions: Opt[];
  cities: Opt[];
  female: number;
  male: number;
}

// Bildirim gönder: tüm kullanıcılara ya da ülke / bölge / şehir / cinsiyet filtresiyle seçilen kitleye.
// Filtre boşsa herkese gider. Hedef kitle sayısı gönderilmeden önce gösterilir.
export default function NotificationsManagementScreen() {
  const { user } = useAuth();
  const [title, setTitle] = useState('Duyuru');
  const [message, setMessage] = useState('');
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [gender, setGender] = useState<Gender>('');
  const [audience, setAudience] = useState<number | null>(null);
  const [audienceError, setAudienceError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [options, setOptions] = useState<Options | null>(null);

  const filtered = !!(country.trim() || region.trim() || city.trim() || gender);
  const args = { p_country: country.trim() || null, p_region: region.trim() || null, p_city: city.trim() || null, p_gender: gender || null };

  // Kullanıcıların girdiği mevcut ülke / bölge / şehir değerleri (seçmeli liste için)
  useEffect(() => {
    supabase.rpc('admin_audience_options').then(({ data, error }) => {
      if (!error && data) setOptions(data as Options);
    });
  }, []);

  // Filtre değişince (kısa bir beklemeden sonra) hedef kitle sayısı yeniden hesaplanır.
  useEffect(() => {
    let active = true;
    setAudience(null);
    setAudienceError(null);
    const timer = setTimeout(async () => {
      const { data, error } = await supabase.rpc('admin_notification_audience', args);
      if (!active) return;
      if (error) setAudienceError(`${describeError(error)}\n\nsupabase/migrations/009_cart_draws_targeting.sql çalıştırıldı mı?`);
      else setAudience(Number(data));
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country, region, city, gender]);

  const targetText = filtered
    ? [country.trim().toUpperCase(), region.trim(), city.trim(), gender === 'female' ? 'kadın' : gender === 'male' ? 'erkek' : ''].filter(Boolean).join(' · ')
    : 'tüm kullanıcılar';

  const send = () => {
    if (!title.trim() || !message.trim()) {
      Alert.alert('Hata', 'Başlık ve metin boş olamaz');
      return;
    }
    if (filtered && audience === 0) {
      Alert.alert('Alıcı yok', 'Seçtiğiniz filtreye uyan kullanıcı yok.');
      return;
    }
    Alert.alert('Bildirim Gönder', `Bildirim ${audience !== null ? `${audience} kullanıcıya` : 'seçilen kitleye'} (${targetText}) gönderilecek. Emin misiniz?`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Gönder',
        onPress: async () => {
          setSending(true);
          // Filtre yoksa eski yol (herkese tek kayıt) kullanılır; filtreli gönderim sunucu işleviyle (009) yapılır.
          const { data, error } = filtered
            ? await supabase.rpc('admin_send_notification', { p_title: title.trim(), p_body: message.trim(), ...args })
            : await supabase.from('notifications').insert({ user_id: null, title: title.trim(), body: message.trim(), created_by: user?.id ?? null });
          setSending(false);
          if (error) {
            Alert.alert('Hata', describeError(error));
            return;
          }
          Alert.alert('Başarılı', filtered ? `Bildirim ${Number(data)} kullanıcıya gönderildi` : 'Bildirim tüm kullanıcılara gönderildi');
          setMessage('');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Bildirim Gönder" onBack={() => goBack('/dashboard')} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Card style={{ gap: spacing.md }}>
          <Text style={styles.label}>Başlık</Text>
          <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Duyuru" placeholderTextColor={colors.textMuted} />
          <Text style={styles.label}>Bildirim metni</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={message}
            onChangeText={setMessage}
            placeholder="Bildirim metnini yazın..."
            placeholderTextColor={colors.textMuted}
            multiline
          />
        </Card>

        <Card style={{ gap: spacing.md }}>
          <Text style={styles.section}>Hedef kitle</Text>
          <Text style={styles.muted}>Hiçbir filtre seçmezseniz bildirim herkese gider. Filtreler birlikte uygulanır (hepsine uyanlar alır).</Text>
          <Text style={styles.label}>Ülke kodu (2 harf, örn. TR, FR, NG)</Text>
          <TextInput style={styles.input} value={country} onChangeText={(v) => setCountry(v.toUpperCase().slice(0, 2))} autoCapitalize="characters" maxLength={2} placeholder="Boş = tüm ülkeler" placeholderTextColor={colors.textMuted} />
          {options && options.countries.length > 0 && (
            <View style={styles.chips}>
              {options.countries.map((o) => (
                <Chip key={o.v} label={`${o.v} (${o.n})`} active={country === o.v} onPress={() => setCountry(country === o.v ? '' : o.v)} />
              ))}
            </View>
          )}
          <Text style={styles.label}>Bölge / eyalet</Text>
          <TextInput style={styles.input} value={region} onChangeText={setRegion} placeholder="Boş = tümü" placeholderTextColor={colors.textMuted} />
          {options && options.regions.length > 0 && (
            <View style={styles.chips}>
              {options.regions.map((o) => (
                <Chip key={o.v} label={`${o.v} (${o.n})`} active={region.trim().toLowerCase() === o.v.toLowerCase()} onPress={() => setRegion(region.trim().toLowerCase() === o.v.toLowerCase() ? '' : o.v)} />
              ))}
            </View>
          )}
          <Text style={styles.label}>Şehir</Text>
          <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder="Boş = tümü (örn. Ankara)" placeholderTextColor={colors.textMuted} />
          {options && options.cities.length > 0 && (
            <View style={styles.chips}>
              {options.cities.map((o) => (
                <Chip key={o.v} label={`${o.v} (${o.n})`} active={city.trim().toLowerCase() === o.v.toLowerCase()} onPress={() => setCity(city.trim().toLowerCase() === o.v.toLowerCase() ? '' : o.v)} />
              ))}
            </View>
          )}
          <Text style={styles.label}>Cinsiyet</Text>
          <View style={styles.chips}>
            <Chip label="Hepsi" active={gender === ''} onPress={() => setGender('')} />
            <Chip label={options ? `Kadın (${options.female})` : 'Kadın'} active={gender === 'female'} onPress={() => setGender('female')} />
            <Chip label={options ? `Erkek (${options.male})` : 'Erkek'} active={gender === 'male'} onPress={() => setGender('male')} />
          </View>
          {options && (
            <Text style={[styles.muted, options.countries.length + options.cities.length + options.female + options.male === 0 && { color: colors.orange }]}>
              Toplam {options.total} kullanıcı. {options.countries.length + options.cities.length + options.female + options.male === 0
                ? 'Henüz hiçbiri ülke, şehir ya da cinsiyet bilgisini girmedi; filtreli gönderimde kimseye ulaşmaz. Kullanıcılar bunu uygulamada Profil > Hesap Bilgileri bölümünden girer.'
                : 'Yukarıdaki değerler kullanıcıların girdiği bilgilerdir (parantez içi kişi sayısı); dokunarak seçebilirsiniz.'}
            </Text>
          )}
          <Text style={styles.muted}>Ülke, şehir ve cinsiyet kullanıcıların hesap bilgilerinde kendilerinin girdiği isteğe bağlı alanlardır; doldurmayanlar filtreli bildirimleri almaz.</Text>
        </Card>

        <Text style={styles.section}>Önizleme</Text>
        <Card style={{ gap: spacing.xs }}>
          <Text style={styles.previewTitle}>{title || 'Başlık'}</Text>
          <Text style={styles.previewText}>{message || 'Bildirim metni burada görünecek...'}</Text>
          <View style={styles.audience}>
            <Users size={14} color={colors.textMuted} />
            <Text style={styles.audienceText}>
              Hedef: {targetText}
              {audience !== null ? ` · ${audience.toLocaleString('tr-TR')} kullanıcı` : audienceError ? '' : ' · hesaplanıyor...'}
            </Text>
          </View>
          {!!audienceError && filtered && <Text style={[styles.audienceText, { color: colors.danger }]}>{audienceError}</Text>}
        </Card>

        <Button title="Bildirimi Gönder" loading={sending} disabled={!message.trim() || (filtered && !!audienceError)} onPress={send} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  label: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-SemiBold' },
  section: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold' },
  muted: { color: colors.textMuted, fontSize: 12, lineHeight: 17, fontFamily: 'Inter-Regular' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 46,
    color: colors.text,
    fontSize: 15,
    fontFamily: 'Inter-Regular',
  },
  textArea: { height: 110, paddingTop: spacing.md, textAlignVertical: 'top' },
  previewTitle: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  previewText: { color: colors.textMuted, fontSize: 14, lineHeight: 20, fontFamily: 'Inter-Regular' },
  audience: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.xs },
  audienceText: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular', flexShrink: 1 },
});
