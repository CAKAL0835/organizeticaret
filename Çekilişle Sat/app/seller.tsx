import { currentLocale } from '@/lib/i18n';
import React, { useCallback, useMemo, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { fetchMyListings, Listing, ListingStatus } from '@/lib/listings';
import { useCurrency } from '@/contexts/CurrencyContext';
import { categoryImage } from '@/lib/categories';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Badge, EmptyState, ProgressBar, ScreenHeader, goBack } from '@/components/ui';

type Tab = 'mine' | 'pending';

const STATUS: Record<ListingStatus, { label: string; tone: 'orange' | 'navy' | 'success' | 'muted' }> = {
  pending: { label: 'İncelemede', tone: 'orange' },
  active: { label: 'Onaylandı', tone: 'success' },
  sold_out: { label: 'Biletler tükendi', tone: 'orange' },
  drawn: { label: 'Tamamlandı', tone: 'navy' },
  rejected: { label: 'Reddedildi', tone: 'muted' },
  cancelled: { label: 'İptal', tone: 'muted' },
};

// Satıcı paneli (referans 21): özet, İlanlarım ve Onay Bekleyenler.
export default function SellerScreen() {
  const { fmt } = useCurrency();
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('mine');
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setLoadError(null);
      fetchMyListings(user.id)
        .then(setListings)
        .catch((e) => setLoadError(describeError(e)))
        .finally(() => setLoading(false));
    }, [user])
  );

  const live = useMemo(() => listings.filter((l) => ['active', 'sold_out', 'drawn'].includes(l.status)), [listings]);
  const waiting = useMemo(() => listings.filter((l) => ['pending', 'rejected'].includes(l.status)), [listings]);
  const shown = tab === 'mine' ? live : waiting;

  const activeCount = listings.filter((l) => l.status === 'active').length;
  const totalSold = live.reduce((sum, l) => sum + l.tickets_sold, 0);
  const remaining = listings.filter((l) => l.status === 'active').reduce((sum, l) => sum + (l.total_tickets - l.tickets_sold), 0);
  const salesValue = live.reduce((sum, l) => sum + l.tickets_sold * l.ticket_price, 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        title="Satıcı Paneli"
        onBack={() => goBack('/(tabs)/profile')}
        right={
          <TouchableOpacity onPress={() => router.push('/create-lottery')} hitSlop={10} accessibilityLabel="Yeni ilan">
            <Plus size={24} color={colors.white} />
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.earnings}>
          <Text style={styles.earnLabel}>Satılan Biletlerin Değeri</Text>
          <Text style={styles.earnValue}>{fmt(salesValue)}</Text>
        </View>

        <View style={styles.stats}>
          <Stat label="Aktif İlanlar" value={activeCount} />
          <Stat label="Toplam Satış" value={totalSold} />
          <Stat label="Kalan Bilet" value={remaining} />
        </View>

        <View style={styles.tabs}>
          {(
            [
              ['mine', 'İlanlarım'],
              ['pending', 'Onay Bekleyenler'],
            ] as const
          ).map(([key, label]) => (
            <TouchableOpacity key={key} style={styles.tab} onPress={() => setTab(key)} activeOpacity={0.8}>
              <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>{label}</Text>
              <View style={[styles.tabLine, tab === key && styles.tabLineOn]} />
            </TouchableOpacity>
          ))}
        </View>

        {loading && <EmptyState text="Yükleniyor..." />}
        {!loading && loadError && <EmptyState text={loadError} />}
        {!loading && !loadError && shown.length === 0 && (
          <EmptyState text={tab === 'mine' ? 'Henüz yayında ilanınız yok' : 'Onay bekleyen ilanınız yok'} />
        )}

        {shown.map((l) => {
          const fallback = categoryImage(l.category);
          const s = STATUS[l.status];
          return (
            <TouchableOpacity key={l.id} style={styles.item} activeOpacity={0.9} onPress={() => router.push(`/lottery/${l.id}`)}>
              {l.images[0] ? (
                <Image source={{ uri: l.images[0] }} style={styles.itemImage} />
              ) : fallback ? (
                <Image source={fallback} style={styles.itemImage} resizeMode="contain" />
              ) : (
                <View style={[styles.itemImage, styles.fallback]} />
              )}
              <View style={styles.itemBody}>
                <Text style={styles.itemTitle} numberOfLines={1}>{l.title}</Text>
                <Text style={styles.count}>
                  {l.tickets_sold} <Text style={styles.countSub}>/ {l.total_tickets}</Text>
                </Text>
                <ProgressBar value={l.tickets_sold} max={l.total_tickets} height={6} />
                {l.status === 'rejected' && l.rejection_reason ? <Text style={styles.reason}>Neden: {l.rejection_reason}</Text> : null}
              </View>
              <Badge label={s.label} tone={s.tone} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value.toLocaleString(currentLocale())}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 40 },
  earnings: { backgroundColor: colors.navy, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.xs, ...shadow },
  earnLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontFamily: 'Inter-Regular' },
  earnValue: { color: colors.white, fontSize: 32, fontFamily: 'Inter-Bold' },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, alignItems: 'center', gap: 4, ...shadow },
  statLabel: { color: colors.textMuted, fontSize: 11, fontFamily: 'Inter-Regular' },
  statValue: { color: colors.navy, fontSize: 18, fontFamily: 'Inter-Bold' },
  tabs: { flexDirection: 'row', backgroundColor: colors.white, borderRadius: radius.md, paddingTop: spacing.sm },
  tab: { flex: 1, alignItems: 'center', gap: spacing.sm },
  tabText: { color: colors.textMuted, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  tabTextOn: { color: colors.navy },
  tabLine: { height: 3, width: '70%', borderRadius: 2, backgroundColor: 'transparent' },
  tabLineOn: { backgroundColor: colors.orange },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
  },
  itemImage: { width: 72, height: 72, borderRadius: radius.md },
  fallback: { backgroundColor: colors.border },
  itemBody: { flex: 1, gap: spacing.xs },
  itemTitle: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold' },
  count: { color: colors.orange, fontSize: 13, fontFamily: 'Inter-Bold' },
  countSub: { color: colors.textMuted, fontFamily: 'Inter-Regular' },
  reason: { color: colors.danger, fontSize: 12, fontFamily: 'Inter-Regular' },
});
