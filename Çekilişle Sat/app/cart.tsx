import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Minus, Plus, Trash2 } from 'lucide-react-native';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import { Listing, ListingRow, SELECT, withSellers } from '@/lib/listings';
import { categoryImage } from '@/lib/categories';
import { cartActions, createCartOrder, useCart } from '@/lib/cart';
import { formatTry, useUsdTry, usdToTry } from '@/lib/fx';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useAppSettings } from '@/contexts/SettingsContext';
import { WinnerConsent, recordWinnerConsent } from '@/components/winner-consent';
import { useAuth } from '@/contexts/AuthContext';
import { currentLocale } from '@/lib/i18n';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Button, EmptyState, ScreenHeader, goBack } from '@/components/ui';

// Sepet: birden çok çekilişin biletleri tek ödemeyle alınır. Fiyat ve bilet durumu burada güncel olarak yeniden okunur;
// asıl denetim ödemeye geçerken sunucuda (create_cart_order) yapılır.
export default function CartScreen() {
  const cart = useCart();
  const { fmt } = useCurrency();
  const fx = useUsdTry();
  const { maintenance, settings, maxTicketsPerOrder } = useAppSettings();
  const [listings, setListings] = useState<Record<string, Listing>>({});
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [consent, setConsent] = useState(false);
  const { user } = useAuth();

  const ids = cart.items.map((i) => i.listingId).join(',');

  const load = useCallback(async () => {
    if (!ids) {
      setListings({});
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase.from('listings').select(SELECT).in('id', ids.split(','));
      if (error) throw error;
      const rows = await withSellers((data ?? []) as ListingRow[]);
      setListings(Object.fromEntries(rows.map((l) => [l.id, l])));
    } catch (e) {
      Alert.alert('Sepet okunamadı', describeError(e));
    } finally {
      setLoading(false);
    }
  }, [ids]);

  useEffect(() => {
    load();
  }, [load]);

  const remaining = (l: Listing) => l.total_tickets - l.tickets_sold;
  const available = (l?: Listing) => !!l && l.status === 'active' && remaining(l) > 0;

  // Yalnızca satışta olan kalemler ödenir; adet kalan bilet sayısını aşamaz.
  const payable = cart.items
    .map((i) => ({ item: i, listing: listings[i.listingId] }))
    .filter((x) => available(x.listing) && x.item.quantity <= remaining(x.listing!) && x.item.quantity <= maxTicketsPerOrder);
  const totalUSD = payable.reduce((s, x) => s + x.listing!.ticket_price * x.item.quantity, 0);
  const totalTL = fx.rate !== null ? usdToTry(totalUSD, fx.rate) : null;

  const pay = async () => {
    if (payable.length === 0) return;
    if (!consent) return Alert.alert('Onay gerekli', 'Devam etmek için kazanan duyurusu onayını işaretlemelisiniz');
    setOrdering(true);
    try {
      if (user) await recordWinnerConsent(user.id);
      const groupId = await createCartOrder(payable.map((x) => x.item));
      router.push({ pathname: '/payment', params: { groupId } });
    } catch (e) {
      Alert.alert('Sipariş oluşturulamadı', describeError(e));
    } finally {
      setOrdering(false);
    }
  };

  const confirmClear = () =>
    Alert.alert('Sepeti boşalt', 'Sepetteki tüm biletler kaldırılsın mı?', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Boşalt', style: 'destructive', onPress: () => cartActions.clear() },
    ]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        title="Sepetim"
        onBack={() => goBack('/(tabs)')}
        right={
          cart.lines > 0 ? (
            <TouchableOpacity onPress={confirmClear} hitSlop={10} accessibilityLabel="Sepeti boşalt">
              <Trash2 size={20} color={colors.white} />
            </TouchableOpacity>
          ) : undefined
        }
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {cart.lines === 0 && (
          <View style={{ gap: spacing.md }}>
            <EmptyState text="Sepetiniz boş" />
            <Button title="Çekilişlere Göz At" onPress={() => router.replace('/draws' as never)} />
          </View>
        )}
        {cart.lines > 0 && loading && <EmptyState text="Yükleniyor..." />}

        {!loading &&
          cart.items.map((item) => {
            const l = listings[item.listingId];
            const ok = available(l);
            const max = l ? Math.max(1, Math.min(remaining(l), maxTicketsPerOrder)) : 1;
            const uri = l?.images[0];
            const fallback = l ? categoryImage(l.category) : undefined;
            return (
              <View key={item.listingId} style={[styles.card, !ok && styles.cardOff]}>
                <View style={styles.top}>
                  {uri ? (
                    <Image source={{ uri }} style={styles.image} />
                  ) : fallback ? (
                    <Image source={fallback} style={styles.image} resizeMode="contain" />
                  ) : (
                    <View style={[styles.image, { backgroundColor: colors.border }]} />
                  )}
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={styles.title} numberOfLines={2}>{l?.title ?? 'Çekiliş bulunamadı'}</Text>
                    {l && <Text style={styles.price}>{fmt(l.ticket_price)} / bilet</Text>}
                    {!ok && <Text style={styles.warn}>Bu çekiliş artık satışta değil; ödemeye dahil edilmez.</Text>}
                    {ok && item.quantity > max && <Text style={styles.warn}>En fazla {max.toLocaleString(currentLocale())} bilet alınabilir.</Text>}
                  </View>
                  <TouchableOpacity onPress={() => cartActions.remove(item.listingId)} hitSlop={10} accessibilityLabel="Kaldır">
                    <Trash2 size={18} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>
                {ok && l && (
                  <View style={styles.qtyRow}>
                    <TouchableOpacity style={styles.stepBtn} onPress={() => cartActions.setQuantity(item.listingId, Math.max(1, item.quantity - 1))} accessibilityLabel="Azalt">
                      <Minus size={16} color={colors.navy} />
                    </TouchableOpacity>
                    <TextInput
                      style={styles.qtyInput}
                      value={String(item.quantity)}
                      keyboardType="number-pad"
                      selectTextOnFocus
                      onChangeText={(v) => {
                        const n = parseInt(v.replace(/\D/g, ''), 10);
                        if (Number.isFinite(n)) cartActions.setQuantity(item.listingId, Math.min(max, Math.max(1, n)));
                      }}
                    />
                    <TouchableOpacity style={[styles.stepBtn, styles.stepBtnOn]} onPress={() => cartActions.setQuantity(item.listingId, Math.min(max, item.quantity + 1))} accessibilityLabel="Artır">
                      <Plus size={16} color={colors.white} />
                    </TouchableOpacity>
                    <Text style={styles.lineTotal}>{fmt(l.ticket_price * item.quantity)}</Text>
                  </View>
                )}
              </View>
            );
          })}

        {cart.lines > 0 && !loading && (
          <View style={styles.summary}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Ödenecek Tutar</Text>
              <Text style={styles.total}>{fmt(totalUSD)}</Text>
            </View>
            <Text style={styles.muted}>
              {totalTL !== null ? `≈ ${formatTry(totalTL)} (1 $ = ${formatTry(fx.rate as number)}, ${fx.date ?? 'güncel'} kuru)` : fx.error ?? 'TL karşılığı hesaplanıyor...'}
            </Text>
            <Text style={styles.muted}>
              Ödeme sağlayıcısı TL tahsil eder: kartınızdan, ödeme anındaki güncel kurla hesaplanan TL tutarı çekilir; bankanız kendi para biriminize çevirir.
            </Text>
            {maintenance && <Text style={[styles.muted, { color: colors.orange }]}>{settings.maintenance_message}</Text>}
            <WinnerConsent checked={consent} onToggle={() => setConsent((v) => !v)} />
            <Button title="Ödeme Yap" loading={ordering} disabled={maintenance || payable.length === 0 || !consent} onPress={pay} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md, ...shadow },
  cardOff: { opacity: 0.6 },
  top: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  image: { width: 72, height: 72, borderRadius: radius.md },
  title: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold' },
  price: { color: colors.orange, fontSize: 13, fontFamily: 'Inter-Bold' },
  warn: { color: colors.danger, fontSize: 12, fontFamily: 'Inter-SemiBold' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  stepBtnOn: { backgroundColor: colors.orange, borderColor: colors.orange },
  qtyInput: { minWidth: 56, height: 38, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, textAlign: 'center', color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold', paddingHorizontal: 6 },
  lineTotal: { flex: 1, textAlign: 'right', color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold' },
  summary: { gap: spacing.sm, marginTop: spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  total: { color: colors.orange, fontSize: 22, fontFamily: 'Inter-Bold' },
  muted: { color: colors.textMuted, fontSize: 12, lineHeight: 17, fontFamily: 'Inter-Regular' },
});
