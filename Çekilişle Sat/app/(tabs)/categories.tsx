import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { fetchPublicListings, Listing } from '@/lib/listings';
import { CATEGORIES } from '@/lib/categories';
import { useFavorites } from '@/lib/favorites';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { EmptyState } from '@/components/ui';
import { ListingRow } from '@/components/listing-card';

const { width } = Dimensions.get('window');
const TILE = (width - spacing.lg * 2 - spacing.md) / 2;

// Kategoriler (referans 09): 2 sütunlu görsel ızgara. Bir kategoriye dokunulunca altında o kategorinin çekilişleri listelenir.
export default function CategoriesScreen() {
  const params = useLocalSearchParams<{ key?: string }>();
  const [selected, setSelected] = useState<string | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { ids: favIds, toggle: toggleFav } = useFavorites();

  useEffect(() => {
    if (params.key) setSelected(params.key);
  }, [params.key]);

  useFocusEffect(
    useCallback(() => {
      setLoadError(null);
      fetchPublicListings()
        .then(setListings)
        .catch((e) => setLoadError(describeError(e)))
        .finally(() => setLoading(false));
    }, [])
  );

  // Her kategorideki yayındaki çekiliş sayısı (gerçek veri; henüz ilan yoksa 0)
  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    listings.forEach((l) => (map[l.category] = (map[l.category] ?? 0) + 1));
    return map;
  }, [listings]);

  const shown = useMemo(
    () => (selected ? listings.filter((l) => l.category === selected) : []),
    [listings, selected]
  );
  const selectedLabel = CATEGORIES.find((c) => c.key === selected)?.label;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Kategoriler</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {CATEGORIES.map(({ key, label, Icon, image }) => {
            const on = selected === key;
            return (
              <TouchableOpacity
                key={key}
                onPress={() => setSelected(on ? null : key)}
                activeOpacity={0.85}
                style={[styles.tile, on && styles.tileOn]}>
                <View style={styles.tileArt}>
                  {image ? (
                    <Image source={image} style={styles.tileImage} resizeMode="contain" />
                  ) : (
                    <Icon size={44} color={colors.navy} />
                  )}
                </View>
                <Text style={styles.tileLabel} numberOfLines={1}>{label}</Text>
                <Text style={styles.tileCount}>{loading ? "…" : counts[key] ?? 0} çekiliş</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {selected && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{selectedLabel} çekilişleri</Text>
            {loading && <EmptyState text="Yükleniyor..." />}
            {!loading && loadError && <EmptyState text={loadError} />}
            {!loading && !loadError && shown.length === 0 && <EmptyState text="Bu kategoride çekiliş yok" />}
            {shown.map((l) => (
              <ListingRow key={l.id} listing={l} favorite={favIds.includes(l.id)} onToggleFavorite={() => toggleFav(l.id)} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  header: { backgroundColor: colors.navy, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  title: { color: colors.white, fontSize: 22, fontFamily: 'Inter-Bold' },
  scroll: { backgroundColor: colors.surface, paddingBottom: 32, minHeight: '100%' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, padding: spacing.lg },
  tile: {
    width: TILE,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...shadow,
  },
  tileOn: { borderColor: colors.orange },
  tileArt: { height: 100, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderRadius: radius.md },
  tileImage: { width: '90%', height: 92 },
  tileLabel: { color: colors.navy, fontSize: 14, fontFamily: 'Inter-Bold', paddingHorizontal: spacing.xs },
  tileCount: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular', paddingHorizontal: spacing.xs, marginTop: -spacing.xs },
  section: { paddingHorizontal: spacing.lg, gap: spacing.md },
  sectionTitle: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold' },
});
