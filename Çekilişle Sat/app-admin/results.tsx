import React, { useCallback, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Draw, fetchRecentDraws } from '@/lib/draws';
import { fetchSettings } from '@/lib/settings';
import { colors, radius, spacing } from '@/constants/theme';
import { Button, Card, EmptyState, ScreenHeader, goBack } from '@/components/ui';

interface ReadyListing {
  id: string;
  title: string;
  total_tickets: number;
  draw_at: string | null;
}

const pad = (n: number) => String(n).padStart(2, '0');
// Telefonun yerel saatinde "GG.AA.YYYY SS:DD"
const toInput = (d: Date) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
function parseInput(text: string): Date | null {
  const m = text.trim().match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})\s+(\d{1,2})[:.](\d{2})$/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4]), Number(m[5]));
  if (Number.isNaN(d.getTime()) || d.getDate() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1) return null;
  return d;
}
const QUICK: { label: string; hours: number }[] = [
  { label: '+1 saat', hours: 1 },
  { label: '+6 saat', hours: 6 },
  { label: '+24 saat', hours: 24 },
  { label: '+3 gün', hours: 72 },
];

// Çekiliş sonuçları: biletleri tükenen ilanların çekiliş saatini yönetme (belirle / değiştir / beklet / hemen başlat)
// ve tamamlanan çekilişler. Kazananı her durumda sistem adil yöntemle seçer; elle kazanan seçimi yoktur.
export default function AdminResultsScreen() {
  const [ready, setReady] = useState<ReadyListing[]>([]);
  const [results, setResults] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [autoMode, setAutoMode] = useState(true);

  const load = useCallback(async () => {
    try {
      const [{ data: soldOut, error }, draws, settings] = await Promise.all([
        supabase.from('listings').select('id, title, total_tickets, draw_at').eq('status', 'sold_out').order('draw_at', { ascending: true, nullsFirst: true }),
        fetchRecentDraws(30),
        fetchSettings(),
      ]);
      if (error) throw error;
      setReady(soldOut ?? []);
      setResults(draws);
      setAutoMode(settings.draw_auto !== '0');
    } catch (e) {
      Alert.alert('Hata', describeError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const runDraw = (listing: ReadyListing) => {
    Alert.alert('Çekilişi Şimdi Başlat', `"${listing.title}" çekilişi hemen başlatılsın mı? Kazananı sistem adil yöntemle (mühürlü tohum + drand) bir iki dakika içinde belirler; elle seçim yapılmaz.`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Şimdi Başlat',
        onPress: async () => {
          setBusyId(listing.id);
          const { error } = await supabase.rpc('admin_start_draw_now', { p_listing_id: listing.id });
          setBusyId(null);
          if (error) {
            Alert.alert('Hata', `${describeError(error)}\n\nsupabase/migrations/011_automated_draws.sql çalıştırıldı mı?`);
            return;
          }
          await load();
          Alert.alert('Başlatıldı', 'Çekiliş saati şimdiye çekildi. Sistem bir iki dakika içinde çekilişi yapıp kazananı bildirecek.');
        },
      },
    ]);
  };

  const setDrawTime = async (listing: ReadyListing, when: Date | null) => {
    setBusyId(listing.id);
    const { error } = await supabase.rpc('admin_set_draw_time', { p_listing_id: listing.id, p_draw_at: when ? when.toISOString() : null });
    setBusyId(null);
    if (error) {
      Alert.alert('Hata', `${describeError(error)}\n\nsupabase/migrations/014_draw_mode.sql çalıştırıldı mı?`);
      return;
    }
    setInputs((prev) => ({ ...prev, [listing.id]: '' }));
    await load();
    Alert.alert(
      when ? 'Çekiliş saati belirlendi' : 'Çekiliş bekletiliyor',
      when
        ? `Çekiliş ${when.toLocaleString('tr-TR')} saatinde sistem tarafından otomatik yapılacak. Bilet sahiplerine ve satıcıya bildirim gönderildi.`
        : 'Çekiliş saati kaldırıldı; siz yeni saat belirleyene kadar çekiliş yapılmaz. Bilet sahiplerine ve satıcıya bildirim gönderildi.'
    );
  };

  const confirmTime = (listing: ReadyListing) => {
    const when = parseInput(inputs[listing.id] ?? '');
    if (!when) {
      Alert.alert('Hatalı tarih', 'Tarihi GG.AA.YYYY SS:DD biçiminde yazın. Örnek: 05.12.2026 20:30');
      return;
    }
    if (when.getTime() < Date.now()) {
      Alert.alert('Hatalı tarih', 'Çekiliş saati geçmişte olamaz. Hemen yapmak için "Çekilişi Şimdi Başlat" düğmesini kullanın.');
      return;
    }
    Alert.alert('Çekiliş saatini kaydet', `"${listing.title}" çekilişi ${when.toLocaleString('tr-TR')} saatinde yapılsın mı? Bilet sahiplerine ve satıcıya bildirim gider.`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Kaydet', onPress: () => setDrawTime(listing, when) },
    ]);
  };

  const holdDraw = (listing: ReadyListing) => {
    Alert.alert('Çekilişi beklet', `"${listing.title}" çekilişinin saati kaldırılsın mı? Siz yeni saat belirleyene kadar çekiliş yapılmaz.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Beklet', style: 'destructive', onPress: () => setDrawTime(listing, null) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Çekiliş Sonuçları" onBack={() => goBack('/dashboard')} />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {loading && <EmptyState text="Yükleniyor..." />}

        <View style={styles.modeBox}>
          <Text style={styles.modeTitle}>{autoMode ? 'Mod: OTOMATİK' : 'Mod: MANUEL'}</Text>
          <Text style={styles.modeText}>
            {autoMode
              ? 'Biletler tükenince çekiliş saatini sistem belirler, herkese duyurur ve o saatte çekilişi kendiliğinden yapıp kazananı açıklar. Gerekirse aşağıdan saati değiştirebilir, bekletebilir veya hemen başlatabilirsiniz.'
              : 'Biletleri tükenen çekilişlerin saatini siz belirlersiniz. Belirlediğiniz saatte çekilişi sistem otomatik ve adil yöntemle yapar.'}
          </Text>
          <TouchableOpacity onPress={() => router.push('/app-settings' as never)}>
            <Text style={styles.modeLink}>Modu değiştir (Uygulama Ayarları → Çekiliş zamanlaması) →</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Çekilişi Bekleyenler ({ready.length})</Text>
        {!loading && ready.length === 0 && <EmptyState text="Tüm biletleri satılıp çekilişi bekleyen ilan yok" />}
        {ready.map((l) => (
          <Card key={l.id} style={styles.card}>
            <Text style={styles.title}>{l.title}</Text>
            <Text style={styles.meta}>{l.total_tickets} bilet satıldı</Text>
            <Text style={[styles.meta, !l.draw_at && styles.warn]}>
              {l.draw_at ? `Çekiliş saati: ${new Date(l.draw_at).toLocaleString('tr-TR')} (otomatik yapılacak)` : 'Çekiliş saati belirlenmedi; siz saat verene kadar çekiliş yapılmaz'}
            </Text>

            <Text style={styles.label}>{l.draw_at ? 'Saati değiştir' : 'Çekiliş saatini belirle'}</Text>
            <View style={styles.row}>
              {QUICK.map((q) => (
                <TouchableOpacity
                  key={q.label}
                  style={styles.chip}
                  onPress={() => setInputs((prev) => ({ ...prev, [l.id]: toInput(new Date(Date.now() + q.hours * 3600000)) }))}
                >
                  <Text style={styles.chipText}>{q.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.input}
              value={inputs[l.id] ?? ''}
              onChangeText={(v) => setInputs((prev) => ({ ...prev, [l.id]: v }))}
              placeholder="GG.AA.YYYY SS:DD (ör. 05.12.2026 20:30)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numbers-and-punctuation"
            />
            <Button title="Saati Kaydet" loading={busyId === l.id} onPress={() => confirmTime(l)} />
            <View style={styles.row}>
              <Button title="Canlı İzle" variant="secondary" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/live-draw', params: { id: l.id } } as never)} />
              {!!l.draw_at && <Button title="Beklet" variant="secondary" style={{ flex: 1 }} onPress={() => holdDraw(l)} />}
            </View>
            <Button title="Çekilişi Şimdi Başlat" variant="secondary" loading={busyId === l.id} onPress={() => runDraw(l)} />
          </Card>
        ))}

        <Text style={styles.sectionTitle}>Tamamlananlar ({results.length})</Text>
        {results.map((r) => (
          <Card key={r.listingId} style={styles.card}>
            <Text style={styles.title}>{r.title}</Text>
            <Text style={styles.meta}>
              Kazanan: {r.winnerName}
              {r.ticketNumber !== null ? ` · Bilet #${r.ticketNumber}` : ''}
            </Text>
            <Text style={styles.meta}>{new Date(r.drawnAt).toLocaleString('tr-TR')}</Text>
            <Button title="Canlı Çekilişi ve Kanıtı Gör" variant="secondary" onPress={() => router.push({ pathname: '/live-draw', params: { id: r.listingId } } as never)} />
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  sectionTitle: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold', marginTop: spacing.sm },
  card: { gap: spacing.sm },
  title: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  meta: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Regular' },
  warn: { color: colors.orange, fontFamily: 'Inter-SemiBold' },
  label: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold', marginTop: spacing.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.navy },
  chipText: { color: colors.navy, fontSize: 12.5, fontFamily: 'Inter-SemiBold' },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    backgroundColor: colors.white,
  },
  modeBox: { backgroundColor: '#FFF4EA', borderWidth: 1, borderColor: colors.orange, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  modeTitle: { color: colors.navy, fontSize: 14, fontFamily: 'Inter-Bold' },
  modeText: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-Regular', lineHeight: 19 },
  modeLink: { color: colors.orange, fontSize: 13, fontFamily: 'Inter-SemiBold' },
});
