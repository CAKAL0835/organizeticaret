import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Switch, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ShieldCheck, Crown, Lock, ShieldHalf, CarFront, BusFront, Check, FileLock2, KeyRound, BriefcaseBusiness,
  LocateFixed, MapPin, Zap, CalendarClock, Clock, Minus, Plus, BadgeCheck,
} from 'lucide-react-native';
import AppHeader from '../../components/ui/AppHeader';
import { getCurrentCoords, reverseGeocode } from '../../utils/geo';
import { colors, fonts, radius, shadows, card, type } from '../../constants/theme';
import { useI18n, tx } from '../../i18n';

const DEPOSIT = 20; // $ — hizmet bitiminde toplam ücretten düşülür

const SEGMENTS = [
  { id: 'car', Icon: CarFront },
  { id: 'minibus', Icon: BusFront },
];

const PROTOCOLS = [
  { id: 'nda', Icon: FileLock2, bg: colors.primarySoft, fg: colors.primaryText },
  { id: 'otp', Icon: KeyRound, bg: colors.infoSoft, fg: colors.navy },
  { id: 'armored', Icon: BriefcaseBusiness, bg: colors.emeraldSoft, fg: colors.emerald },
];

type SegText = { title: string; tag: string; text: string; feature: string };
type ProtoText = { title: string; text: string };

const pad = (n: number) => String(n).padStart(2, '0');

