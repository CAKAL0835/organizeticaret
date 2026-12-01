import { currentLocale } from '@/lib/i18n';
import React, { useEffect, useState } from 'react';
import { describeError } from '@/lib/errors';
import { Alert } from '@/lib/alert';
import { cartActions } from '@/lib/cart';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, Dimensions, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Minus, Plus, Calendar, Layers, Clock, CalendarClock } from 'lucide-react-native';
import { drawHourLabel } from '@/lib/draw-schedule';
import { fetchListing, Listing } from '@/lib/listings';
import { categoryLabel } from '@/lib/categories';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Button, Card, ScreenHeader, ProgressBar, Badge, goBack } from '@/components/ui';
import { remainingOf } from '@/components/listing-card';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useAppSettings } from '@/contexts/SettingsContext';
import { formatTry, useUsdTry, usdToTry } from '@/lib/fx';

const { width } = Dimensions.get('window');

// Çekiliş detayı (referans 11): galeri, fiyat ve ilerleme, bilgi şeridi, adet seçici ve satın alma.
export default function LotteryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const [qty, setQty] = useState(1);

  useEffect(() => {
    let active = true;
    fetchListing(String(id))
      .then((row) => active && setListing(row))
      .catch((e) => active && setLoadError(describeError(e)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  const fx = useUsdTry();
  const { fmt } = useCurrency();
  const { maxTicketsPerOrder, settings } = useAppSettings();
  const remaining = listing ? remainingOf(listing) : 0;
  const maxQty = Math.min(remaining, maxTicketsPerOrder);
  const totalUSD = listing ? listing.ticket_price * qty : 0;

  const setQtySafe = (n: number) => setQty(Math.max(1, Math.min(maxQty || 1, n)));

  const addToCart = () => {
    if (!listing) return;
    const n = Math.max(1, qty);
    if (!cartActions.add(listing.id, n)) return Alert.alert('Sepet dolu', 'Sepete en fazla 20 farklı çekiliş ekleyebilirsiniz.');
    Alert.alert('Sepete eklendi', `${listing.title}: ${n} bilet`, [
      { text: 'Devam et', style: 'cancel' },
      { text: 'Sepete git', onPress: () => router.push('/cart' as never) },
    ]);
  };

  const buy = () => {
    if (!listing) return;
    if (qty < 1) return setQtySafe(1);
    router.push({ pathname: '/checkout/[id]', params: { id: listing.id, qty: String(qty) } });
  };

  if (loading || !listing) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScreenHeader title="Çekiliş Detayı" onBack={() => goBack()} />
        <View style={styles.center}>
          {loading ? <ActivityIndicator color={colors.navy} /> : <Text style={styles.muted}>{loadError ?? 'Çekiliş bulunamadı'}</Text>}
        </View>
      </SafeAreaView>
    );
  }

  const soldOut = remaining <= 0 || listing.status !== 'active';
  const images = listing.images;
  const percent = listing.total_tickets > 0 ? Math.round((listing.tickets_sold / listing.total_tickets) * 100) : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Çekiliş Detayı" onBack={() => goBack()} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Galeri */}
        <View style={styles.galleryWrap}>
          {images.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => setGalleryIndex(Math.round(e.nativeEvent.contentOffset.x / width))}>
              {images.map((uri, i) => (
                <Image key={i} source={{ uri }} style={styles.galleryImage} />
              ))}
            </ScrollView>
          ) : (
            <View style={[styles.galleryImage, styles.fallback]} />
          )}
          {images.length > 1 && (
            <View style={styles.dots}>
              {images.map((_, i) => (
                <View key={i} style={[styles.dot, i === galleryIndex && styles.dotActive]} />
              ))}
            </View>
          )}
        </View>

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            <Badge label={categoryLabel(listing.category)} tone="navy" />
            {listing.status === 'drawn' && <Badge label="Çekiliş tamamlandı" tone="success" />}
            {listing.status === 'sold_out' && <Badge label="Biletler tükendi" tone="muted" />}
          </View>

          <Text style={styles.title}>{listing.title}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {fmt(listing.ticket_price)} <Text style={styles.priceSub}>/ bilet</Text>
            </Text>
            <Text style={styles.percent}>%{percent}</Text>
          </View>
          {fx.rate !== null && (
            <Text style={styles.muted}>
              Kartınızdan ödeme anında TL olarak çekilir: yaklaşık {formatTry(usdToTry(listing.ticket_price, fx.rate))} / bilet (1 $ = {formatTry(fx.rate)})
            </Text>
          )}
          <ProgressBar value={listing.tickets_sold} max={listing.total_tickets} height={8} />
          <Text style={styles.muted}>
            {listing.tickets_sold} / {listing.total_tickets} bilet
          </Text>

          {/* Bilgi şeridi */}
          <View style={styles.infoRow}>
            <InfoCell
              icon={<Calendar size={18} color={colors.navy} />}
              label="Çekiliş Tarihi"
              value={listing.draw_at ? formatDate(listing.draw_at) : listing.draw_delay_days != null && settings.draw_auto !== '0' ? `+${listing.draw_delay_days} gün` : '—'}
            />
            <InfoCell icon={<Layers size={18} color={colors.navy} />} label="Toplam" value={String(listing.total_tickets)} />
            <InfoCell icon={<Clock size={18} color={colors.navy} />} label="Kalan" value={String(remaining)} />
          </View>

          {/* Otomatik çekiliş bilgisi */}
          {listing.status !== 'drawn' && (
            <View style={styles.autoBox}>
              <CalendarClock size={20} color={colors.orange} />
              <Text style={styles.autoText}>
                {listing.draw_at
                  ? `Otomatik çekiliş: ${new Date(listing.draw_at).toLocaleString(currentLocale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}. Çekiliş bu saatte sistem tarafından canlı yapılır; sonuç ana sayfada duyurulur.`
                  : listing.status === 'sold_out'
                    ? 'Tüm biletler satıldı. Çekiliş tarihi ve saati kısa süre içinde duyurulacak.'
                    : listing.draw_delay_days != null && settings.draw_auto !== '0'
                      ? `Otomatik çekiliş: Tüm biletler satıldığı an geri sayım başlar; ${listing.draw_delay_days}. gün saat ${drawHourLabel(settings)}'de çekiliş sistem tarafından canlı ve otomatik yapılır. Sonuç ana sayfada duyurulur, kazanana bildirim gider.`
                      : 'Otomatik çekiliş: Tüm biletler satıldığında çekiliş saati duyurulur ve o saatte sistem tarafından canlı yapılır. Sonuç ana sayfada duyurulur.'}
              </Text>
            </View>
          )}

          {/* Adet ve satın alma */}
          {!soldOut && (
            <View style={styles.buyRow}>
              <TouchableOpacity style={styles.stepBtnMuted} onPress={() => setQtySafe(qty - 1)} accessibilityLabel="Azalt">
                <Minus size={18} color={colors.navy} />
              </TouchableOpacity>
              <View style={styles.qtyBox}>
                <TextInput
                  style={styles.qtyText}
                  value={qty > 0 ? String(qty) : ''}
                  keyboardType="number-pad"
                  selectTextOnFocus
                  onChangeText={(v) => {
                    const n = parseInt(v.replace(/\D/g, ''), 10);
                    setQty(Number.isNaN(n) ? 0 : Math.min(maxQty || 1, n));
                  }}
                  onBlur={() => setQtySafe(qty)}
                />
              </View>
              <TouchableOpacity style={styles.stepBtnOrange} onPress={() => setQtySafe(qty + 1)} accessibilityLabel="Artır">
                <Plus size={18} color={colors.white} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.buyBtn} onPress={buy} activeOpacity={0.85}>
                <Text style={styles.buyText}>Bilet Satın Al</Text>
              </TouchableOpacity>
            </View>
          )}
          {!soldOut && (
            <Button title="Sepete Ekle" variant="secondary" onPress={addToCart} />
          )}
          {!soldOut && <Text style={styles.totalHint}>Toplam {fmt(totalUSD)} · en fazla {maxQty.toLocaleString(currentLocale())} bilet</Text>}
          {soldOut && <Button title="Satışa kapalı" disabled onPress={() => {}} />}
          <Button
            title={listing.status === 'drawn' ? 'Çekilişi İzle ve Doğrula' : 'Canlı Çekiliş ve Adillik Kanıtı'}
            variant="secondary"
            onPress={() => router.push(`/live-draw/${listing.id}` as never)}
          />

          {/* Ürün açıklaması */}
          <Text style={styles.sectionTitle}>Ürün Açıklaması</Text>
          <Text style={styles.description}>{listing.description}</Text>

          <Card style={{ gap: spacing.md }}>
            <Text style={styles.sectionTitle}>Ürün Bilgileri</Text>
            <View style={styles.specs}>
              <Spec label="Marka" value={listing.brand} />
              <Spec label="Model" value={listing.model} />
              <Spec label="Yıl" value={listing.year ? String(listing.year) : null} />
              <Spec label="Renk" value={listing.color} />
              <Spec label="Garanti" value={listing.warranty ? 'Var' : 'Yok'} />
              <Spec label="Teslim" value={listing.delivery_method === 'cargo' ? 'Kargo' : 'Elden'} />
            </View>
          </Card>

          <Card style={styles.sellerCard}>
            {listing.seller_avatar ? (
              <Image source={{ uri: listing.seller_avatar }} style={styles.sellerAvatar} />
            ) : (
              <View style={[styles.sellerAvatar, styles.sellerFallback]}>
                <Text style={styles.sellerInitial}>{listing.seller_name.charAt(0).toUpperCase()}</Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.sellerName}>{listing.seller_name}</Text>
              <Text style={styles.muted}>İlan sahibi</Text>
            </View>
          </Card>
        </View>
      </ScrollView>

    </SafeAreaView>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '—' : d.toLocaleDateString(currentLocale());
}

