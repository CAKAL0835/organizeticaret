import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Alert, Linking, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import { router } from 'expo-router';
import { Phone, X, RefreshCw, Navigation, Route as RouteIcon, RotateCw, PhoneCall, CircleCheck } from 'lucide-react-native';
import { supabase } from '../../utils/supabase';
import { dispatchService, CourierRequestRow, OfferRow, OFFER_SECONDS } from '../../services/dispatch';
import { useI18n, fmt, tx } from '../../i18n';
import { vehicleById } from '../../constants/vehicles';
import CountdownRing from '../ui/CountdownRing';
import { colors, fonts, radius, shadows, card } from '../../constants/theme';

const NO_COURIER_RETRY_MS = 3000;

const shortPlace = (address: string) => {
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean);
  return parts.length >= 2 ? parts[parts.length - 2] : parts[0] ?? '';
};

const tripKm = (r: CourierRequestRow) => {
  if (r.dropoff_lat == null || r.dropoff_lng == null) return null;
  const R = 6371;
  const dLat = ((r.dropoff_lat - r.pickup_lat) * Math.PI) / 180;
  const dLng = ((r.dropoff_lng - r.pickup_lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((r.pickup_lat * Math.PI) / 180) * Math.cos((r.dropoff_lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
};

/** Talep edenin canlı arama ekranı (sekme içinde ya da tek başına kullanılır). */
export default function SearchingView({ requestId }: { requestId: string }) {
  const { t, locale } = useI18n();
  const [request, setRequest] = useState<CourierRequestRow | null>(null);
  const [offer, setOffer] = useState<OfferRow | null>(null);
  const [history, setHistory] = useState<OfferRow[]>([]);
  const [noneAvailable, setNoneAvailable] = useState(false);
  const [serviceDown, setServiceDown] = useState(false);
  const failures = useRef(0);
  const [nearbyCount, setNearbyCount] = useState<number | null>(null);
  const [courier, setCourier] = useState<{ full_name: string; phone: string } | null>(null);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);

  const inflight = useRef(false);
  const nextTickAt = useRef(0);
  const statusRef = useRef<string>('searching');
  // Teklif id → bu cihazda hesaplanan bitiş zamanı (saat farkından etkilenmemek için)
  const localExpiry = useRef<{ id: string; at: number } | null>(null);

  const upsertHistory = useCallback((o: OfferRow) => {
    setHistory((prev) => {
      const rest = prev.filter((p) => p.id !== o.id);
      return [...rest, o].sort((a, b) => b.position - a.position);
    });
  }, []);

  const trackOffer = useCallback(
    (o: OfferRow | null) => {
      if (o) upsertHistory(o);
      if (!o || o.status !== 'pending') {
        setOffer(null);
        return;
      }
      if (localExpiry.current?.id !== o.id) {
        const duration = Math.min(
          Math.max(Date.parse(o.expires_at) - Date.parse(o.sent_at), 0),
          OFFER_SECONDS * 1000,
        );
        localExpiry.current = { id: o.id, at: Date.now() + duration };
        nextTickAt.current = localExpiry.current.at + 300;
      }
      setOffer(o);
    },
    [upsertHistory],
  );

  const applyRequest = useCallback((r: CourierRequestRow | null) => {
    if (!r) return;
    statusRef.current = r.status;
    setRequest(r);
    if (r.status === 'searching') setCourier(null);
    if (r.status === 'accepted' || r.status === 'agreed') {
      dispatchService.getAcceptedCourier(r.id).then(setCourier).catch(() => {});
    }
  }, []);

  const tick = useCallback(async () => {
    if (!requestId || inflight.current || statusRef.current !== 'searching') return;
    inflight.current = true;
    try {
      const result = await dispatchService.tick(requestId);
      failures.current = 0;
      setServiceDown(false);
      if (result.status !== 'searching') {
        applyRequest(await dispatchService.getRequest(requestId));
        return;
      }
      if (result.offer) {
        setNoneAvailable(false);
        trackOffer(result.offer);
      } else {
        setNoneAvailable(true);
        setOffer(null);
        nextTickAt.current = Date.now() + NO_COURIER_RETRY_MS;
      }
    } catch (e) {
      console.log('Dispatch tick error:', e);
      // Üst üste hata: eşleştirme servisi kapalı olabilir; kullanıcıya sessiz kalma
      failures.current += 1;
      if (failures.current >= 2) setServiceDown(true);
      nextTickAt.current = Date.now() + NO_COURIER_RETRY_MS;
    } finally {
      inflight.current = false;
    }
  }, [requestId, applyRequest, trackOffer]);

  // İlk yükleme + canlı güncellemeler
  useEffect(() => {
    if (!requestId) return;
    statusRef.current = 'searching';
    localExpiry.current = null;
    nextTickAt.current = 0;
    setHistory([]);

    dispatchService.getRequest(requestId).then((r) => {
      applyRequest(r);
      if (r) {
        supabase
          .rpc('count_online_couriers', { p_courier_type: r.courier_type, p_lat: r.pickup_lat, p_lng: r.pickup_lng })
          .then(({ data }) => typeof data === 'number' && setNearbyCount(data));
      }
      tick();
    });
    supabase
      .from('request_offers')
      .select('*')
      .eq('request_id', requestId)
      .then(({ data }) => data?.forEach((o) => upsertHistory(o as OfferRow)));

    const channel = supabase
      .channel(`request-${requestId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'courier_requests', filter: `id=eq.${requestId}` },
        (payload) => {
          const r = payload.new as CourierRequestRow;
          applyRequest(r);
          if (r.status === 'searching') nextTickAt.current = Date.now();
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'request_offers', filter: `request_id=eq.${requestId}` },
        (payload) => {
          const o = payload.new as OfferRow;
          if (!o?.id) return;
          if (o.status === 'pending') {
            setNoneAvailable(false);
            trackOffer(o);
          } else {
            upsertHistory(o);
            // Kurye pas geçti → beklemeden sıradakine
            if ((o.status === 'declined' || o.status === 'timeout') && localExpiry.current?.id === o.id) {
              nextTickAt.current = Date.now();
            }
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [requestId, applyRequest, tick, trackOffer, upsertHistory]);

  // Saniyelik döngü: geri sayım + zamanı gelince sıradaki kuryeye geç
  useEffect(() => {
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (statusRef.current === 'searching' && t >= nextTickAt.current) tick();
    }, 500);
    return () => clearInterval(timer);
  }, [tick]);

  const handleCancel = () => {
    Alert.alert(t.searching.cancelTitle, t.searching.cancelText, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.searching.cancelDo,
        style: 'destructive',
        onPress: async () => {
          try {
            await dispatchService.cancelRequest(requestId);
          } catch (e) {
            console.log(e);
          }
          applyRequest(await dispatchService.getRequest(requestId));
        },
      },
    ]);
  };

  const handleAgreement = async (agreed: boolean) => {
    setBusy(true);
    try {
      await dispatchService.setAgreement(requestId, agreed);
      if (agreed) {
        applyRequest(await dispatchService.getRequest(requestId));
      } else {
        localExpiry.current = null;
        nextTickAt.current = Date.now();
      }
    } catch (e: any) {
      Alert.alert(t.common.error, e?.message || t.common.tryAgain);
    } finally {
      setBusy(false);
    }
  };

  if (!request) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const vehicle = vehicleById(request.courier_type);
  const typeName = tx<{ name: string } | undefined>(t.vehicles, request.courier_type)?.name ?? request.courier_type;
  const km = tripKm(request);
  const secondsLeft =
    offer && localExpiry.current?.id === offer.id
      ? Math.max(0, Math.ceil((localExpiry.current.at - now) / 1000))
      : 0;

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Canlı radar */}
      <LinearGradient colors={['#13304F', colors.navySurface]} style={styles.radar}>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice">
          {[30, 60, 90, 120].map((r) => (
            <Circle key={r} cx="180" cy="95" r={r} stroke="rgba(255,102,0,0.28)" strokeWidth="1.5" fill="none" />
          ))}
          <Circle cx="180" cy="95" r="9" fill={colors.primary} />
          <Circle cx="180" cy="95" r="16" fill="rgba(255,102,0,0.25)" />
        </Svg>
        <View style={styles.rowBetween}>
          <View style={styles.radarPill}>
            <View style={styles.liveDot} />
            <Text style={styles.radarPillText}>{t.searching.liveRadar}</Text>
          </View>
          <View style={styles.radarPill}>
            <Navigation size={12} color={colors.text} />
            <Text style={styles.radarPillText} numberOfLines={1}>
              {shortPlace(request.pickup_address)} → {shortPlace(request.dropoff_address)}
            </Text>
          </View>
        </View>
        <View style={styles.rowBetween}>
          {nearbyCount !== null && (
            <View style={styles.radarDark}>
              <Navigation size={12} color="#FFFFFF" />
              <Text style={styles.radarDarkText}>{fmt(t.searching.coverage, { count: nearbyCount })}</Text>
            </View>
          )}
          <Text style={styles.radarSync}>{t.searching.liveSync}</Text>
        </View>
      </LinearGradient>

      {/* Talep özeti */}
      <View style={[card, styles.block]}>
        <View style={styles.row}>
          <View style={styles.typeIcon}>
            {vehicle ? <vehicle.Icon size={20} color={colors.primaryText} /> : null}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.typeName}>{typeName}</Text>
            <Text style={styles.muted}>
              {request.scheduled_for
                ? fmt(t.searching.scheduled, { date: new Date(request.scheduled_for).toLocaleString(locale) })
                : t.searching.fastMode}
            </Text>
          </View>
        </View>

        <View style={styles.routeWrap}>
          <View style={styles.routeTrack}>
            <View style={[styles.routeDot, { backgroundColor: colors.primary }]} />
            <View style={styles.routeLine} />
            <View style={[styles.routeDot, { backgroundColor: colors.emeraldSurface }]} />
          </View>
          <View style={{ flex: 1, gap: 14 }}>
            <View>
              <Text style={[styles.routeLabel, { color: colors.primaryText }]}>{t.searching.pickup}</Text>
              <Text style={styles.routeText}>{request.pickup_address}</Text>
            </View>
            <View>
              <Text style={[styles.routeLabel, { color: colors.emerald }]}>{t.searching.dropoff}</Text>
              <Text style={styles.routeText}>{request.dropoff_address}</Text>
            </View>
          </View>
        </View>

        <View style={styles.metaBar}>
          <View style={styles.row}>
            <RouteIcon size={16} color={colors.navy} />
            <Text style={styles.metaText}>{km != null ? fmt(t.searching.distance, { km: km.toFixed(1) }) : t.searching.distanceNone}</Text>
          </View>
          <View style={styles.tariff}>
            <Text style={styles.tariffLabel}>{t.searching.fee}</Text>
            <Text style={styles.tariffValue}>{t.searching.feeByPhone}</Text>
          </View>
        </View>
      </View>

      {/* Durum */}
      {request.status === 'searching' && (
        <View style={[card, styles.block, { alignItems: 'center' }]}>
          <View style={styles.algoPill}>
            <RotateCw size={13} color={colors.primaryText} />
            <Text style={styles.algoPillText}>{t.searching.algoPill}</Text>
          </View>
          <Text style={styles.bigTitle}>
            {offer ? fmt(t.searching.searchingNth, { n: offer.position }) : t.searching.searchingNearest}
          </Text>
          <Text style={[styles.muted, { textAlign: 'center' }]}>
            {serviceDown ? t.searching.serviceDown : noneAvailable && !offer ? t.searching.noneAvailable : t.searching.sortingInfo}
          </Text>

          <View style={{ marginVertical: 18 }}>
            <CountdownRing seconds={offer ? secondsLeft : OFFER_SECONDS} total={OFFER_SECONDS} label={t.searching.secondsLeft} />
          </View>

          {history.length > 0 && (
            <View style={{ alignSelf: 'stretch' }}>
              <Text style={styles.queueTitle}>{t.searching.queueTitle}</Text>
              {history.slice(0, 5).map((o) => {
                const active = o.status === 'pending';
                return (
                  <View key={o.id} style={[styles.queueRow, active && styles.queueRowActive]}>
                    <View style={[styles.avatar, active && { backgroundColor: colors.primary }]}>
                      <Text style={[styles.avatarText, active && { color: '#FFFFFF' }]}>K{o.position}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.row}>
                        <Text style={[styles.queueName, !active && { color: colors.textMuted }]}>
                          {fmt(t.searching.courierN, { n: o.position })}
                        </Text>
                        <Text style={[styles.queueKm, active && { color: colors.primaryText }]}>
                          {o.distance_km.toFixed(1)} km
                        </Text>
                      </View>
                      <Text style={[styles.queueStatus, active && { color: colors.primaryText }]}>
                        {active ? t.searching.notified : tx<string>(t.searching.status, o.status, o.status)}
                      </Text>
                    </View>
                    {active && (
                      <View style={styles.rankPill}>
                        <Text style={styles.rankText}>{t.searching.now}</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      )}

      {(request.status === 'accepted' || request.status === 'agreed') && (
        <View style={[card, styles.block, { alignItems: 'center', gap: 10 }]}>
          <View style={styles.successIcon}>
            <CircleCheck size={36} color="#FFFFFF" />
          </View>
          <Text style={styles.bigTitle}>{t.searching.found}</Text>
          {courier && <Text style={styles.courierName}>{courier.full_name}</Text>}
          <Text style={[styles.muted, { textAlign: 'center' }]}>
            {t.searching.foundText}
          </Text>
          {courier?.phone && (
            <Pressable style={styles.primaryBtn} onPress={() => Linking.openURL(`tel:${courier.phone}`)}>
              <Phone size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>{fmt(t.searching.callCourier, { phone: courier.phone })}</Text>
            </Pressable>
          )}
          {request.status === 'accepted' ? (
            <View style={[styles.row, { alignSelf: 'stretch', gap: 10 }]}>
              <Pressable
                style={[styles.halfBtn, { backgroundColor: colors.emeraldSurface }]}
                disabled={busy}
                onPress={() => handleAgreement(true)}
              >
                <Text style={styles.primaryBtnText}>{t.searching.agreed}</Text>
              </Pressable>
              <Pressable
                style={[styles.halfBtn, { backgroundColor: colors.dangerSoft }]}
                disabled={busy}
                onPress={() => handleAgreement(false)}
              >
                <Text style={[styles.primaryBtnText, { color: colors.danger, textAlign: 'center' }]}>
                  {t.searching.notAgreed}
                </Text>
              </Pressable>
            </View>
          ) : (
            <Text style={styles.agreed}>{t.searching.agreedDone}</Text>
          )}
        </View>
      )}

      {['no_courier', 'cancelled', 'completed'].includes(request.status) && (
        <View style={[card, styles.block, { alignItems: 'center', gap: 10 }]}>
          <Text style={styles.bigTitle}>
            {request.status === 'no_courier'
              ? t.searching.noCourier
              : request.status === 'cancelled'
                ? t.searching.cancelled
                : t.searching.completed}
          </Text>
          {request.status === 'no_courier' && (
            <Text style={styles.muted}>{t.searching.tryLater}</Text>
          )}
          <Pressable
            style={styles.primaryBtn}
            onPress={() =>
              router.push({ pathname: '/request/create', params: { preselectedType: request.courier_type } })
            }
          >
            <RefreshCw size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>{t.searching.newRequest}</Text>
          </Pressable>
        </View>
      )}

      {/* Bilgi */}
      <View style={styles.info}>
        <View style={styles.row}>
          <PhoneCall size={18} color={colors.navySoft} />
          <Text style={styles.infoTitle}>{t.searching.infoTitle}</Text>
        </View>
        <Text style={styles.infoText}>
          {t.searching.infoBefore}
          <Text style={{ fontFamily: fonts.bold, color: colors.text }}>{t.searching.infoBold}</Text>
          {t.searching.infoAfter}
        </Text>
      </View>

      {(request.status === 'searching' || request.status === 'accepted') && (
        <Pressable style={styles.cancelBtn} onPress={handleCancel}>
          <X size={18} color={colors.danger} />
          <Text style={styles.cancelText}>{t.searching.cancelRequest}</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  scroll: { padding: 16, gap: 16, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted, lineHeight: 18 },

  radar: { height: 170, borderRadius: radius.xl, padding: 12, justifyContent: 'space-between', overflow: 'hidden', ...shadows.float },
  radarPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.card, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 5, flexShrink: 1 },
  radarPillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.text, letterSpacing: 0.3, flexShrink: 1 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  radarDark: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(13,33,55,0.85)', borderRadius: radius.md, paddingHorizontal: 10, paddingVertical: 6 },
  radarDarkText: { fontFamily: fonts.bold, fontSize: 12, color: '#FFFFFF' },
  radarSync: { fontFamily: fonts.semibold, fontSize: 11, color: '#E2E8F0' },

  block: { padding: 16 },
  typeIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  typeName: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  routeWrap: { flexDirection: 'row', gap: 12, marginTop: 16 },
  routeTrack: { alignItems: 'center', paddingTop: 4 },
  routeDot: { width: 12, height: 12, borderRadius: 6 },
  routeLine: { flex: 1, width: 0, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: colors.primarySoftBorder, marginVertical: 4 },
  routeLabel: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 0.6 },
  routeText: { fontFamily: fonts.medium, fontSize: 15, color: colors.text, marginTop: 2 },
  metaBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.cardTint, borderRadius: radius.lg, padding: 10, marginTop: 16 },
  metaText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  tariff: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', flexShrink: 1, gap: 4, backgroundColor: colors.card, borderRadius: radius.md, paddingHorizontal: 8, paddingVertical: 4 },
  tariffLabel: { fontFamily: fonts.semibold, fontSize: 11, color: colors.primaryText },
  tariffValue: { fontFamily: fonts.bold, fontSize: 12, color: colors.text },

  algoPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primarySoft, borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 5, marginBottom: 10 },
  algoPillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.primaryText, letterSpacing: 0.4 },
  bigTitle: { fontFamily: fonts.bold, fontSize: 22, color: colors.text, textAlign: 'center', letterSpacing: -0.3 },
  queueTitle: { fontFamily: fonts.bold, fontSize: 11, color: colors.navySoft, letterSpacing: 0.6, marginBottom: 8 },
  queueRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.cardTint, borderRadius: radius.lg, padding: 10, marginBottom: 8 },
  queueRowActive: { backgroundColor: colors.primarySoft },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.cardTint2, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.bold, fontSize: 13, color: colors.navySoft },
  queueName: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  queueKm: { fontFamily: fonts.medium, fontSize: 12, color: colors.textSoft },
  queueStatus: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, marginTop: 1 },
  rankPill: { backgroundColor: colors.primaryDark, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3 },
  rankText: { fontFamily: fonts.bold, fontSize: 11, color: '#FFFFFF' },

  successIcon: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.emeraldSurface, alignItems: 'center', justifyContent: 'center' },
  courierName: { fontFamily: fonts.bold, fontSize: 18, color: colors.primaryText },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, alignSelf: 'stretch', backgroundColor: colors.primary, borderRadius: radius.xl, height: 52, ...shadows.glow },
  primaryBtnText: { fontFamily: fonts.bold, fontSize: 15, color: '#FFFFFF' },
  halfBtn: { flex: 1, borderRadius: radius.xl, minHeight: 52, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  agreed: { fontFamily: fonts.semibold, fontSize: 15, color: colors.emerald },

  info: { backgroundColor: colors.infoSoft, borderRadius: radius.xl, padding: 16, gap: 8 },
  infoTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.navySoft },
  infoText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.textMuted },
  cancelBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.dangerSoft, borderRadius: radius.xl, height: 52 },
  cancelText: { fontFamily: fonts.bold, fontSize: 15, color: colors.danger },
});
