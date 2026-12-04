import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, View, Text, StyleSheet, Pressable, Alert, Linking, Vibration, ActivityIndicator, ScrollView } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Audio } from 'expo-av';
import { Calendar, Timer, Store, BadgeCheck, Navigation, PhoneCall, FastForward, Percent } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Logo from './Logo';
import CountdownRing from './ui/CountdownRing';
import { colors, fonts, radius, shadows, card } from '../constants/theme';
import { supabase } from '../utils/supabase';
import { dispatchService, OfferRow, CourierRequestRow, OFFER_SECONDS } from '../services/dispatch';
import { useI18n, fmt, tx } from '../i18n';
import { courierPresence } from '../services/courierPresence';

// Uygulama açıkken teklif bildirimi banner olarak gösterilmez (pencere açılır);
// diğer bildirimler normal davranır.
Notifications.setNotificationHandler({
  handleNotification: async (n) => {
    const isOffer = (n.request.content.data as any)?.type === 'courier_offer';
    return {
      shouldShowBanner: !isOffer,
      shouldShowList: true,
      shouldPlaySound: !isOffer,
      shouldSetBadge: false,
    };
  },
});

interface ActiveOffer {
  offer: OfferRow;
  request: CourierRequestRow;
  expiresAt: number; // bu cihazın saatine göre
  requesterName: string | null;
  tripKm: number | null;
}