export default function VipRequestCreate() {
  const { t } = useI18n();
  const params = useLocalSearchParams<{ type?: string }>();
  const [segment, setSegment] = useState(params.type === 'minibus' ? 'minibus' : 'car');
  const [vehicleCount, setVehicleCount] = useState(1);
  const [protocols, setProtocols] = useState<Record<string, boolean>>({ nda: true, otp: true, armored: false });
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [timing, setTiming] = useState<'now' | 'scheduled'>('now');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [locating, setLocating] = useState(false);

  const useMyLocation = async () => {
    setLocating(true);
    try {
      const c = await getCurrentCoords();
      setPickup((await reverseGeocode(c)) ?? `${c.lat.toFixed(5)}, ${c.lng.toFixed(5)}`);
    } catch (e: any) {
      Alert.alert(t.vip.locationErrorTitle, e?.message === 'location_denied' ? t.request.locationDenied : t.vip.locationErrorText);
    } finally {
      setLocating(false);
    }
  };

  const submit = () => {
    if (!pickup.trim() || !dropoff.trim()) {
      Alert.alert(t.vip.missingTitle, t.vip.missingRoute);
      return;
    }
    if (timing === 'scheduled' && (!date.trim() || !time.trim())) {
      Alert.alert(t.vip.missingTitle, t.vip.missingDate);
      return;
    }
    const now = new Date();
    router.push({
      pathname: '/vip-request/deposit-payment',
      params: {
        type: segment,
        vehicleCount: String(vehicleCount),
        pickup: pickup.trim(),
        dropoff: dropoff.trim(),
        city: pickup.trim(),
        country: '',
        date: timing === 'now' ? `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()}` : date.trim(),
        time: timing === 'now' ? t.vip.now : time.trim(),
        protocols: Object.keys(protocols).filter((k) => protocols[k]).join(','),
        depositAmount: String(DEPOSIT),
      },
    });
  };

  return (
    <View style={styles.container}>
      <AppHeader title={t.titles.vip} variant="brand" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <LinearGradient colors={['#3B4252', '#1E293B']} style={styles.hero}>
          <View style={styles.rowBetween}>
            <View style={styles.protoPill}>
              <ShieldCheck size={13} color="#E2E8F0" />
              <Text style={styles.protoPillText}>{t.vip.protocolPill}</Text>
            </View>
            <View style={styles.elitePill}>
              <Crown size={12} color="#FFFFFF" />
              <Text style={styles.elitePillText}>{t.vip.elite}</Text>
            </View>
          </View>
          <Text style={styles.heroTitle}>{t.vip.heroTitle}</Text>
          <Text style={styles.heroText}>{t.vip.heroText}</Text>
          <View style={[styles.row, { gap: 16, marginTop: 10 }]}>
            <View style={styles.row}>
              <Lock size={14} color={colors.primary} />
              <Text style={styles.heroFeat}>{t.vip.nda}</Text>
            </View>
            <View style={styles.row}>
              <ShieldHalf size={14} color={colors.primary} />
              <Text style={styles.heroFeat}>{t.vip.dedicated}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          {/* Filo */}
          <View style={styles.rowBetween}>
            <Text style={type.h2}>{t.vip.fleet}</Text>
            <Text style={styles.muted}>{t.vip.dedicatedSmall}</Text>
          </View>
          {SEGMENTS.map((seg) => {
            const s = { ...seg, ...tx<SegText>(t.vip.segments, seg.id) };
            const on = segment === s.id;
            return (
              <Pressable key={s.id} style={[card, styles.segment, !on && { backgroundColor: colors.cardTint }]} onPress={() => setSegment(s.id)}>
                <LinearGradient colors={['#334155', colors.navySurface]} style={styles.segmentImg}>
                  <s.Icon size={34} color="#CBD5E1" />
                </LinearGradient>
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.segTitle}>{s.title}</Text>
                    <View style={[styles.radio, on && styles.radioOn]}>{on && <Check size={14} color="#FFFFFF" />}</View>
                  </View>
                  <View style={styles.segTag}>
                    <Text style={styles.segTagText}>{s.tag}</Text>
                  </View>
                  <Text style={styles.muted} numberOfLines={2}>{s.text}</Text>
                  <View style={styles.row}>
                    <BadgeCheck size={14} color={colors.emeraldMid} />
                    <Text style={styles.segFeature}>{s.feature}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}

          <View style={[card, styles.countRow]}>
            <Text style={styles.label}>{t.vip.vehicleCount}</Text>
            <View style={styles.row}>
              <Pressable style={styles.stepBtn} onPress={() => setVehicleCount((n) => Math.max(1, n - 1))}>
                <Minus size={16} color={colors.navy} />
              </Pressable>
              <Text style={styles.count}>{vehicleCount}</Text>
              <Pressable style={styles.stepBtn} onPress={() => setVehicleCount((n) => Math.min(20, n + 1))}>
                <Plus size={16} color={colors.navy} />
              </Pressable>
            </View>
          </View>

          {/* Protokol */}
          <View style={[styles.rowBetween, { marginTop: 8 }]}>
            <Text style={type.h2}>{t.vip.protocolTitle}</Text>
            <ShieldCheck size={20} color={colors.primary} />
          </View>
          {PROTOCOLS.map((proto) => ({ ...proto, ...tx<ProtoText>(t.vip.protocols, proto.id) })).map((p) => (
            <View key={p.id} style={[card, styles.protoRow]}>
              <View style={[styles.protoIcon, { backgroundColor: p.bg }]}>
                <p.Icon size={20} color={p.fg} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.protoTitle}>{p.title}</Text>
                <Text style={styles.muted}>{p.text}</Text>
              </View>
              <View style={{ direction: 'ltr' }}>
                <Switch
                  value={!!protocols[p.id]}
                  onValueChange={(v) => setProtocols((prev) => ({ ...prev, [p.id]: v }))}
                  trackColor={{ false: colors.cardTint2, true: colors.primary }}
                  thumbColor="#FFFFFF"
                  {...({ activeThumbColor: '#FFFFFF' } as any)}
                />
              </View>
            </View>
          ))}

          {/* Güzergah */}
          <View style={[styles.rowBetween, { marginTop: 8 }]}>
            <Text style={type.h2}>{t.vip.routeTitle}</Text>
            <Text style={[styles.muted, { color: colors.primaryText }]}>{t.vip.priority}</Text>
          </View>
          <View style={[card, { padding: 14, gap: 12 }]}>
            <View style={styles.routeRow}>
              <View style={[styles.routeDot, { backgroundColor: colors.primary }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.routeLabel, { color: colors.primaryText }]}>{t.vip.pickupLabel}</Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.input}
                    value={pickup}
                    onChangeText={setPickup}
                    placeholder={t.vip.pickupPlaceholder}
                    placeholderTextColor={colors.textSoft}
                  />
                  <Pressable onPress={useMyLocation} hitSlop={8} disabled={locating}>
                    <LocateFixed size={18} color={locating ? colors.textSoft : colors.primary} />
                  </Pressable>
                </View>
              </View>
            </View>
            <View style={styles.routeRow}>
              <View style={[styles.routeDot, { backgroundColor: colors.emeraldSurface }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.routeLabel, { color: colors.emerald }]}>{t.vip.dropoffLabel}</Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.input}
                    value={dropoff}
                    onChangeText={setDropoff}
                    placeholder={t.vip.dropoffPlaceholder}
                    placeholderTextColor={colors.textSoft}
                  />
                  <MapPin size={18} color={colors.emerald} />
                </View>
              </View>
            </View>

            <Text style={styles.label}>{t.vip.timing}</Text>
            <View style={styles.row}>
              <Pressable style={[styles.timeBtn, timing === 'now' && styles.timeBtnOn]} onPress={() => setTiming('now')}>
                <Zap size={15} color={timing === 'now' ? colors.primary : colors.navy} />
                <Text style={[styles.timeText, timing === 'now' && { color: '#FFFFFF' }]}>{t.vip.now}</Text>
              </Pressable>
              <Pressable style={[styles.timeBtn, timing === 'scheduled' && styles.timeBtnOn]} onPress={() => setTiming('scheduled')}>
                <CalendarClock size={15} color={timing === 'scheduled' ? colors.primary : colors.navy} />
                <Text style={[styles.timeText, timing === 'scheduled' && { color: '#FFFFFF' }]}>{t.vip.scheduled}</Text>
              </Pressable>
            </View>
            {timing === 'scheduled' && (
              <View style={styles.row}>
                <View style={[styles.inputBox, { flex: 1 }]}>
                  <CalendarClock size={16} color={colors.textMuted} />
                  <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder={t.vip.datePlaceholder} placeholderTextColor={colors.textSoft} />
                </View>
                <View style={[styles.inputBox, { flex: 1 }]}>
                  <Clock size={16} color={colors.textMuted} />
                  <TextInput style={styles.input} value={time} onChangeText={setTime} placeholder={t.vip.timePlaceholder} placeholderTextColor={colors.textSoft} />
                </View>
              </View>
            )}
          </View>

          {/* Ödeme özeti */}
          <View style={styles.priceCard}>
            <View style={styles.rowBetween}>
              <View>
                <View style={styles.row}>
                  <BadgeCheck size={14} color="#9DD1BE" />
                  <Text style={styles.priceLabel}>{t.vip.deposit}</Text>
                </View>
                <Text style={styles.price}>${DEPOSIT}</Text>
              </View>
              <Text style={[styles.priceNote, { textAlign: 'right' }]}>
                {t.vip.totalNote}
              </Text>
            </View>
            <Pressable style={styles.cta} onPress={submit}>
              <Crown size={18} color="#FFFFFF" />
              <Text style={styles.ctaText}>{t.vip.start}</Text>
            </Pressable>
            <Text style={styles.priceNote}>{t.vip.depositNote}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  muted: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },

  hero: { padding: 16, gap: 6 },
  protoPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4, flexShrink: 1 },
  protoPillText: { fontFamily: fonts.bold, fontSize: 10, color: '#E2E8F0', letterSpacing: 0.4 },
  elitePill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primary, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  elitePillText: { fontFamily: fonts.bold, fontSize: 11, color: '#FFFFFF' },
  heroTitle: { fontFamily: fonts.bold, fontSize: 22, color: '#FFFFFF', marginTop: 8 },
  heroText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: '#CBD5E1' },
  heroFeat: { fontFamily: fonts.semibold, fontSize: 12, color: '#FFFFFF' },

  body: { padding: 16, gap: 12 },
  segment: { flexDirection: 'row', gap: 12, padding: 12 },
  segmentImg: { width: 78, height: 78, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  segTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text, flex: 1 },
  segTag: { alignSelf: 'flex-start', backgroundColor: colors.infoSoft, borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  segTagText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.navy },
  segFeature: { fontFamily: fonts.semibold, fontSize: 12, color: colors.emeraldMid },
  radio: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.cardTint2, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: colors.primary },
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.cardTint2, alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, minWidth: 24, textAlign: 'center' },

  protoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  protoIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  protoTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },

  routeRow: { flexDirection: 'row', gap: 10 },
  routeDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
  routeLabel: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 0.5, marginBottom: 6 },
  inputBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.cardTint, borderRadius: radius.lg, paddingHorizontal: 12, height: 46 },
  input: { flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  timeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.cardTint2, borderRadius: radius.lg, height: 44 },
  timeBtnOn: { backgroundColor: colors.navySurface },
  timeText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.navy },

  priceCard: { backgroundColor: colors.navySurface, borderRadius: radius.xl, padding: 16, gap: 14, marginTop: 8, ...shadows.sheet },
  priceLabel: { fontFamily: fonts.bold, fontSize: 11, color: '#9DD1BE', letterSpacing: 0.5 },
  price: { fontFamily: fonts.extrabold, fontSize: 30, color: '#FFFFFF' },
  priceNote: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: '#CBD5E1' },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary, borderRadius: radius.xl, height: 54, ...shadows.glow },
  ctaText: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },
});
