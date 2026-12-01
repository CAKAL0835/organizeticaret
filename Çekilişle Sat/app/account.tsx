import React, { useEffect, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing } from '@/constants/theme';
import { Button, Card, Chip, ProgressBar, ScreenHeader, goBack } from '@/components/ui';
import { useCurrency } from '@/contexts/CurrencyContext';

// Hesap bilgileri: kişisel bilgileri görüntüleme ve düzenleme.
export default function AccountScreen() {
  const { profile, user, refreshProfile } = useAuth();
  const money = useCurrency();
  const [form, setForm] = useState({ name: '', phone: '', address: '', country: '', region: '', city: '', gender: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile)
      setForm({
        name: profile.full_name ?? '',
        phone: profile.phone ?? '',
        address: profile.address ?? '',
        country: profile.country ?? money.country ?? '', // boşsa IP ile algılanan ülke önerilir; kaydedilince profile yazılır
        region: profile.region ?? '',
        city: profile.city ?? '',
        gender: profile.gender ?? '',
      });
  }, [profile, money.country]);

  const completion = Math.round(
    ([form.name, profile?.email ?? '', form.phone, form.address].filter((v) => v.trim()).length / 4) * 100
  );

  const save = async () => {
    if (!user) return;
    if (!form.name.trim()) {
      Alert.alert('Eksik bilgi', 'Ad soyad boş bırakılamaz');
      return;
    }
    const country = form.country.trim().toUpperCase();
    if (country && !/^[A-Z]{2}$/.test(country)) {
      Alert.alert('Hatalı ülke kodu', 'Ülke kodu 2 harf olmalı (örn. TR, FR, NG)');
      return;
    }
    setSaving(true);
    const basic = { full_name: form.name.trim(), phone: form.phone.trim() || null, address: form.address.trim() || null };
    let { error } = await supabase
      .from('profiles')
      .update({ ...basic, country: country || null, region: form.region.trim() || null, city: form.city.trim() || null, gender: form.gender || null })
      .eq('id', user.id);
    // Ülke/şehir/cinsiyet sütunları (migration 009) henüz yoksa, temel bilgiler yine kaydedilir.
    if (error && /country|region|city|gender|column/i.test(error.message ?? '')) {
      ({ error } = await supabase.from('profiles').update(basic).eq('id', user.id));
    }
    setSaving(false);
    if (error) {
      Alert.alert('Hata', describeError(error));
      return;
    }
    await refreshProfile();
    Alert.alert('Kaydedildi', 'Bilgileriniz güncellendi');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Hesap Bilgileri" onBack={() => goBack('/(tabs)/profile')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card style={{ gap: spacing.sm }}>
          <Text style={styles.muted}>Profil tamamlanma: %{completion}</Text>
          <ProgressBar value={completion} max={100} height={6} />
        </Card>

        <Card style={{ gap: spacing.md }}>
          <Labeled label="Ad Soyad" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} />
          <Labeled label="E-posta" value={profile?.email ?? ''} editable={false} />
          <Labeled label="Telefon" value={form.phone} keyboardType="phone-pad" onChangeText={(v) => setForm({ ...form, phone: v })} />
          <Labeled label="Adres" value={form.address} multiline onChangeText={(v) => setForm({ ...form, address: v })} />
          <Labeled label="Ülke kodu (örn. TR, FR, NG)" value={form.country} maxLength={2} autoCapitalize="characters" onChangeText={(v) => setForm({ ...form, country: v })} />
          <Labeled label="Bölge / eyalet" value={form.region} onChangeText={(v) => setForm({ ...form, region: v })} />
          <Labeled label="Şehir" value={form.city} onChangeText={(v) => setForm({ ...form, city: v })} />
          <Text style={styles.label}>Cinsiyet</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Chip label="Kadın" active={form.gender === 'female'} onPress={() => setForm({ ...form, gender: form.gender === 'female' ? '' : 'female' })} />
            <Chip label="Erkek" active={form.gender === 'male'} onPress={() => setForm({ ...form, gender: form.gender === 'male' ? '' : 'male' })} />
            <Chip label="Belirtmek istemiyorum" active={form.gender === 'other'} onPress={() => setForm({ ...form, gender: form.gender === 'other' ? '' : 'other' })} />
          </View>
          <Text style={styles.muted}>Ülke, şehir ve cinsiyet isteğe bağlıdır; yalnızca size uygun duyuruları göndermek için kullanılır ve başkalarına gösterilmez.</Text>
          <Button title="Kaydet" loading={saving} onPress={save} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function Labeled({ label, multiline, editable = true, ...props }: React.ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, !editable && styles.readOnly, multiline && { height: 80, textAlignVertical: 'top', paddingTop: spacing.md }]}
        editable={editable}
        multiline={multiline}
        placeholderTextColor={colors.textMuted}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  muted: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  label: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-SemiBold' },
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
  readOnly: { color: colors.textMuted },
});
