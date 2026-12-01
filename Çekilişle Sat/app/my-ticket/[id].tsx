import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { fetchListing, Listing } from '@/lib/listings';
import { fetchMyTickets, Ticket } from '@/lib/orders';
import { categoryImage, categoryLabel } from '@/lib/categories';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Badge, Button, Card, ProgressBar, ScreenHeader, goBack } from '@/components/ui';

// Çekiliş detayı (Biletlerim) — referans 16: çekilişteki ilerleme ve kullanıcının bilet numaraları.
export default function MyTicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [mine, setMine] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNumbers, setShowNumbers] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([fetchListing(String(id)), fetchMyTickets(user.id)])
      .then(([l, t]) => {
        setListing(l);
        setMine(t.filter((x) => x.listing_id === id));
      })
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id, user]);

  if (loading || !listing) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScreenHeader title="Biletlerim" onBack={() => goBack('/(tabs)/tickets')} />
        <View style={styles.center}>{loading ? <ActivityIndicator color={colors.navy} /> : <Text style={styles.muted}>Çekiliş bulunamadı</Text>}</View>
      </SafeAreaView>
    );
  }

  const fallback = categoryImage(listing.category);
  const drawn = listing.status === 'drawn';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Çekiliş Detayı" onBack={() => goBack('/(tabs)/tickets')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {listing.images[0] ? (
          <Image source={{ uri: listing.images[0] }} style={styles.image} />
        ) : fallback ? (
          <Image source={fallback} style={styles.image} resizeMode="contain" />
        ) : (
          <View style={[styles.image, styles.fallback]} />
        )}

        <View style={styles.row}>
          <Badge label={categoryLabel(listing.category)} tone="navy" />
          {drawn && <Badge label="Çekiliş tamamlandı" tone="success" />}
        </View>
        <Text style={styles.title}>{listing.title}</Text>
        <ProgressBar value={listing.tickets_sold} max={listing.total_tickets} height={8} />
        <Text style={styles.count}>
          {listing.tickets_sold} <Text style={styles.countSub}>/ {listing.total_tickets} bilet</Text>
        </Text>

        <Card style={{ gap: spacing.sm }}>
          <TouchableOpacity style={styles.ticketsHead} onPress={() => setShowNumbers((v) => !v)} activeOpacity={0.8}>
            <View>
              <Text style={styles.cardTitle}>Biletlerim</Text>
              <Text style={styles.muted}>{mine.length} bilet</Text>
            </View>
            {showNumbers ? <ChevronUp size={20} color={colors.navy} /> : <ChevronDown size={20} color={colors.navy} />}
          </TouchableOpacity>
          {showNumbers && (
            <View style={styles.numbers}>
              {mine.map((t) => (
                <View key={t.id} style={styles.number}>
                  <Text style={styles.numberText}>#{t.ticket_number}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>

        <Button title="Çekiliş Detayını Gör" variant="secondary" onPress={() => router.push(`/lottery/${listing.id}`)} />
        {drawn && <Button title="Sonuçları Gör" onPress={() => router.push(`/results/${listing.id}`)} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  center: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  image: { width: '100%', height: 220, borderRadius: radius.lg },
  fallback: { backgroundColor: colors.border },
  row: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  title: { color: colors.navy, fontSize: 22, fontFamily: 'Inter-Bold' },
  count: { color: colors.orange, fontSize: 15, fontFamily: 'Inter-Bold' },
  countSub: { color: colors.textMuted, fontFamily: 'Inter-Regular' },
  muted: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  cardTitle: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  ticketsHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  numbers: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
  number: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    ...shadow,
  },
  numberText: { color: colors.navy, fontSize: 12, fontFamily: 'Inter-SemiBold' },
});
