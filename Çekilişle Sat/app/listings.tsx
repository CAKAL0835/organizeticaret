import React, { useCallback, useMemo, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { fetchPublicListings, Listing } from '@/lib/listings';
import { useFavorites } from '@/lib/favorites';
import { colors, radius, spacing } from '@/constants/theme';
import { EmptyState, ScreenHeader, goBack } from '@/components/ui';
import { ListingRow, remainingOf } from '@/components/listing-card';

type Tab = 'all' | 'popular' | 'soon';

const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'Tümü' },
  { key: 'popular', label: 'Popüler' },
  { key: 'soon', label: 'Yakında' },
];

// Tüm çekilişler (referans 10). Popüler: en çok satılan. Yakında: bitmeye en yakın olanlar.
export default function AllListingsScreen() {
  const [tab, setTab] = useState<Tab>('all');
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { ids: favIds, toggle: toggleFav } = useFavorites();

  useFocusEffect(
    useCallback(() => {
      setLoadError(null);
      fetchPublicListings()
        .then(setListings)
        .catch((e) => setLoadError(describeError(e)))
        .finally(() => setLoading(false));
    }, [])
  );

  const shown = useMemo(() => {
    if (tab === 'popular') return [...listings].sort((a, b) => b.tickets_sold - a.tickets_sold);
    if (tab === 'soon') return [...listings].filter((l) => l.status === 'active').sort((a, b) => remainingOf(a) - remainingOf(b));
    return listings;
  }, [listings, tab]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Tüm Çekilişler" onBack={() => goBack()} />

      <View style={styles.sheet}>
        <View style={styles.tabs}>
          {TABS.map((t) => {
            const on = tab === t.key;
            return (
              <TouchableOpacity key={t.key} style={styles.tab} onPress={() => setTab(t.key)} activeOpacity={0.8}>
                <Text style={[styles.tabText, on && styles.tabTextOn]}>{t.label}</Text>
                <View style={[styles.tabLine, on && styles.tabLineOn]} />
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {loading && <EmptyState text="Yükleniyor..." />}
          {!loading && loadError && <EmptyState text={loadError} />}
          {!loading && !loadError && shown.length === 0 && <EmptyState text="Henüz yayında çekiliş yok" />}
          {shown.map((l) => (
            <ListingRow key={l.id} listing={l} favorite={favIds.includes(l.id)} onToggleFavorite={() => toggleFav(l.id)} />
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  tabs: { flexDirection: 'row', backgroundColor: colors.white, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  tab: { flex: 1, alignItems: 'center', gap: spacing.sm },
  tabText: { color: colors.textMuted, fontSize: 15, fontFamily: 'Inter-SemiBold' },
  tabTextOn: { color: colors.orange },
  tabLine: { height: 3, width: '70%', borderRadius: 2, backgroundColor: 'transparent' },
  tabLineOn: { backgroundColor: colors.orange },
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 40 },
});
