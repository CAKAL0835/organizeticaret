import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { Listing, fetchCompletedDraws, fetchPlannedDraws } from '@/lib/listings';
import { Draw, fetchRecentDraws } from '@/lib/draws';
import { formatUsd } from '@/lib/fx';
import { fetchSettings, SETTING_DEFAULTS, Settings } from '@/lib/settings';
import { drawScheduleText } from '@/lib/draw-schedule';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Badge, Button, EmptyState, ProgressBar, ScreenHeader, goBack } from '@/components/ui';

type Tab = 'planned' | 'completed';

const fmtDate = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('tr-TR');
};

// Çekiliş raporu: planlanan çekilişler (tarihe göre en yakından uzağa) ve yapılmış çekilişler (kazananla birlikte).
export default function DrawReportsScreen() {
  const [tab, setTab] = useState<Tab>('planned');
  const [planned, setPlanned] = useState<Listing[]>([]);
  const [completed, setCompleted] = useState<Listing[]>([]);
  const [draws, setDraws] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<Settings>({ ...SETTING_DEFAULTS });

  const load = useCallback(async () => {
    try {
      const [p, c, d] = await Promise.all([fetchPlannedDraws(), fetchCompletedDraws(), fetchRecentDraws(200)]);
      fetchSettings().then(setSettings).catch(() => {});
      setPlanned(p);
      setCompleted(c);
      setDraws(d);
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

  const winners = useMemo(() => new Map(draws.map((d) => [d.listingId, d])), [draws]);
  const list = tab === 'planned' ? planned : completed;
  const soldOutCount = planned.filter((l) => l.status === 'sold_out').length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Çekiliş Raporu" onBack={() => goBack('/dashboard')} />
      <View style={styles.tabs}>
        {(['planned', 'completed'] as Tab[]).map((t) => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabOn]} onPress={() => setTab(t)} activeOpacity={0.8}>
            <Text style={[styles.tabText, tab === t && styles.tabTextOn]} numberOfLines={1}>
              {t === 'planned' ? `Planlanan (${planned.length})` : `Yapılmış (${completed.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {tab === 'planned' && soldOutCount > 0 && (
          <TouchableOpacity style={styles.notice} onPress={() => router.push('/results' as never)}>
            <Text style={styles.noticeText}>{soldOutCount} çekilişin biletleri tükendi; çekilişi yapmak için dokunun →</Text>
          </TouchableOpacity>
        )}
        {loading && <EmptyState text="Yükleniyor..." />}
        {!loading && list.length === 0 && <EmptyState text={tab === 'planned' ? 'Planlanan çekiliş yok' : 'Henüz yapılmış çekiliş yok'} />}

        {list.map((l) => {
          const w = winners.get(l.id);
          const date = tab === 'planned' ? drawScheduleText(l, settings) : fmtDate(l.drawn_at);
          return (
            <View key={l.id} style={styles.card}>
              <View style={styles.row}>
                <Badge label={l.status === 'sold_out' ? 'Biletler tükendi' : l.status === 'drawn' ? 'Çekiliş yapıldı' : 'Yayında'} tone={l.status === 'active' ? 'success' : 'navy'} />
                <Badge label={date ? `${tab === 'planned' ? 'Çekiliş' : 'Yapıldı'}: ${date}` : 'Tarih belirlenmedi'} tone="muted" />
              </View>
              <Text style={styles.title}>{l.title}</Text>
              <Text style={styles.meta}>Satıcı: {l.seller_name}</Text>
              <Text style={styles.meta}>
                Bilet {formatUsd(l.ticket_price)} · satılan {l.tickets_sold.toLocaleString('tr-TR')}/{l.total_tickets.toLocaleString('tr-TR')} · satış {formatUsd(l.ticket_price * l.tickets_sold)}
              </Text>
              <ProgressBar value={l.tickets_sold} max={l.total_tickets} height={5} />
              {tab === 'completed' && (
                <Text style={styles.winner}>
                  Kazanan: {w ? `${w.winnerName}${w.ticketNumber ? ` (bilet #${w.ticketNumber})` : ''}` : '—'}
                </Text>
              )}
              <View style={styles.actions}>
                <Button title="Canlı İzle" variant="secondary" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/live-draw', params: { id: l.id } } as never)} />
                <Button title="Düzenle" variant="secondary" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/edit-listing', params: { id: l.id } } as never)} />
                {l.status === 'sold_out' && <Button title="Çekilişi Yap" style={{ flex: 1 }} onPress={() => router.push('/results' as never)} />}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  tabs: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', alignItems: 'center' },
  tabOn: { backgroundColor: colors.white, borderColor: colors.white },
  tabText: { color: colors.white, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  tabTextOn: { color: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  notice: { backgroundColor: '#FFF4EA', borderWidth: 1, borderColor: colors.orange, borderRadius: radius.md, padding: spacing.md },
  noticeText: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs, ...shadow },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  title: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  meta: { color: colors.textMuted, fontSize: 12.5, fontFamily: 'Inter-Regular' },
  winner: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
});
