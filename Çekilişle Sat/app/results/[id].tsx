import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Trophy, ChevronRight } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { Draw, fetchDraw, fetchRecentDraws } from '@/lib/draws';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Button, EmptyState, ScreenHeader, goBack } from '@/components/ui';

// Çekiliş sonuçları (referans 17): kazanan ve diğer son çekiliş kazananları.
export default function ResultsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [draw, setDraw] = useState<Draw | null>(null);
  const [others, setOthers] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchDraw(String(id)), fetchRecentDraws(10)])
      .then(([d, recent]) => {
        setDraw(d);
        setOthers(recent.filter((r) => r.listingId !== id));
      })
      .catch(() => setDraw(null))
      .finally(() => setLoading(false));
  }, [id]);

  const iWon = !!draw && draw.winnerId === user?.id;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Çekiliş Sonuçları" onBack={() => goBack('/(tabs)/tickets')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading && <ActivityIndicator color={colors.navy} style={{ marginTop: spacing.xl }} />}
        {!loading && !draw && <EmptyState text="Bu çekiliş henüz sonuçlanmadı" />}

        {draw && (
          <View style={styles.hero}>
            <View style={styles.trophy}>
              <Trophy size={44} color={colors.white} />
            </View>
            <Text style={styles.congrats}>{iWon ? 'Tebrikler!' : 'Çekiliş sonuçlandı'}</Text>
            <Text style={styles.winTitle}>{iWon ? `${draw.title} kazandın!` : `${draw.title} kazananı: ${draw.winnerName}`}</Text>
            {draw.ticketNumber !== null && (
              <View style={styles.ticketPill}>
                <Text style={styles.ticketPillText}>Kazanan bilet #{draw.ticketNumber}</Text>
              </View>
            )}
            <Text style={styles.note}>{iWon ? 'Satıcı ile en kısa sürede iletişime geçilecektir.' : 'Kazanan kişi ile en kısa sürede iletişime geçilecektir.'}</Text>
            <Button title="Çekilişi İzle ve Doğrula" variant="secondary" onPress={() => router.push(`/live-draw/${draw.listingId}` as never)} />
          </View>
        )}

        {others.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Diğer Kazananlar</Text>
            {others.map((o) => (
              <TouchableOpacity key={o.listingId} style={styles.item} onPress={() => router.push(`/results/${o.listingId}`)} activeOpacity={0.85}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{o.winnerName.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle} numberOfLines={1}>{o.title}</Text>
                  <Text style={styles.muted}>{o.winnerName}</Text>
                </View>
                <ChevronRight size={18} color={colors.blue} />
              </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  trophy: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  congrats: { color: colors.navy, fontSize: 28, fontFamily: 'Inter-Bold', marginTop: spacing.sm },
  winTitle: { color: colors.navy, fontSize: 18, fontFamily: 'Inter-SemiBold', textAlign: 'center' },
  ticketPill: { backgroundColor: colors.orange, borderRadius: radius.pill, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  ticketPillText: { color: colors.white, fontSize: 14, fontFamily: 'Inter-Bold' },
  note: { color: colors.blue, fontSize: 13, textAlign: 'center', fontFamily: 'Inter-Regular', marginTop: spacing.sm },
  sectionTitle: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold', marginTop: spacing.md },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontSize: 18, fontFamily: 'Inter-Bold' },
  itemTitle: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold' },
  muted: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
});
