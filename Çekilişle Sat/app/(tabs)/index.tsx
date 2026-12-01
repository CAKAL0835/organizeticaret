import { currentLocale } from '@/lib/i18n';
import { HomeSlider } from '@/components/home-slider';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, TextInput, Modal, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Search, Bell, X, SlidersHorizontal, ChevronRight, ShoppingCart, CalendarClock, Trophy } from 'lucide-react-native';
import { useCart } from '@/lib/cart';
import { router, useFocusEffect } from 'expo-router';
import { fetchPublicListings, Listing } from '@/lib/listings';
import { Draw, fetchRecentDraws } from '@/lib/draws';
import { Radio } from 'lucide-react-native';
import { CATEGORIES } from '@/lib/categories';
import { useFavorites } from '@/lib/favorites';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { EmptyState } from '@/components/ui';
import { FeaturedTile, ListingRow } from '@/components/listing-card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAppSettings } from '@/contexts/SettingsContext';

const WARNING_KEY = 'warning_dismissed_v1';
const PREVIEW_COUNT = 4;

// Başlık uzadıkça yazı küçülür; uzun cümleler kartı şişirmesin.
const titleSize = (text: string) => {
  const n = text.length;
  const size = n <= 28 ? 22 : n <= 50 ? 19 : n <= 90 ? 16 : 14;
  return { fontSize: size, lineHeight: Math.round(size * 1.3) };
};

// Komisyon metnindeki {percent} (ya da yanlışlıkla {5} / { 5 } yazılmış) yer tutucusu oranla değiştirilir.
const renderNotice = (text: string, percent: string) =>
  text.replace(/\{\s*(percent|\d+(?:[.,]\d+)?)\s*\}/gi, (_, v: string) => (v.toLowerCase() === 'percent' ? percent : v));