const fmtKm = (km: number) => (km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)} km`);

/**
 * Kurye olarak giriş yapmış kullanıcıya gelen teklifleri dinler ve
 * 10 saniyelik "Kabul Et / Vazgeç" penceresini gösterir.
 * Kök layout'a bir kez yerleştirilir.
 */
export default function CourierOfferManager() {
  const insets = useSafeAreaInsets();
  const { t, locale } = useI18n();
  const [courierId, setCourierId] = useState<string | null>(null);
  const [active, setActive] = useState<ActiveOffer | null>(null);
  const [now, setNow] = useState(Date.now());
  const [responding, setResponding] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);
  const activeIdRef = useRef<string | null>(null);

  // ---- Ses ----
  const startAlert = useCallback(async () => {
    Vibration.vibrate([0, 500, 300, 500], true);
    try {
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
      const { sound } = await Audio.Sound.createAsync(require('../assets/sounds/fastbird_offer.wav'), {
        shouldPlay: true,
        isLooping: true,
      });
      soundRef.current = sound;
    } catch (e) {
      console.log('Bildirim sesi çalınamadı:', e);
    }
  }, []);

  const stopAlert = useCallback(async () => {
    Vibration.cancel();
    const s = soundRef.current;
    soundRef.current = null;
    if (s) {
      try {
        await s.stopAsync();
        await s.unloadAsync();
      } catch {}
    }
  }, []);

  const close = useCallback(() => {
    activeIdRef.current = null;
    setActive(null);
    stopAlert();
  }, [stopAlert]);

  // ---- Teklifi göster ----
  const showOffer = useCallback(
    async (offerOrId: OfferRow | string) => {
      try {
        const offer =
          typeof offerOrId === 'string' ? await dispatchService.getOffer(offerOrId) : offerOrId;
        if (!offer || offer.status !== 'pending') return;
        if (activeIdRef.current === offer.id) return;

        const remaining = Math.min(
          Math.max(Date.parse(offer.expires_at) - Date.parse(offer.sent_at), 0),
          OFFER_SECONDS * 1000,
        );
        const receivedAt = Date.now();
        const [request, details] = await Promise.all([
          dispatchService.getRequest(offer.request_id),
          dispatchService.getOfferDetails(offer.id),
        ]);
        if (!request || request.status !== 'searching') return;

        if (activeIdRef.current) await stopAlert();
        activeIdRef.current = offer.id;
        setActive({
          offer,
          request,
          expiresAt: receivedAt + remaining,
          requesterName: details?.requester_name ?? null,
          tripKm: details?.trip_km ?? null,
        });
        startAlert();
      } catch (e) {
        console.log('Teklif gösterilemedi:', e);
      }
    },
    [startAlert, stopAlert],
  );

  // ---- Oturum takibi ----
  useEffect(() => {
    const check = async (userId: string | null) => {
      if (!userId) {
        setCourierId(null);
        courierPresence.reset();
        return;
      }
      const { data } = await supabase.from('profiles').select('user_type').eq('id', userId).maybeSingle();
      if (data?.user_type === 'courier') {
        setCourierId(userId);
        courierPresence.resumeIfOnline();
      } else {
        setCourierId(null);
      }
    };

    supabase.auth.getUser().then(({ data }) => check(data.user?.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      check(session?.user?.id ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // ---- Canlı teklifler + push bildirimleri ----
  useEffect(() => {
    if (!courierId) return;

    const channel = supabase
      .channel(`offers-${courierId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'request_offers', filter: `courier_id=eq.${courierId}` },
        (payload) => showOffer(payload.new as OfferRow),
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'request_offers', filter: `courier_id=eq.${courierId}` },
        (payload) => {
          const o = payload.new as OfferRow;
          // Teklif başka sebeple kapandıysa (iptal, süre) pencereyi kapat
          if (o.id === activeIdRef.current && o.status !== 'pending') close();
        },
      )
      .subscribe();

    const received = Notifications.addNotificationReceivedListener((n) => {
      const data = n.request.content.data as any;
      if (data?.type === 'courier_offer' && data.offerId) showOffer(data.offerId);
    });
    const tapped = Notifications.addNotificationResponseReceivedListener((r) => {
      const data = r.notification.request.content.data as any;
      if (data?.type === 'courier_offer' && data.offerId) showOffer(data.offerId);
    });

    return () => {
      supabase.removeChannel(channel);
      received.remove();
      tapped.remove();
    };
  }, [courierId, showOffer, close]);

  // ---- Geri sayım ----
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= active.expiresAt) close();
    }, 250);
    return () => clearInterval(t);
  }, [active, close]);

  // ---- Cevap ----
  const accept = async () => {
    if (!active) return;
    setResponding(true);
    await stopAlert();
    try {
      const res = await dispatchService.respondOffer(active.offer.id, true);
      close();
      if (res.ok && res.accepted && res.requester_phone) {
        // Kabul edildi → talep edeni otomatik ara
        Linking.openURL(`tel:${res.requester_phone}`).catch(() =>
          Alert.alert(t.offer.callRequester, `${res.requester_name}: ${res.requester_phone}`),
        );
      } else {
        Alert.alert(t.offer.missedTitle, t.offer.missedText);
      }
    } catch (e: any) {
      close();
      Alert.alert(t.common.error, e?.message || t.offer.acceptFailed);
    } finally {
      setResponding(false);
    }
  };

  const decline = async () => {
    if (!active) return;
    const { offer } = active;
    close();
    try {
      await dispatchService.respondOffer(offer.id, false);
      // Beklemeden sıradaki en yakın kuryeye geçilsin
      await dispatchService.tick(offer.request_id);
    } catch (e) {
      console.log('Vazgeçme gönderilemedi:', e);
    }
  };

  if (!active) return null;

  const secondsLeft = Math.max(0, Math.ceil((active.expiresAt - now) / 1000));
  const { request, offer } = active;

  return (
    <Modal visible animationType="slide" onRequestClose={decline}>
      <View style={styles.screen}>
        <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
          <View style={styles.logoChip}>
            <Logo width={86} height={30} onLight />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.topLabel}>FASTBIRD</Text>
            <Text style={styles.topTitle}>{t.titles.offer}</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Geri sayım */}
          <View style={[card, styles.block]}>
            <View style={styles.rowBetween}>
              <View style={styles.row}>
                <View style={styles.liveDot} />
                <Text style={styles.callLabel}>{t.offer.newCall}</Text>
              </View>
              <View style={styles.limitPill}>
                <Text style={styles.limitText}>{t.offer.limit}</Text>
              </View>
            </View>
            <View style={styles.alertBox}>
              <CountdownRing seconds={secondsLeft} total={OFFER_SECONDS} size={84} stroke={8} label={t.offer.seconds} numberSize={26} />
              <View style={{ flex: 1 }}>
                <View style={styles.row}>
                  <Timer size={18} color={colors.primary} />
                  <Text style={styles.alertTitle}>{t.offer.quickTitle}</Text>
                </View>
                <Text style={styles.alertText}>{t.offer.quickText}</Text>
              </View>
            </View>
          </View>

          {/* Talep sahibi + güzergah */}
          <View style={[card, styles.block]}>
            <View style={styles.row}>
              <View style={styles.storeIcon}>
                <Store size={26} color={colors.primaryText} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.row}>
                  <Text style={styles.storeName} numberOfLines={1}>
                    {active.requesterName ?? t.offer.requester}
                  </Text>
                  <BadgeCheck size={18} color={colors.emeraldMid} />
                </View>
                <Text style={styles.muted}>{fmt(t.offer.requestOf, { type: tx<{ name: string } | undefined>(t.vehicles, request.courier_type)?.name ?? '' })}</Text>
              </View>
              <View style={styles.distPill}>
                <Navigation size={12} color={colors.navy} />
                <Text style={styles.distText}>{fmtKm(offer.distance_km)}</Text>
              </View>
            </View>

            <View style={styles.routeWrap}>
              <View style={styles.routeTrack}>
                <View style={[styles.routeDot, { backgroundColor: colors.primary }]} />
                <View style={styles.routeLine} />
                <View style={[styles.routeDot, { backgroundColor: colors.emeraldSurface }]} />
              </View>
              <View style={{ flex: 1, gap: 12 }}>
                <View>
                  <Text style={styles.routeLabel}>{fmt(t.offer.pickupAt, { km: fmtKm(offer.distance_km) })}</Text>
                  <Text style={styles.routeText}>{request.pickup_address}</Text>
                </View>
                <View>
                  <Text style={styles.routeLabel}>
                    {t.offer.dropoffAt}
                    {active.tripKm != null ? ` (${fmtKm(active.tripKm)})` : ''}
                  </Text>
                  <Text style={styles.routeText}>{request.dropoff_address}</Text>
                </View>
              </View>
            </View>
            {request.scheduled_for && (
              <View style={[styles.row, { marginTop: 12 }]}>
                <Calendar size={16} color={colors.navySoft} />
                <Text style={styles.muted}>{fmt(t.offer.scheduled, { date: new Date(request.scheduled_for).toLocaleString(locale) })}</Text>
              </View>
            )}
          </View>

          {/* Kazanç */}
          <View style={[card, styles.block, styles.rowBetween]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.earnLabel}>{t.offer.earning}</Text>
              <Text style={styles.earnValue}>{t.offer.earningValue}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <View style={styles.commission}>
                <Percent size={13} color={colors.emerald} />
                <Text style={styles.commissionText}>{t.offer.commission}</Text>
              </View>
              <Text style={styles.keepText}>{t.offer.keep}</Text>
            </View>
          </View>

          {responding ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : (
            <>
              <Pressable style={styles.acceptBtn} onPress={accept}>
                <PhoneCall size={22} color="#FFFFFF" />
                <Text style={styles.acceptText}>{t.offer.accept}</Text>
              </Pressable>
              <Pressable style={styles.passBtn} onPress={decline}>
                <FastForward size={16} color={colors.navySoft} fill={colors.navySoft} />
                <Text style={styles.passText}>{t.offer.pass}</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.primary, paddingHorizontal: 14, paddingBottom: 12 },
  logoChip: { backgroundColor: '#FFFFFF', borderRadius: radius.lg, paddingHorizontal: 6, paddingVertical: 4 },
  topLabel: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 1, color: '#FFE3D1' },
  topTitle: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  block: { padding: 16 },
  muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  liveDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  callLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.primaryText, letterSpacing: 0.6 },
  limitPill: { backgroundColor: colors.primarySoft, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3 },
  limitText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.primaryText },
  alertBox: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.cardTint, borderRadius: radius.lg, padding: 12, marginTop: 12 },
  alertTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  alertText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.textMuted, marginTop: 2 },
  storeIcon: { width: 54, height: 54, borderRadius: radius.lg, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  storeName: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, flexShrink: 1 },
  distPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.infoSoft, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  distText: { fontFamily: fonts.bold, fontSize: 13, color: colors.navy },
  routeWrap: { flexDirection: 'row', gap: 12, marginTop: 16 },
  routeTrack: { alignItems: 'center', paddingTop: 4 },
  routeDot: { width: 12, height: 12, borderRadius: 6 },
  routeLine: { flex: 1, width: 0, borderLeftWidth: 2, borderColor: colors.cardTint2, marginVertical: 4 },
  routeLabel: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  routeText: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text, marginTop: 1 },
  earnLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.textMuted, letterSpacing: 0.6 },
  earnValue: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, marginTop: 4 },
  commission: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.emeraldBadge, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 5 },
  commissionText: { fontFamily: fonts.bold, fontSize: 13, color: colors.emerald },
  keepText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.emeraldMid },
  acceptBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.emeraldSurface, borderRadius: radius.xl, height: 64, ...shadows.float },
  acceptText: { fontFamily: fonts.extrabold, fontSize: 17, color: '#FFFFFF', letterSpacing: 0.3 },
  passBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.cardTint2, borderRadius: radius.xl, height: 54 },
  passText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.navySoft },
});
