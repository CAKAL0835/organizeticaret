import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Minus, Plus, ShoppingCart } from 'lucide-react-native';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { Listing, fetchCompletedDraws, fetchPlannedDraws } from '@/lib/listings';
import { categoryImage } from '@/lib/categories';
import { useCart } from '@/lib/cart';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useAppSettings } from '@/contexts/SettingsContext';
import { currentLocale } from '@/lib/i18n';
import { drawScheduleText } from '@/lib/draw-schedule';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Badge, Button, EmptyState, ProgressBar, ScreenHeader, goBack } from '@/components/ui';

type Tab = 'planned' | 'completed';

const formatDate = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString(currentLocale());
};

// Çekiliş raporu: planlanan çekilişler (tarihe göre en yakından uzağa; yanında bilet seçip sepete ekleme) ve yapılmış çekilişler.
export default function DrawsScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === 'completed' ? 'completed' : 'planned');
  const [planned, setPlanned] = useState<Listing[]>([]);
  const [completed, setCompleted] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState<Record<string, number>>({});
  const { fmt } = useCurrency();
  const { maxTicketsPerOrder, settings } = useAppSettings();
  const cart = useCart();

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([fetchPlannedDraws(), fetchCompletedDraws()]);
      setPlanned(p);
      setCompleted(c);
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

  const remaining = (l: Listing) => l.total_tickets - l.tickets_sold;
  const getQty = (l: Listing) => qty[l.id] ?? 1;
  const setQtySafe = (l: Listing, n: number) => {
    const max = Math.max(1, Math.min(remaining(l), maxTicketsPerOrder));
    setQty((q) => ({ ...q, [l.id]: Math.max(1, Math.min(max, Number.isFinite(n) ? n : 1)) }));
  };

  const addToCart = (l: Listing) => {
    const n = getQty(l);
    if (!cart.add(l.id, n)) return Alert.alert('Sepet dolu', 'Sepete en fazla 20 farklı çekiliş ekleyebilirsiniz.');
    Alert.alert('Sepete eklendi', `${l.title}: ${n} bilet`, [
      { text: 'Devam et', style: 'cancel' },
      { text: 'Sepete git', onPress: () => router.push('/cart' as never) },
    ]);
  };

  const list = tab === 'planned' ? planned : completed;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        title="Çekiliş Raporu"
        onBack={() => goBack('/(tabs)')}
        right={
          <TouchableOpacity onPress={() => router.push('/cart' as never)} hitSlop={10} accessibilityLabel="Sepet">
            <View>
              <ShoppingCart size={22} color={colors.white} />
              {cart.lines > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cart.lines}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        }
      />

      <View style={styles.tabs}>
        {(['planned', 'completed'] as Tab[]).map((t) => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabOn]} onPress={() => setTab(t)} activeOpacity={0.8}>
            <Text style={[styles.tabText, tab === t && styles.tabTextOn]} numberOfLines={1}>
              {t === 'planned' ? 'Planlanan Çekilişler' : 'Yapılmış Çekilişler'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {loading && <EmptyState text="Yükleniyor..." />}
        {!loading && list.length === 0 && <EmptyState text={tab === 'planned' ? 'Planlanan çekiliş yok' : 'Henüz yapılmış çekiliş yok'} />}

        {list.map((l) => {
          const uri = l.images[0];
          const fallback = categoryImage(l.category);
          const date = tab === 'planned' ? drawScheduleText(l, settings) : formatDate(l.drawn_at);
          const canBuy = tab === 'planned' && l.status === 'active' && remaining(l) > 0;
          return (
            <View key={l.id} style={styles.card}>
              <TouchableOpacity style={styles.top} activeOpacity={0.85} onPress={() => router.push(tab === 'completed' ? `/results/${l.id}` : `/lottery/${l.id}`)}>
                {uri ? (
                  <Image source={{ uri }} style={styles.image} />
                ) : fallback ? (
                  <Image source={fallback} style={styles.image} resizeMode="contain" />
                ) : (
                  <View style={[styles.image, { backgroundColor: colors.border }]} />
                )}
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={styles.title} numberOfLines={2}>{l.title}</Text>
                  <Text style={styles.date}>
                    {tab === 'planned' ? 'Otomatik çekiliş: ' : 'Çekiliş yapıldı: '}
                    {date ?? 'belirlenmedi'}
                  </Text>
                  <Text style={styles.price}>{fmt(l.ticket_price)} / bilet</Text>
                  <ProgressBar value={l.tickets_sold} max={l.total_tickets} height={5} />
                  <Text style={styles.meta}>
                    {l.tickets_sold.toLocaleString(currentLocale())} / {l.total_tickets.toLocaleString(currentLocale())} bilet
                  </Text>
                </View>
              </TouchableOpacity>

              {tab === 'planned' && l.status === 'sold_out' && (
                <View style={{ gap: spacing.sm }}>
                  <Badge label="Biletler tükendi" tone="muted" />
                  <Button title="Canlı Çekilişi İzle" variant="secondary" onPress={() => router.push(`/live-draw/${l.id}` as never)} />
                </View>
              )}

              {canBuy && (
                <View style={styles.buyRow}>
                  <TouchableOpacity style={styles.stepBtn} onPress={() => setQtySafe(l, getQty(l) - 1)} accessibilityLabel="Azalt">
                    <Minus size={16} color={colors.navy} />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.qtyInput}
                    value={String(getQty(l))}
                    keyboardType="number-pad"
                    selectTextOnFocus
                    onChangeText={(v) => setQtySafe(l, parseInt(v.replace(/\D/g, ''), 10))}
                  />
                  <TouchableOpacity style={[styles.stepBtn, styles.stepBtnOn]} onPress={() => setQtySafe(l, getQty(l) + 1)} accessibilityLabel="Artır">
                    <Plus size={16} color={colors.white} />
                  </TouchableOpacity>
                  <Button title="Bilet al" style={{ flex: 1 }} onPress={() => addToCart(l)} />
                </View>
              )}
              {tab === 'completed' && <Button title="Sonuçları Gör" variant="secondary" onPress={() => router.push(`/results/${l.id}`)} />}
            </View>
          );
        })}
      </ScrollView>

      {cart.lines > 0 && (
        <View style={styles.cartBar}>
          <Text style={styles.cartBarText}>{cart.lines} çekiliş · {cart.count.toLocaleString(currentLocale())} bilet sepette</Text>
          <Button title="Sepete Git" style={{ minWidth: 130 }} onPress={() => router.push('/cart' as never)} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  tabs: { flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.navy, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', alignItems: 'center' },
  tabOn: { backgroundColor: colors.white, borderColor: colors.white },
  tabText: { color: colors.white, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  tabTextOn: { color: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 100 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md, ...shadow },
  top: { flexDirection: 'row', gap: spacing.md },
  image: { width: 84, height: 84, borderRadius: radius.md },
  title: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold' },
  date: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  price: { color: colors.orange, fontSize: 13, fontFamily: 'Inter-Bold' },
  meta: { color: colors.textMuted, fontSize: 11.5, fontFamily: 'Inter-Regular' },
  buyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  stepBtnOn: { backgroundColor: colors.orange, borderColor: colors.orange },
  qtyInput: { minWidth: 52, height: 38, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, textAlign: 'center', color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold', paddingHorizontal: 6 },
  cartBadge: { position: 'absolute', top: -6, right: -8, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  cartBadgeText: { color: colors.white, fontSize: 10, fontFamily: 'Inter-Bold' },
  cartBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, backgroundColor: colors.white, padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  cartBarText: { flex: 1, color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold' },
});