// Ana sayfa (referans 08): lacivert üst bant, banner, arama, kategori şeridi, öne çıkanlar, liste önizleme.
export default function HomeScreen() {
  const { t } = useLanguage();
  const { settings, maintenance, version: settingsVersion, refresh: refreshSettings } = useAppSettings();
  const cart = useCart();
  const [listings, setListings] = useState<Listing[]>([]);
  const [recentDraws, setRecentDraws] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [showWarning, setShowWarning] = useState(false);
  const { ids: favIds, toggle: toggleFav } = useFavorites();

  const load = useCallback(async () => {
    try {
      setLoadError(null);
      setListings(await fetchPublicListings());
      fetchRecentDraws(3).then(setRecentDraws).catch(() => {});
    } catch (e) {
      setLoadError(describeError(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
      refreshSettings();
    }, [load, refreshSettings])
  );

  // Uyarı yalnızca daha önce "Bir Daha Gösterme" denmediyse açılır
  useEffect(() => {
    AsyncStorage.getItem(WARNING_KEY)
      .then((value) => setShowWarning(value !== '1'))
      .catch(() => setShowWarning(true));
  }, []);

  const dismissForever = async () => {
    setShowWarning(false);
    try {
      await AsyncStorage.setItem(WARNING_KEY, '1');
    } catch {
      // Kaydedilemezse uyarı bir sonraki açılışta yeniden gösterilir
    }
  };

  const q = query.trim().toLowerCase();
  const matches = (l: Listing) => !q || l.title.toLowerCase().includes(q);

  const featured = useMemo(
    () =>
      listings
        .filter((l) => l.status === 'active' && matches(l))
        .sort((a, b) => b.tickets_sold - a.tickets_sold)
        .slice(0, 6),
    [listings, q]
  );

  const upcomingDraws = useMemo(
    () =>
      listings
        .filter((l) => l.status === 'sold_out' && !!l.draw_at)
        .sort((a, b) => Date.parse(a.draw_at as string) - Date.parse(b.draw_at as string))
        .slice(0, 3),
    [listings]
  );

  // Platform özeti: yayındaki ilanlardan hesaplanan gerçek sayılar (henüz ilan yoksa 0)
  const summary = useMemo(
    () => ({
      active: listings.filter((l) => l.status === 'active').length,
      sold: listings.reduce((sum, l) => sum + l.tickets_sold, 0),
      drawn: listings.filter((l) => l.status === 'drawn').length,
    }),
    [listings]
  );

  const preview = useMemo(
    () => listings.filter(matches).slice(0, PREVIEW_COUNT),
    [listings, q]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              refreshSettings();
              load();
            }}
            tintColor={colors.white}
          />
        }>
        {/* Üst bant */}
        <View style={styles.topBar}>
          {settings.home_logo_url ? (
            <Image source={{ uri: settings.home_logo_url }} style={styles.topLogo} resizeMode="contain" />
          ) : (
            <Text style={styles.brand} maxFontSizeMultiplier={1.1}>
              Çekilişle <Text style={styles.brandAccent}>Sat</Text>
            </Text>
          )}
          <View style={styles.topActions}>
            <TouchableOpacity style={styles.bell} onPress={() => router.push('/cart' as never)} accessibilityLabel="Sepet">
              <ShoppingCart size={20} color={colors.navy} />
              {cart.lines > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cart.lines}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.bell} onPress={() => router.push('/notifications')} accessibilityLabel="Bildirimler">
              <Bell size={20} color={colors.navy} />
            </TouchableOpacity>
          </View>
        </View>

        {maintenance && (
          <View style={styles.maintenance}>
            <Text style={styles.maintenanceText}>{settings.maintenance_message}</Text>
          </View>
        )}

        {/* Banner (yönetim panelinden açılıp kapatılır; varsayılan kapalı) */}
        {settings.home_banner_visible === '1' && (
          <View style={styles.banner}>
            <View style={{ flex: 1, gap: spacing.xs }}>
              <Text style={[styles.bannerTitle, titleSize(settings.home_banner_title)]} maxFontSizeMultiplier={1.1}>
                {settings.home_banner_title}
              </Text>
              <Text style={styles.bannerText} maxFontSizeMultiplier={1.2}>{settings.home_banner_text}</Text>
            </View>
            {!!settings.home_banner_image_url && <Image source={{ uri: settings.home_banner_image_url }} style={styles.bannerImage} resizeMode="contain" />}
          </View>
        )}

        {/* Komisyon duyurusu (yönetim panelinden düzenlenir) */}
        {!!settings.commission_notice.trim() && (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{renderNotice(settings.commission_notice, settings.commission_percent)}</Text>
          </View>
        )}

        {/* Reklam / sponsor / çekiliş duyuru slider'ı */}
        <HomeSlider reloadKey={settingsVersion} />

        {/* Arama ve filtre */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Search size={18} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Ürün ara..."
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity style={styles.filterBtn} onPress={() => router.push('/listings')} accessibilityLabel="Filtrele">
            <SlidersHorizontal size={18} color={colors.navy} />
          </TouchableOpacity>
        </View>

        {/* Kategori şeridi */}
        <View style={styles.catCard}>
          {CATEGORIES.slice(0, 4).map(({ key, label, Icon, image }) => (
            <TouchableOpacity
              key={key}
              style={styles.catItem}
              activeOpacity={0.8}
              onPress={() => router.push({ pathname: '/categories', params: { key } })}>
              <View style={styles.catCircle}>
                {image ? <Image source={image} style={styles.catImage} resizeMode="contain" /> : <Icon size={26} color={colors.navy} />}
              </View>
              <Text style={styles.catLabel} numberOfLines={1} allowFontScaling={false}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Platform özeti */}
        {!loading && !loadError && (
          <View style={styles.summaryCard}>
            <SummaryCell value={summary.active} label="Aktif Çekiliş" />
            <View style={styles.summaryDivider} />
            <SummaryCell value={summary.sold} label="Satılan Bilet" />
            <View style={styles.summaryDivider} />
            <SummaryCell value={summary.drawn} label="Tamamlanan" />
          </View>
        )}

        {/* Yaklaşan canlı çekilişler (biletleri tükenmiş, saati belli) */}
        {upcomingDraws.length > 0 && (
          <View style={styles.drawBox}>
            <Text style={styles.drawBoxTitle}>Yaklaşan Canlı Çekilişler</Text>
            {upcomingDraws.map((l) => (
              <TouchableOpacity key={l.id} style={styles.drawRow} activeOpacity={0.8} onPress={() => router.push(`/live-draw/${l.id}` as never)}>
                <Radio size={18} color={colors.orange} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.drawRowTitle} numberOfLines={1}>{l.title}</Text>
                  <Text style={styles.drawRowMeta}>
                    Otomatik çekiliş: {new Date(l.draw_at as string).toLocaleString(currentLocale(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.navy} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Son çekiliş sonuçları (ana sayfada duyuru) */}
        {recentDraws.length > 0 && (
          <View style={styles.drawBox}>
            <Text style={styles.drawBoxTitle}>Son Çekiliş Sonuçları</Text>
            {recentDraws.map((d) => (
              <TouchableOpacity key={d.listingId} style={styles.drawRow} activeOpacity={0.8} onPress={() => router.push(`/live-draw/${d.listingId}` as never)}>
                <Trophy size={18} color={colors.orange} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.drawRowTitle} numberOfLines={1}>{d.title}</Text>
                  <Text style={styles.drawRowMeta} numberOfLines={1}>
                    Kazanan: {d.winnerName}
                    {d.ticketNumber !== null ? ` · Bilet #${d.ticketNumber}` : ''}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.navy} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Öne çıkanlar */}
        {featured.length > 0 && (
          <>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Öne Çıkan Çekilişler</Text>
              <TouchableOpacity onPress={() => router.push('/listings')} hitSlop={8} accessibilityLabel="Tümünü gör">
                <ChevronRight size={20} color={colors.navy} />
              </TouchableOpacity>
            </View>
            <View style={styles.featuredGrid}>
              {featured.map((l) => (
                <FeaturedTile key={l.id} listing={l} />
              ))}
            </View>
          </>
        )}

        {/* Çekiliş raporu: planlanan ve yapılmış çekilişler */}
        <View style={styles.reportRow}>
          <TouchableOpacity style={styles.reportBtn} activeOpacity={0.85} onPress={() => router.push('/draws' as never)}>
            <CalendarClock size={18} color={colors.white} />
            <Text style={styles.reportText} numberOfLines={1}>Planlanan Çekilişler</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.reportBtn, styles.reportBtnAlt]} activeOpacity={0.85} onPress={() => router.push({ pathname: '/draws', params: { tab: 'completed' } } as never)}>
            <Trophy size={18} color={colors.navy} />
            <Text style={[styles.reportText, { color: colors.navy }]} numberOfLines={1}>Yapılmış Çekilişler</Text>
          </TouchableOpacity>
        </View>

        {/* Tüm çekilişler önizleme */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Tüm Çekilişler</Text>
          <TouchableOpacity style={styles.moreLink} onPress={() => router.push('/listings')}>
            <Text style={styles.moreText}>Tümü</Text>
            <ChevronRight size={16} color={colors.blue} />
          </TouchableOpacity>
        </View>

        <View style={styles.list}>
          {loading && <EmptyState text="Yükleniyor..." />}
          {!loading && loadError && <EmptyState text={loadError} />}
          {!loading && !loadError && preview.length === 0 && <EmptyState text="Henüz yayında çekiliş yok" />}
          {preview.map((l) => (
            <ListingRow key={l.id} listing={l} favorite={favIds.includes(l.id)} onToggleFavorite={() => toggleFav(l.id)} />
          ))}
        </View>
      </ScrollView>

      {/* Uyarı: bir kez gösterilir, "Bir Daha Gösterme" ile kalıcı kapanır */}
      <Modal transparent visible={showWarning} animationType="fade" onRequestClose={() => setShowWarning(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.warningCard}>
            <View style={styles.warningHeader}>
              <Text style={styles.warningTitle}>{settings.warning_title}</Text>
              <TouchableOpacity onPress={() => setShowWarning(false)} accessibilityLabel={t('warning.close')}>
                <X size={20} color={colors.navy} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.warningScroll}>
              <Text style={styles.warningText}>{settings.warning_message}</Text>
            </ScrollView>
            <View style={styles.warningButtons}>
              <TouchableOpacity style={styles.warningSecondary} onPress={dismissForever}>
                <Text style={styles.warningSecondaryText}>{t('warning.dontShowAgain')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.warningPrimary} onPress={() => setShowWarning(false)}>
                <Text style={styles.warningPrimaryText}>{t('warning.close')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function SummaryCell({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.summaryCell}>
      <Text style={styles.summaryValue}>{value.toLocaleString(currentLocale())}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  drawBox: { backgroundColor: colors.white, marginHorizontal: spacing.lg, marginTop: spacing.lg, borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs, ...shadow },
  drawBoxTitle: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold', marginBottom: spacing.xs },
  drawRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border },
  drawRowTitle: { color: colors.navy, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  drawRowMeta: { color: colors.textMuted, fontSize: 12.5, fontFamily: 'Inter-Regular' },
  summaryCard: {
    backgroundColor: colors.navy,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCell: { flex: 1, alignItems: 'center', gap: 2 },
  summaryDivider: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.2)' },
  summaryValue: { color: colors.white, fontSize: 22, fontFamily: 'Inter-Bold' },
  summaryLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontFamily: 'Inter-Regular' },
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { paddingBottom: 32, backgroundColor: colors.surface, minHeight: '100%' },
  topBar: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: { color: colors.white, fontSize: 22, fontFamily: 'Inter-Bold' },
  brandAccent: { color: colors.amber },
  bell: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  banner: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadow,
  },
  bannerTitle: { color: colors.navy, fontSize: 20, fontFamily: 'Inter-Bold', lineHeight: 26 },
  bannerText: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  bannerImage: { width: 84, height: 56 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cartBadge: { position: 'absolute', top: -4, right: -4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  cartBadgeText: { color: colors.white, fontSize: 10, fontFamily: 'Inter-Bold' },
  reportRow: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, marginTop: spacing.lg },
  reportBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.navy, borderRadius: radius.pill, paddingVertical: 12, paddingHorizontal: spacing.sm },
  reportBtnAlt: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.navy },
  reportText: { color: colors.white, fontSize: 12.5, fontFamily: 'Inter-SemiBold', flexShrink: 1 },
  topLogo: { height: 32, width: 150 },
  notice: { backgroundColor: '#FFF4EA', borderWidth: 1, borderColor: colors.orange, borderRadius: radius.md, marginHorizontal: spacing.lg, marginTop: spacing.lg, padding: spacing.md },
  noticeText: { color: colors.navy, fontSize: 12.5, lineHeight: 18, fontFamily: 'Inter-SemiBold' },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginHorizontal: spacing.lg, marginTop: spacing.lg },
  searchBox: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadow,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15, fontFamily: 'Inter-Regular' },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  maintenance: { backgroundColor: '#FFF4EA', borderWidth: 1, borderColor: colors.orange, borderRadius: radius.md, marginHorizontal: spacing.lg, marginTop: spacing.lg, padding: spacing.md },
  maintenanceText: { color: colors.navy, fontSize: 13, lineHeight: 19, fontFamily: 'Inter-SemiBold' },
  catCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    ...shadow,
  },
  catItem: { alignItems: 'center', flex: 1, gap: spacing.xs },
  catCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catImage: { width: 46, height: 46 },
  catLabel: { color: colors.navy, fontSize: 11.5, fontFamily: 'Inter-SemiBold' },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold' },
  moreLink: { flexDirection: 'row', alignItems: 'center' },
  moreText: { color: colors.blue, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  hScroll: { paddingHorizontal: spacing.lg, gap: spacing.md },
  featuredGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.lg },
  list: { paddingHorizontal: spacing.lg, gap: spacing.md },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 25, 53, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  warningCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 420,
    maxHeight: '80%',
    gap: spacing.md,
  },
  warningHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  warningTitle: { flex: 1, color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold' },
  warningScroll: { flexGrow: 0 },
  warningText: { color: colors.text, fontSize: 14, lineHeight: 21, fontFamily: 'Inter-Regular' },
  warningButtons: { flexDirection: 'row', gap: spacing.md },
  warningSecondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 12,
    alignItems: 'center',
  },
  warningSecondaryText: { color: colors.navy, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  warningPrimary: { flex: 1, backgroundColor: colors.orange, borderRadius: radius.pill, paddingVertical: 12, alignItems: 'center' },
  warningPrimaryText: { color: colors.white, fontSize: 14, fontFamily: 'Inter-Bold' },
});
