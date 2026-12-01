import React, { useEffect, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { fetchListing, Listing } from '@/lib/listings';
import { formatTry, useUsdTry, usdToTry } from '@/lib/fx';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useAppSettings } from '@/contexts/SettingsContext';
import { WinnerConsent, recordWinnerConsent } from '@/components/winner-consent';
import { useAuth } from '@/contexts/AuthContext';
import { createOrder } from '@/lib/orders';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Button, ScreenHeader, goBack } from '@/components/ui';
import { remainingOf } from '@/components/listing-card';

const PRESETS = [1, 5, 10];

// Sepet / bilet seçimi (referans 12). Fiyat sunucuda hesaplanır; burada yalnızca gösterilir.
export default function CheckoutScreen() {
  const { id, qty: qtyParam } = useLocalSearchParams<{ id: string; qty?: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(Math.max(1, parseInt(qtyParam ?? '1', 10) || 1));
  const [ordering, setOrdering] = useState(false);
  const [consent, setConsent] = useState(false);
  const { user } = useAuth();
  const fx = useUsdTry();
  const { fmt } = useCurrency();
  const { maintenance, settings, maxTicketsPerOrder } = useAppSettings();

  useEffect(() => {
    fetchListing(String(id))
      .then(setListing)
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !listing) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScreenHeader title="Sepet / Bilet Seçimi" onBack={() => goBack()} />
        <View style={styles.center}>{loading ? <ActivityIndicator color={colors.navy} /> : <Text style={styles.muted}>Çekiliş bulunamadı</Text>}</View>
      </SafeAreaView>
    );
  }

  const remaining = remainingOf(listing);
  const options = Array.from(new Set([...PRESETS.filter((p) => p <= remaining), ...(PRESETS.includes(qty) ? [] : [qty])]))
    .filter((n) => n <= maxTicketsPerOrder)
    .sort((a, b) => a - b);
  const totalUSD = listing.ticket_price * qty;
  const totalTL = fx.rate !== null ? usdToTry(totalUSD, fx.rate) : null;

  const pay = async () => {
    if (listing.status !== 'active' || qty > remaining) {
      Alert.alert('Bilgi', 'Bu çekilişte yeterli bilet yok veya satış kapalı');
      return;
    }
    if (!consent) {
      Alert.alert('Onay gerekli', 'Devam etmek için kazanan duyurusu onayını işaretlemelisiniz');
      return;
    }
    setOrdering(true);
    try {
      if (user) await recordWinnerConsent(user.id);
      const orderId = await createOrder(listing.id, qty);
      router.push({ pathname: '/payment', params: { orderId } });
    } catch (e) {
      Alert.alert('Hata', describeError(e));
    } finally {
      setOrdering(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Sepet / Bilet Seçimi" onBack={() => goBack()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Bilet Sayısı Seçin</Text>
        <Text style={styles.muted} numberOfLines={1}>{listing.title}</Text>

        {options.map((n) => {
          const on = qty === n;
          return (
            <TouchableOpacity key={n} style={[styles.option, on && styles.optionOn]} onPress={() => setQty(n)} activeOpacity={0.85}>
              <View style={[styles.radio, on && styles.radioOn]}>{on && <Check size={14} color={colors.white} />}</View>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionTitle}>{n} bilet</Text>
                <Text style={styles.muted}>{fmt(listing.ticket_price)} / bilet</Text>
              </View>
              <Text style={styles.optionPrice}>{fmt(listing.ticket_price * n)}</Text>
            </TouchableOpacity>
          );
        })}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Ödenecek Tutar</Text>
          <Text style={styles.total}>{fmt(totalUSD)}</Text>
        </View>
        <Text style={[styles.muted, { textAlign: 'right' }]}>
          {totalTL !== null
            ? `≈ ${formatTry(totalTL)} (1 $ = ${formatTry(fx.rate as number)}, ${fx.date ?? "güncel"} kuru)`
            : fx.error ?? "TL karşılığı hesaplanıyor..."}
        </Text>
        <Text style={styles.muted}>Ödeme sağlayıcısı TL tahsil eder: kartınızdan, ödeme anındaki güncel kurla hesaplanan TL tutarı çekilir; bankanız kendi para biriminize çevirir.</Text>

        {maintenance && <Text style={[styles.muted, { color: colors.orange }]}>{settings.maintenance_message}</Text>}
        <WinnerConsent checked={consent} onToggle={() => setConsent((v) => !v)} />
        <Button title="Ödeme Yap" loading={ordering} disabled={maintenance || options.length === 0 || !consent} onPress={pay} />
        <Text style={[styles.muted, { textAlign: 'center' }]}>Sipariş oluşturulur, ardından ödeme adımına geçilir.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  center: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  heading: { color: colors.navy, fontSize: 22, fontFamily: 'Inter-Bold' },
  muted: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: 'transparent',
    padding: spacing.lg,
    ...shadow,
  },
  optionOn: { borderColor: colors.orange, backgroundColor: '#FFF4EA' },
  radio: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: colors.orange, borderColor: colors.orange },
  optionTitle: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  optionPrice: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md },
  totalLabel: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-SemiBold' },
  total: { color: colors.orange, fontSize: 30, fontFamily: 'Inter-Bold' },
});
