import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, ImageStyle, StyleProp } from 'react-native';
import { router } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { Listing } from '@/lib/listings';
import { useCurrency } from '@/contexts/CurrencyContext';
import { categoryImage } from '@/lib/categories';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { ProgressBar, Badge } from '@/components/ui';

const { width } = Dimensions.get('window');
const FEATURED_WIDTH = Math.min(width * 0.7, 280);


export function remainingOf(l: Listing) {
  return l.total_tickets - l.tickets_sold;
}

function ListingImage({ listing, style }: { listing: Listing; style: StyleProp<ImageStyle> }) {
  const uri = listing.images[0];
  const fallback = categoryImage(listing.category);
  if (uri) return <Image source={{ uri }} style={style} />;
  if (fallback) return <Image source={fallback} style={style} resizeMode="contain" />;
  return <View style={[style, styles.fallback]} />;
}

export function FeaturedCard({ listing }: { listing: Listing }) {
  const { fmt } = useCurrency();
  const percent = listing.total_tickets > 0 ? Math.round((listing.tickets_sold / listing.total_tickets) * 100) : 0;
  return (
    <TouchableOpacity style={styles.featured} activeOpacity={0.9} onPress={() => router.push(`/lottery/${listing.id}`)}>
      <ListingImage listing={listing} style={styles.featuredImage} />
      <View style={styles.featuredBody}>
        <View style={styles.rowBetween}>
          <Text style={styles.title} numberOfLines={1}>{listing.title}</Text>
          <View style={styles.pill}>
            <Text style={styles.pillText}>%{percent}</Text>
          </View>
        </View>
        <Text style={styles.price}>
          {fmt(listing.ticket_price)} <Text style={styles.priceSub}>/ bilet</Text>
        </Text>
        <ProgressBar value={listing.tickets_sold} max={listing.total_tickets} height={6} />
        <Text style={styles.sub}>{remainingOf(listing)} bilet kaldı</Text>
      </View>
    </TouchableOpacity>
  );
}

// Ana sayfadaki "Öne Çıkan Çekilişler": küçük kare görselli kart; üç tanesi bir satıra sığar.
export function FeaturedTile({ listing }: { listing: Listing }) {
  const { fmt } = useCurrency();
  const percent = listing.total_tickets > 0 ? Math.round((listing.tickets_sold / listing.total_tickets) * 100) : 0;
  return (
    <TouchableOpacity style={styles.tile} activeOpacity={0.9} onPress={() => router.push(`/lottery/${listing.id}`)}>
      <View>
        <ListingImage listing={listing} style={styles.tileImage} />
        <View style={[styles.pill, styles.tilePill]}>
          <Text style={styles.pillText}>%{percent}</Text>
        </View>
      </View>
      <View style={styles.tileBody}>
        <Text style={styles.tileTitle} numberOfLines={1} maxFontSizeMultiplier={1.1}>{listing.title}</Text>
        <Text style={styles.tilePrice} numberOfLines={1} maxFontSizeMultiplier={1.1}>{fmt(listing.ticket_price)}</Text>
        <ProgressBar value={listing.tickets_sold} max={listing.total_tickets} height={4} />
      </View>
    </TouchableOpacity>
  );
}

export function ListingRow({
  listing,
  favorite,
  onToggleFavorite,
}: {
  listing: Listing;
  favorite?: boolean;
  onToggleFavorite?: () => void;
}) {
  const { fmt } = useCurrency();
  return (
    <TouchableOpacity style={styles.row} activeOpacity={0.9} onPress={() => router.push(`/lottery/${listing.id}`)}>
      <ListingImage listing={listing} style={styles.rowImage} />
      <View style={styles.rowBody}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: spacing.xs }}>
            {listing.status === 'drawn' && <Badge label="Tamamlandı" tone="navy" />}
            {listing.status === 'sold_out' && <Badge label="Biletler tükendi" tone="muted" />}
            <Text style={styles.title} numberOfLines={2}>{listing.title}</Text>
          </View>
          {onToggleFavorite && (
            <TouchableOpacity onPress={onToggleFavorite} hitSlop={8} accessibilityLabel="Favorilere ekle">
              <Heart size={20} color={favorite ? colors.orange : colors.textMuted} fill={favorite ? colors.orange : 'transparent'} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.price}>
          {fmt(listing.ticket_price)} <Text style={styles.priceSub}>/ bilet</Text>
        </Text>
        <ProgressBar value={listing.tickets_sold} max={listing.total_tickets} height={6} />
        <Text style={styles.sub}>
          {listing.tickets_sold} / {listing.total_tickets} bilet
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  featured: {
    width: FEATURED_WIDTH,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow,
  },
  featuredImage: { width: '100%', height: 140 },
  featuredBody: { padding: spacing.md, gap: spacing.sm },
  tile: { flexBasis: '31%', flexGrow: 1, maxWidth: '33%', backgroundColor: colors.white, borderRadius: radius.md, overflow: 'hidden', ...shadow },
  tileImage: { width: '100%', aspectRatio: 1 },
  tilePill: { position: 'absolute', top: 6, right: 6, paddingHorizontal: 6 },
  tileBody: { padding: spacing.sm, gap: 4 },
  tileTitle: { color: colors.navy, fontSize: 12, fontFamily: 'Inter-Bold' },
  tilePrice: { color: colors.orange, fontSize: 12, fontFamily: 'Inter-Bold' },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
  },
  rowImage: { width: 104, height: 104, borderRadius: radius.md },
  rowBody: { flex: 1, gap: spacing.sm, justifyContent: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  fallback: { backgroundColor: colors.border },
  title: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold' },
  price: { color: colors.orange, fontSize: 15, fontFamily: 'Inter-Bold' },
  priceSub: { color: colors.orange, fontSize: 13, fontFamily: 'Inter-Regular' },
  sub: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  pill: { backgroundColor: colors.orange, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  pillText: { color: colors.white, fontSize: 12, fontFamily: 'Inter-Bold' },
});