function InfoCell({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={styles.infoCell}>
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

function Spec({ label, value }: { label: string; value: string | null }) {
  return (
    <View style={styles.spec}>
      <Text style={styles.specLabel}>{label}</Text>
      <Text style={styles.specValue}>{value ?? '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  autoBox: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', backgroundColor: '#FFF4EA', borderWidth: 1, borderColor: colors.orange, borderRadius: radius.md, padding: spacing.md },
  autoText: { flex: 1, color: colors.navy, fontSize: 13, lineHeight: 19, fontFamily: 'Inter-Regular' },
  container: { flex: 1, backgroundColor: colors.navy },
  center: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  scroll: { backgroundColor: colors.surface, paddingBottom: 40 },
  galleryWrap: { backgroundColor: colors.navy },
  galleryImage: { width, height: 250, borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
  fallback: { backgroundColor: colors.border },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, position: 'absolute', bottom: 12, left: 0, right: 0 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.6)' },
  dotActive: { backgroundColor: colors.orange, width: 18 },
  body: { padding: spacing.lg, gap: spacing.md },
  badgeRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', justifyContent: 'space-between' },
  title: { color: colors.navy, fontSize: 22, fontFamily: 'Inter-Bold' },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  price: { color: colors.navy, fontSize: 24, fontFamily: 'Inter-Bold' },
  priceSub: { color: colors.textMuted, fontSize: 14, fontFamily: 'Inter-Regular' },
  percent: { color: colors.orange, fontSize: 14, fontFamily: 'Inter-Bold' },
  muted: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  infoRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  infoCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    ...shadow,
  },
  infoLabel: { color: colors.textMuted, fontSize: 11, fontFamily: 'Inter-Regular' },
  infoValue: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-Bold' },
  buyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  stepBtnMuted: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnOrange: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBox: {
    minWidth: 56,
    paddingHorizontal: spacing.sm,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold', textAlign: 'center', minWidth: 48, padding: 0 },
  buyBtn: {
    flex: 1,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyText: { color: colors.white, fontSize: 15, fontFamily: 'Inter-Bold' },
  totalHint: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular', textAlign: 'center' },
  sectionTitle: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold', marginTop: spacing.sm },
  description: { color: colors.text, fontSize: 14, lineHeight: 21, fontFamily: 'Inter-Regular' },
  specs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  spec: {
    width: (width - spacing.lg * 2 - spacing.lg * 2 - spacing.md) / 2,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: 2,
  },
  specLabel: { color: colors.textMuted, fontSize: 11, fontFamily: 'Inter-Regular' },
  specValue: { color: colors.text, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  sellerCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sellerAvatar: { width: 48, height: 48, borderRadius: 24 },
  sellerFallback: { backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  sellerInitial: { color: colors.white, fontSize: 18, fontFamily: 'Inter-Bold' },
  sellerName: { color: colors.text, fontSize: 15, fontFamily: 'Inter-Bold' },
});
