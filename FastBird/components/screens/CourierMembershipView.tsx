import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import {
  Zap, HandCoins, Gauge, PhoneCall, BadgeCheck, CircleCheck, Store, Timer, IdCard, FileText, LocateFixed, Rocket, Check,
} from 'lucide-react-native';
import CourierOnlineToggle from '../CourierOnlineToggle';
import MotorcycleIcon from '../ui/MotorcycleIcon';
import { supabase } from '../../utils/supabase';
import { dispatchService } from '../../services/dispatch';
import { VEHICLES, PACKAGES, PackageId, packageFor } from '../../constants/vehicles';
import { colors, fonts, radius, shadows, card, type } from '../../constants/theme';
import { useI18n, fmt } from '../../i18n';
import { LEGAL_LINKS } from '../../constants/legal';

const PKG_ICONS: Record<PackageId, (p: { size: number; color: string }) => React.ReactElement> = {
  light: (p) => VEHICLES[1].Icon(p),
  standard: (p) => <MotorcycleIcon {...p} />,
  vip: (p) => VEHICLES[5].Icon(p),
};

interface Membership {
  vehicle_types: string[];
  membership_expires_at: string | null;
}

/** Kurye Ol: üyelik paketleri + 3 adımda başvuru (Stitch "Kurye Üyelik Paketleri") */
export default function CourierMembershipView() {
  const { t, locale, lang } = useI18n();
  const [selected, setSelected] = useState<string[]>(['motorcycle']);
  const [accepted, setAccepted] = useState(false);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [userType, setUserType] = useState<string | null>(null);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        dispatchService.countOnlineCouriers().then(setOnlineCount);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setUserType(null);
          setMembership(null);
          return;
        }
        const [{ data: profile }, { data: status }] = await Promise.all([
          supabase.from('profiles').select('user_type').eq('id', user.id).maybeSingle(),
          supabase.from('courier_status').select('vehicle_types, membership_expires_at').eq('courier_id', user.id).maybeSingle(),
        ]);
        setUserType(profile?.user_type ?? null);
        setMembership(status ?? null);
        if (status?.vehicle_types?.length) setSelected(status.vehicle_types);
      })();
    }, []),
  );

  const pkg = packageFor(selected);
  const active = membership?.membership_expires_at && new Date(membership.membership_expires_at) > new Date();

  const toggleVehicle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const choosePackage = (p: PackageId) => {
    if (pkg === p) return;
    const first = VEHICLES.find((v) => v.pkg === p);
    if (first) setSelected([first.id]);
  };

  const apply = async () => {
    if (!pkg) {
      Alert.alert(t.membership.chooseVehicleTitle, t.membership.chooseVehicleText);
      return;
    }
    if (!accepted) {
      Alert.alert(t.membership.consentTitle, t.membership.consentText);
      return;
    }
    if (!userType) {
      Alert.alert(t.membership.accountTitle, t.membership.accountText, [
        { text: t.membership.login, onPress: () => router.push('/auth/login') },
        { text: t.membership.register, onPress: () => router.push('/auth/register') },
      ]);
      return;
    }
    if (userType !== 'courier') {
      Alert.alert(t.membership.notCourierTitle, t.membership.notCourierText);
      return;
    }
    router.push({
      pathname: '/auth/payment',
      params: { userTypes: JSON.stringify(selected), amount: String(PACKAGES[pkg].price), isSetup: 'true' },
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.pill}>
          <Zap size={12} color={colors.primaryText} fill={colors.primaryText} />
          <Text style={styles.pillText}>{t.membership.pill}</Text>
        </View>
        <Text style={type.h1}>{t.membership.heroTitle}</Text>
        <Text style={[styles.heroText]}>{t.membership.heroText}</Text>
        <View style={styles.stats}>
          {[HandCoins, Gauge, PhoneCall].map((Icon, i) => ({ Icon, ...t.membership.stats[i] })).map((s) => (
            <View key={s.title} style={styles.stat}>
              <s.Icon size={18} color={colors.primaryText} />
              <Text style={styles.statTitle}>{s.title}</Text>
              <Text style={styles.statSub}>{s.sub}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Banner */}
      <LinearGradient colors={['#13304F', colors.navySurface]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
        <MotorcycleIcon size={64} color="rgba(255,255,255,0.18)" />
        <View style={styles.bannerRow}>
          <View style={styles.row}>
            <View style={styles.liveDot} />
            <Text style={styles.bannerText}>
              {onlineCount != null && onlineCount > 0
                ? fmt(t.membership.bannerOnline, { count: onlineCount })
                : t.membership.bannerDefault}
            </Text>
          </View>
          <View style={styles.bannerPill}>
            <Text style={styles.bannerPillText}>{t.membership.liveNet}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Aktif üyelik */}
      {active && (
        <>
          <View style={[styles.activeCard]}>
            <BadgeCheck size={22} color={colors.emerald} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeTitle}>{t.membership.activeTitle}</Text>
              <Text style={styles.activeText}>
                {fmt(t.membership.activeText, {
                  date: new Date(membership!.membership_expires_at!).toLocaleDateString(locale),
                  list: membership!.vehicle_types
                    .map((id) => (t.vehicles as Record<string, { short: string }>)[id]?.short ?? id)
                    .join(', '),
                })}
              </Text>
            </View>
          </View>
          <CourierOnlineToggle />
        </>
      )}

      {/* Paketler */}
      <View style={styles.sectionHead}>
        <View style={{ flex: 1 }}>
          <Text style={type.h2}>{t.membership.packagesTitle}</Text>
          <Text style={styles.muted}>{t.membership.packagesSub}</Text>
        </View>
        <BadgeCheck size={22} color={colors.primary} />
      </View>

      {(Object.keys(PACKAGES) as PackageId[]).map((id) => {
        const p = { ...PACKAGES[id], ...t.packages[id] };
        const sel = pkg === id;
        const popular = id === 'standard';
        return (
          <Pressable key={id} style={[card, styles.pkg, sel && styles.pkgSelected]} onPress={() => choosePackage(id)}>
            {popular && (
              <View style={styles.popular}>
                <Text style={styles.popularText}>{t.membership.popular}</Text>
              </View>
            )}
            <View style={styles.row}>
              <View style={[styles.pkgIcon, sel && { backgroundColor: colors.primaryDark }]}>
                {PKG_ICONS[id]({ size: 22, color: sel ? '#FFFFFF' : colors.navy })}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.pkgTitle}>{p.title}</Text>
                <Text style={styles.muted}>{p.subtitle}</Text>
              </View>
              <Text style={styles.price}>
                ${p.price}
                <Text style={styles.perMonth}> {t.common.perMonth}</Text>
              </Text>
            </View>
            <View style={[styles.rowBetween, { marginTop: 10 }]}>
              <View style={[styles.row, { flex: 1 }]}>
                <CircleCheck size={16} color={colors.emeraldMid} />
                <Text style={styles.perk}>{p.perk}</Text>
              </View>
              <View style={[styles.radio, sel && styles.radioOn]}>{sel && <Check size={14} color="#FFFFFF" />}</View>
            </View>
          </Pressable>
        );
      })}

      <View style={styles.freeCard}>
        <View style={styles.freeIcon}>
          <Store size={20} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.freeTitle}>{t.membership.freeTitle}</Text>
          <Text style={styles.freeText}>{t.membership.freeText}</Text>
        </View>
      </View>

      {/* 3 adımda başvuru */}
      <View style={[card, { padding: 16 }]}>
        <View style={[styles.rowBetween, { flexWrap: 'wrap' }]}>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.applyLabel}>{t.membership.applyLabel}</Text>
            <Text style={type.h2}>{t.membership.applyTitle}</Text>
          </View>
          <View style={[styles.row, { flexShrink: 1 }]}>
            <Timer size={16} color={colors.text} />
            <Text style={[styles.muted, { flexShrink: 1 }]}>{t.membership.duration}</Text>
          </View>
        </View>

        <View style={[styles.stepHead, { marginTop: 16, flexWrap: 'wrap' }]}>
          <View style={styles.stepNum}><Text style={styles.stepNumText}>1</Text></View>
          <Text style={[styles.stepTitle, { flexShrink: 1 }]}>{t.membership.step1}</Text>
          <Text style={[styles.muted, { width: '100%', marginLeft: 36, marginTop: -4 }]}>{t.membership.multi}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
          {VEHICLES.map((v) => {
            const on = selected.includes(v.id);
            return (
              <Pressable key={v.id} style={[styles.chip, on && styles.chipOn]} onPress={() => toggleVehicle(v.id)}>
                <v.Icon size={20} color={on ? '#FFFFFF' : colors.text} />
                <Text style={[styles.chipText, on && { color: '#FFFFFF' }]}>{t.vehicles[v.id].short}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={[styles.stepHead, { marginTop: 16 }]}>
          <View style={styles.stepNum}><Text style={styles.stepNumText}>2</Text></View>
          <Text style={styles.stepTitle}>{t.membership.step2}</Text>
        </View>
        <View style={styles.row}>
          {[
            { Icon: IdCard, title: t.membership.idDoc, sub: t.membership.idDocSub },
            { Icon: FileText, title: t.membership.license, sub: t.membership.licenseSub },
          ].map((d) => (
            <View key={d.title} style={styles.docTile}>
              <d.Icon size={22} color={colors.navySoft} />
              <Text style={styles.docTitle}>{d.title}</Text>
              <Text style={styles.docSub}>{d.sub}</Text>
            </View>
          ))}
        </View>
        <Text style={[styles.muted, { marginTop: 6 }]}>{t.membership.docsNote}</Text>

        <View style={[styles.stepHead, { marginTop: 16 }]}>
          <View style={styles.stepNum}><Text style={styles.stepNumText}>3</Text></View>
          <Text style={styles.stepTitle}>{t.membership.step3}</Text>
        </View>
        <View style={styles.regionBox}>
          <LocateFixed size={18} color={colors.primary} />
          <Text style={[styles.muted, { flex: 1, color: colors.text }]}>
            {t.membership.regionText}
          </Text>
        </View>

        <Pressable style={[styles.row, { marginTop: 16, alignItems: 'flex-start' }]} onPress={() => setAccepted((a) => !a)}>
          <View style={[styles.checkbox, accepted && styles.checkboxOn]}>
            {accepted && <Check size={14} color="#FFFFFF" />}
          </View>
          <Text style={[styles.muted, { flex: 1, color: colors.text }]}>
            {t.membership.consent}
          </Text>
        </Pressable>
        <View style={{ marginTop: 8, marginLeft: 30, gap: 6 }}>
          <Pressable hitSlop={8} onPress={() => router.push({ pathname: '/legal' as any, params: { type: 'contract' } })}>
            <Text style={styles.legalLink}>{(LEGAL_LINKS[lang] ?? LEGAL_LINKS.en).contract}</Text>
          </Pressable>
          <Pressable hitSlop={8} onPress={() => router.push({ pathname: '/legal' as any, params: { type: 'kvkk' } })}>
            <Text style={styles.legalLink}>{(LEGAL_LINKS[lang] ?? LEGAL_LINKS.en).kvkk}</Text>
          </Pressable>
        </View>

        <Pressable style={styles.cta} onPress={apply}>
          <Rocket size={20} color="#FFFFFF" />
          <Text style={styles.ctaText}>
            {active ? t.membership.ctaRenew : t.membership.ctaApply}
            {pkg ? ` · $${PACKAGES[pkg].price}${t.common.perMonth}` : ''}
          </Text>
        </Pressable>
        <Text style={[styles.muted, { textAlign: 'center', marginTop: 8 }]}>{t.membership.cancelAnytime}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  muted: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },

  hero: { backgroundColor: colors.cardTint2, borderRadius: radius.xl, padding: 16 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: colors.primarySoft, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10 },
  pillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.primaryText, letterSpacing: 0.4 },
  heroText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.textMuted, marginTop: 8 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 14 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: 10, alignItems: 'center', gap: 2 },
  statTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.text, textAlign: 'center' },
  statSub: { fontFamily: fonts.regular, fontSize: 11, color: colors.textMuted },

  banner: { height: 120, borderRadius: radius.xl, padding: 14, justifyContent: 'space-between', alignItems: 'flex-end', overflow: 'hidden', ...shadows.float },
  bannerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch', gap: 8 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  bannerText: { fontFamily: fonts.semibold, fontSize: 13, color: '#FFFFFF', flexShrink: 1 },
  bannerPill: { backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: radius.md, paddingHorizontal: 8, paddingVertical: 4 },
  bannerPillText: { fontFamily: fonts.bold, fontSize: 11, color: '#FFFFFF' },

  activeCard: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: colors.emeraldSoft, borderRadius: radius.xl, padding: 14 },
  activeTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.emerald },
  activeText: { fontFamily: fonts.regular, fontSize: 12, color: colors.text, marginTop: 2 },

  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  pkg: { padding: 14 },
  pkgSelected: { borderColor: colors.primary, borderWidth: 1.5, backgroundColor: colors.primarySoft },
  popular: { position: 'absolute', top: -11, alignSelf: 'center', backgroundColor: colors.primaryDark, borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 3 },
  popularText: { fontFamily: fonts.bold, fontSize: 10, color: '#FFFFFF', letterSpacing: 0.4 },
  pkgIcon: { width: 44, height: 44, borderRadius: radius.lg, backgroundColor: colors.cardTint2, alignItems: 'center', justifyContent: 'center' },
  pkgTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  price: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text },
  perMonth: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
  perk: { fontFamily: fonts.medium, fontSize: 12, color: colors.text, flexShrink: 1 },
  radio: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.cardTint2, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: colors.primary },

  freeCard: { flexDirection: 'row', gap: 12, backgroundColor: colors.emeraldSoft, borderRadius: radius.xl, padding: 14 },
  freeIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.emeraldSurface, alignItems: 'center', justifyContent: 'center' },
  freeTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  freeText: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted, marginTop: 4 },

  applyLabel: { fontFamily: fonts.bold, fontSize: 11, color: colors.primaryText, letterSpacing: 0.6 },
  stepHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  stepNum: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.cardTint2, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontFamily: fonts.bold, fontSize: 12, color: colors.navy },
  stepTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  chip: { alignItems: 'center', gap: 4, backgroundColor: colors.cardTint, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 10, minWidth: 74 },
  chipOn: { backgroundColor: colors.primary, ...shadows.glow },
  chipText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.text },
  docTile: { flex: 1, alignItems: 'center', gap: 4, backgroundColor: colors.cardTint, borderRadius: radius.lg, padding: 14 },
  docTitle: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  docSub: { fontFamily: fonts.regular, fontSize: 11, color: colors.textMuted },
  regionBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.cardTint, borderRadius: radius.lg, padding: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  legalLink: { fontFamily: fonts.bold, fontSize: 13, color: colors.primary, textDecorationLine: 'underline' },
  checkboxOn: { backgroundColor: colors.primary },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary, borderRadius: radius.xl, minHeight: 54, paddingHorizontal: 12, marginTop: 16, ...shadows.glow },
  ctaText: { fontFamily: fonts.bold, fontSize: 15, color: '#FFFFFF', textAlign: 'center', flexShrink: 1 },
});
