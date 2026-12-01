import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { Listing, ListingStatus } from '@/lib/listings';
import { formatUsd } from '@/lib/fx';
import { cancelListing, fetchAllListings } from '@/lib/admin-listings';
import { categoryLabel } from '@/lib/categories';
import { colors, radius, spacing } from '@/constants/theme';
import { Badge, Button, Card, EmptyState, ScreenHeader, goBack } from '@/components/ui';

const STATUS: Record<ListingStatus, { label: string; tone: 'orange' | 'navy' | 'success' | 'muted' }> = {
  pending: { label: 'Onay bekliyor', tone: 'orange' },
  active: { label: 'Yayında', tone: 'success' },
  rejected: { label: 'Reddedildi', tone: 'muted' },
  sold_out: { label: 'Biletler bitti', tone: 'navy' },
  drawn: { label: 'Çekiliş yapıldı', tone: 'navy' },
  cancelled: { label: 'İptal', tone: 'muted' },
};

const FILTERS: (ListingStatus | 'all')[] = ['all', 'pending', 'active', 'sold_out', 'drawn', 'rejected', 'cancelled'];

// Tüm ilanlar: durum süzgeci ve satılmamış ilanı yayından kaldırma.
export default function AllListingsScreen() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ListingStatus | 'all'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setListings(await fetchAllListings());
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

  const shown = useMemo(() => (filter === 'all' ? listings : listings.filter((l) => l.status === filter)), [listings, filter]);

  const cancel = (l: Listing) =>
    Alert.alert('İlanı iptal et', `"${l.title}" yayından kaldırılsın mı?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'İptal Et',
        style: 'destructive',
        onPress: async () => {
          setBusyId(l.id);
          try {
            await cancelListing(l.id);
            await load();
          } catch (e) {
            Alert.alert('Hata', describeError(e));
          } finally {
            setBusyId(null);
          }
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Tüm İlanlar" onBack={() => goBack('/dashboard')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chips}>
          {FILTERS.map((f) => (
            <TouchableOpacity key={f} onPress={() => setFilter(f)} style={[styles.chip, filter === f && styles.chipOn]}>
              <Text style={[styles.chipText, filter === f && styles.chipTextOn]}>{f === 'all' ? 'Tümü' : STATUS[f].label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {loading && <EmptyState text="Yükleniyor..." />}
        {!loading && shown.length === 0 && <EmptyState text="Bu durumda ilan yok" />}

        {shown.map((l) => (
          <Card key={l.id} style={{ gap: spacing.xs }}>
            <View style={styles.row}>
              <Badge label={STATUS[l.status].label} tone={STATUS[l.status].tone} />
              <Badge label={categoryLabel(l.category)} tone="navy" />
            </View>
            <Text style={styles.title}>{l.title}</Text>
            <Text style={styles.meta}>Satıcı: {l.seller_name}</Text>
            <Text style={styles.meta}>
              Bilet: {formatUsd(l.ticket_price)} · satılan {l.tickets_sold}/{l.total_tickets} · hedef {formatUsd(l.target_amount)}
            </Text>
            <View style={styles.cardActions}>
              <Button title="Düzenle" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/edit-listing', params: { id: l.id } } as never)} />
              {(l.status === 'active' || l.status === 'pending') && l.tickets_sold === 0 && (
                <Button title="İptal Et" variant="secondary" loading={busyId === l.id} onPress={() => cancel(l)} style={{ flex: 1 }} />
              )}
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  // Dikey kaydırma içindeki yatay liste kendi yüksekliğini aşmasın (aksi halde düğmeler ekranı dolduracak kadar uzar)
  chipScroll: { flexGrow: 0, flexShrink: 0 },
  chips: { gap: spacing.sm, paddingBottom: spacing.xs, alignItems: 'flex-start' },
  chip: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  chipOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  chipTextOn: { color: colors.white },
  row: { flexDirection: 'row', gap: spacing.sm },
  cardActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  title: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  meta: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Regular' },
});
