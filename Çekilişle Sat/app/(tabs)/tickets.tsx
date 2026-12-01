import React, { useCallback, useMemo, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { fetchMyTickets, Ticket } from '@/lib/orders';
import { fetchMyWinIds } from '@/lib/draws';
import { fetchPublicListings, Listing } from '@/lib/listings';
import { categoryImage } from '@/lib/categories';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { ProgressBar, EmptyState } from '@/components/ui';

type Tab = 'active' | 'won';

// Biletlerim (referans 15): Aktif Çekilişler / Kazandıklarım.
export default function TicketsScreen() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('active');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [wins, setWins] = useState<string[]>([]);
  const [listings, setListings] = useState<Map<string, Listing>>(new Map());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setLoadError(null);
      Promise.all([fetchMyTickets(user.id), fetchPublicListings(), fetchMyWinIds(user.id)])
        .then(([t, all, w]) => {
          setTickets(t);
          setWins(w);
          setListings(new Map(all.map((l) => [l.id, l])));
        })
        .catch((e) => setLoadError(describeError(e)))
        .finally(() => setLoading(false));
    }, [user])
  );

  const rows = useMemo(() => {
    const counts = new Map<string, number>();
    tickets.forEach((t) => counts.set(t.listing_id, (counts.get(t.listing_id) ?? 0) + 1));
    const ids = tab === 'won' ? wins : Array.from(counts.keys());
    return ids
      .map((id) => ({ listing: listings.get(id) ?? null, id, count: counts.get(id) ?? 0 }))
      .filter((r) => (tab === 'won' ? true : r.listing?.status !== 'drawn'));
  }, [tickets, wins, listings, tab]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Biletlerim</Text>
      </View>

      <View style={styles.sheet}>
        <View style={styles.tabs}>
          {(
            [
              ['active', 'Aktif Çekilişler'],
              ['won', 'Kazandıklarım'],
            ] as const
          ).map(([key, label]) => (
            <TouchableOpacity key={key} style={styles.tab} onPress={() => setTab(key)} activeOpacity={0.8}>
              <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>{label}</Text>
              <View style={[styles.tabLine, tab === key && styles.tabLineOn]} />
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {!user && <EmptyState text="Biletlerinizi görmek için giriş yapın" />}
          {user && loading && <EmptyState text="Yükleniyor..." />}
          {user && !loading && loadError && <EmptyState text={loadError} />}
          {user && !loading && !loadError && rows.length === 0 && (
            <EmptyState text={tab === 'active' ? 'Henüz aktif biletiniz yok' : 'Henüz kazandığınız bir çekiliş yok'} />
          )}

          {rows.map(({ listing, id, count }) => {
            const fallback = listing ? categoryImage(listing.category) : undefined;
            return (
              <TouchableOpacity key={id} style={styles.card} activeOpacity={0.9} onPress={() => router.push(`/my-ticket/${id}`)}>
                {listing?.images[0] ? (
                  <Image source={{ uri: listing.images[0] }} style={styles.image} />
                ) : fallback ? (
                  <Image source={fallback} style={styles.image} resizeMode="contain" />
                ) : (
                  <View style={[styles.image, styles.fallback]} />
                )}
                <View style={styles.info}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{listing?.title ?? 'Silinmiş çekiliş'}</Text>
                  {listing && (
                    <Text style={styles.count}>
                      {listing.tickets_sold} <Text style={styles.countSub}>/ {listing.total_tickets}</Text>
                    </Text>
                  )}
                  {listing && <ProgressBar value={listing.tickets_sold} max={listing.total_tickets} height={6} />}
                  {tab === 'active' && <Text style={styles.sub}>{count} biletiniz var</Text>}
                </View>
                <ChevronRight size={20} color={colors.blue} />
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  header: { backgroundColor: colors.navy, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  title: { color: colors.white, fontSize: 22, fontFamily: 'Inter-Bold' },
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    overflow: 'hidden',
  },
  tabs: { flexDirection: 'row', backgroundColor: colors.white, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  tab: { flex: 1, alignItems: 'center', gap: spacing.sm },
  tabText: { color: colors.textMuted, fontSize: 15, fontFamily: 'Inter-SemiBold' },
  tabTextOn: { color: colors.orange },
  tabLine: { height: 3, width: '70%', borderRadius: 2, backgroundColor: 'transparent' },
  tabLineOn: { backgroundColor: colors.orange },
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: 40 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
  },
  image: { width: 88, height: 88, borderRadius: radius.md },
  fallback: { backgroundColor: colors.border },
  info: { flex: 1, gap: spacing.xs },
  cardTitle: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold' },
  count: { color: colors.orange, fontSize: 14, fontFamily: 'Inter-Bold' },
  countSub: { color: colors.textMuted, fontFamily: 'Inter-Regular' },
  sub: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
});
