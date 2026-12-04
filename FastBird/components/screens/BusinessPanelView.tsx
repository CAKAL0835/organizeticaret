import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Linking } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import {
  Store, BadgeCheck, Zap, Package, Timer, ListChecks, ShieldCheck, Phone, RotateCw, CirclePlus, MapPin,
  User, Settings, Languages, LogOut, ChevronRight, Crown, ClipboardList,
} from 'lucide-react-native';
import MotorcycleIcon from '../ui/MotorcycleIcon';
import { supabase } from '../../utils/supabase';
import { dispatchService, CourierRequestRow } from '../../services/dispatch';
import { vehicleById } from '../../constants/vehicles';
import { colors, fonts, radius, shadows, card, type } from '../../constants/theme';
import { useI18n, fmt, tx, useDirIcons } from '../../i18n';

const STATUS: Record<string, { bg: string; fg: string }> = {
  searching: { bg: colors.primarySoft, fg: colors.primaryText },
  accepted: { bg: colors.infoSoft, fg: colors.navy },
  agreed: { bg: colors.emeraldBadge, fg: colors.emerald },
};

const QUICK = ['motorcycle', 'bicycle', 'car', 'vip'];

interface Profile {
  id: string;
  full_name: string;
  user_type: string;
  city: string | null;
  district: string | null;
  neighborhood: string | null;
}

/** Esnaf & Restoran Paneli + profil kısayolları (Stitch "Esnaf ve Restoran Paneli") */
export default function BusinessPanelView() {
  const { t } = useI18n();
  const { Fwd, Back, Chev } = useDirIcons();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [requests, setRequests] = useState<CourierRequestRow[]>([]);
  const [couriers, setCouriers] = useState<Record<string, { full_name: string; phone: string }>>({});
  const [quickType, setQuickType] = useState('motorcycle');

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setProfile(null);
          setRequests([]);
          setLoaded(true);
          return;
        }
        const { data: p } = await supabase
          .from('profiles')
          .select('id, full_name, user_type, city, district, neighborhood')
          .eq('id', user.id)
          .maybeSingle();
        setProfile(p as Profile | null);
        const list = await dispatchService.listMyRequests(user.id).catch(() => []);
        setRequests(list);
        setLoaded(true);

        // Kabul edilmiş taleplerin kurye bilgileri
        const accepted = list.filter((r) => r.requester_id === user.id && (r.status === 'accepted' || r.status === 'agreed'));
        const entries = await Promise.all(
          accepted.map(async (r) => [r.id, await dispatchService.getAcceptedCourier(r.id).catch(() => null)] as const),
        );
        setCouriers(Object.fromEntries(entries.filter(([, c]) => c)) as any);
      })();
    }, []),
  );

  const mine = requests.filter((r) => r.requester_id === profile?.id);
  const active = mine.filter((r) => ['searching', 'accepted', 'agreed'].includes(r.status));
  const today = new Date().toDateString();
  const todayCount = mine.filter((r) => new Date(r.created_at).toDateString() === today).length;
  const matchTimes = mine
    .filter((r) => r.accepted_at)
    .map((r) => (Date.parse(r.accepted_at!) - Date.parse(r.created_at)) / 60000);
  const avgMatch = matchTimes.length ? matchTimes.reduce((a, b) => a + b, 0) / matchTimes.length : null;

  const quickCall = () => {
    if (quickType === 'vip') {
      router.push({ pathname: '/vip-request/create', params: { type: 'car' } });
      return;
    }
    router.push({ pathname: '/request/create', params: { preselectedType: quickType } });
  };

  const logout = async () => {
    await supabase.auth.signOut();
    router.replace('/auth/login');
  };

  const place = [profile?.neighborhood, profile?.district, profile?.city].filter(Boolean).join(', ');

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* İşletme kartı */}
      {profile ? (
        <View style={[card, styles.bizCard]}>
          <View style={styles.bizIcon}>
            <Store size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={styles.row}>
              <Text style={styles.bizName} numberOfLines={1}>{profile.full_name}</Text>
              <BadgeCheck size={18} color={colors.emeraldMid} />
            </View>
            <View style={[styles.row, { flexWrap: 'wrap', gap: 6 }]}>
              <View style={styles.greenPill}>
                <Text style={styles.greenPillText}>{t.business.zeroCommission}</Text>
              </View>
              <Text style={styles.muted}>{profile.user_type === 'courier' ? t.business.courierAccount : t.business.freeAccount}</Text>
            </View>
            {!!place && <Text style={styles.muted} numberOfLines={1}>{place}</Text>}
          </View>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.livePillText}>{t.business.live}</Text>
          </View>
        </View>
      ) : loaded ? (
        <View style={[card, { padding: 16, gap: 10 }]}>
          <Text style={type.h2}>{t.business.welcomeTitle}</Text>
          <Text style={styles.muted}>{t.business.welcomeText}</Text>
          <View style={styles.row}>
            <Pressable style={[styles.smallBtn, { backgroundColor: colors.primary }]} onPress={() => router.push('/auth/login')}>
              <Text style={styles.smallBtnText}>{t.business.login}</Text>
            </Pressable>
            <Pressable style={[styles.smallBtn, { backgroundColor: colors.navySurface }]} onPress={() => router.push('/auth/register')}>
              <Text style={styles.smallBtnText}>{t.business.register}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* İstatistikler */}
      {profile && (
        <View style={styles.stats}>
          {[
            { ...t.business.stats.active, value: String(active.length), Icon: Zap, accent: true },
            { ...t.business.stats.today, value: String(todayCount), Icon: Package, accent: false },
            {
              ...t.business.stats.match,
              value: avgMatch != null ? avgMatch.toFixed(1) : '—',
              unit: avgMatch != null ? t.business.stats.match.unit : '',
              Icon: Timer,
              accent: true,
            },
            { ...t.business.stats.total, value: String(mine.length), Icon: ListChecks, accent: false },
          ].map((s) => (
            <View key={s.label} style={[card, styles.stat]}>
              <View style={styles.rowBetween}>
                <Text style={styles.statLabel}>{s.label}</Text>
                <View style={styles.statIcon}>
                  <s.Icon size={14} color={colors.primaryText} />
                </View>
              </View>
              <Text style={[styles.statValue, s.accent && { color: colors.primary }]}>
                {s.value} <Text style={styles.statUnit}>{s.unit}</Text>
              </Text>
              <Text style={styles.muted}>{s.sub}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Komisyon güvencesi */}
      <View style={styles.guarantee}>
        <View style={styles.guaranteeIcon}>
          <ShieldCheck size={22} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.guaranteeTitle}>{t.business.guaranteeTitle}</Text>
          <Text style={styles.guaranteeText}>{t.business.guaranteeText}</Text>
        </View>
      </View>

      {/* Canlı akış */}
      {profile && (
        <>
          <View style={styles.rowBetween}>
            <View style={styles.row}>
              <View style={styles.orangeDot} />
              <Text style={type.h2}>{t.business.liveFlow}</Text>
            </View>
            <Text style={styles.activeCount}>{fmt(t.business.activeCount, { count: active.length })}</Text>
          </View>

          {active.length === 0 ? (
            <View style={[card, { padding: 16 }]}>
              <Text style={styles.muted}>{t.business.noActive}</Text>
            </View>
          ) : (
            active.map((r) => {
              const st = STATUS[r.status];
              const c = couriers[r.id];
              const v = vehicleById(r.courier_type);
              return (
                <Pressable key={r.id} style={[card, { padding: 14, gap: 8 }]} onPress={() => router.push('/(tabs)/kurye-cagir')}>
                  <View style={styles.rowBetween}>
                    <View style={[styles.row, { flex: 1 }]}>
                      <Text style={styles.orderNo}>{fmt(t.business.requestNo, { id: r.id.slice(0, 4).toUpperCase() })}</Text>
                      <View style={[styles.statusPill, { backgroundColor: st.bg }]}>
                        <Text style={[styles.statusText, { color: st.fg }]}>{tx<string>(t.statuses, r.status, r.status)}</Text>
                      </View>
                    </View>
                    <Text style={styles.muted}>{v ? t.vehicles[v.id].short : ''}</Text>
                  </View>
                  <View style={styles.row}>
                    <MapPin size={14} color={colors.textMuted} />
                    <Text style={[styles.muted, { flex: 1 }]} numberOfLines={1}>{fmt(t.business.delivery, { address: r.dropoff_address })}</Text>
                  </View>
                  {r.status === 'searching' ? (
                    <View style={styles.algoBox}>
                      <RotateCw size={16} color={colors.primary} />
                      <Text style={styles.algoText}>{t.business.algoActive}</Text>
                    </View>
                  ) : c ? (
                    <View style={styles.rowBetween}>
                      <View style={styles.row}>
                        <View style={styles.courierAvatar}>
                          <MotorcycleIcon size={18} color={colors.primaryText} />
                        </View>
                        <View>
                          <Text style={styles.courierName}>{c.full_name}</Text>
                          <Text style={styles.muted}>{v ? t.vehicles[v.id].name : ''}</Text>
                        </View>
                      </View>
                      <Pressable style={styles.callBtn} onPress={() => Linking.openURL(`tel:${c.phone}`)}>
                        <Phone size={16} color={colors.navy} />
                        <Text style={styles.callText}>{t.business.directCall}</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </Pressable>
              );
            })
          )}
        </>
      )}

      {/* Hızlı kurye çağır */}
      <View style={[card, { padding: 16, gap: 12 }]}>
        <View style={styles.rowBetween}>
          <View style={[styles.row, { flex: 1 }]}>
            <View style={styles.plusIcon}>
              <CirclePlus size={20} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={type.h3}>{t.business.quickTitle}</Text>
              <Text style={styles.muted}>{t.business.quickSub}</Text>
            </View>
          </View>
          <View style={styles.greenPill}>
            <Text style={styles.greenPillText}>{t.business.commissionFree}</Text>
          </View>
        </View>

        <Text style={styles.label}>{t.business.vehicleType}</Text>
        <View style={styles.row}>
          {QUICK.map((id) => {
            const on = quickType === id;
            const v = vehicleById(id);
            return (
              <Pressable key={id} style={[styles.quickChip, on && styles.quickChipOn]} onPress={() => setQuickType(id)}>
                {id === 'vip' ? (
                  <Crown size={20} color={on ? '#FFFFFF' : colors.text} />
                ) : v ? (
                  v.Icon({ size: 20, color: on ? '#FFFFFF' : colors.text })
                ) : null}
                <Text style={[styles.quickText, on && { color: '#FFFFFF' }]}>{tx<string>(t.business.quick, id)}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>{t.business.addressLabel}</Text>
        <Pressable style={styles.inputBox} onPress={quickCall}>
          <MapPin size={18} color={colors.primary} />
          <Text style={[styles.input, { color: colors.textSoft }]}>{t.business.addressPick}</Text>
          <Chev size={18} color={colors.textSoft} />
        </Pressable>

        <Pressable style={styles.cta} onPress={quickCall}>
          <MotorcycleIcon size={20} color="#FFFFFF" />
          <Text style={styles.ctaText}>{t.business.callNow}</Text>
        </Pressable>
      </View>

      {/* Hesap */}
      <View style={[card, { paddingVertical: 4 }]}>
        {[
          { Icon: ClipboardList, label: t.business.menu.requests, onPress: () => router.push('/(tabs)/requests') },
          { Icon: User, label: t.business.menu.profile, onPress: () => router.push('/(tabs)/profile') },
          { Icon: Languages, label: t.business.menu.language, onPress: () => router.push('/(tabs)/language') },
          { Icon: Settings, label: t.business.menu.settings, onPress: () => router.push('/(tabs)/settings') },
          ...(profile ? [{ Icon: LogOut, label: t.business.menu.logout, onPress: logout, danger: true }] : []),
        ].map((item, i, arr) => (
          <Pressable key={item.label} style={[styles.menuRow, i < arr.length - 1 && styles.menuDivider]} onPress={item.onPress}>
            <item.Icon size={20} color={'danger' in item ? colors.danger : colors.navy} />
            <Text style={[styles.menuText, 'danger' in item && { color: colors.danger }]}>{item.label}</Text>
            <Chev size={18} color={colors.textSoft} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  muted: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  label: { fontFamily: fonts.bold, fontSize: 11, color: colors.navySoft, letterSpacing: 0.5 },

  bizCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  bizIcon: { width: 52, height: 52, borderRadius: radius.lg, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  bizName: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, flexShrink: 1 },
  greenPill: { backgroundColor: colors.emeraldBadge, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3 },
  greenPillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.emerald },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.emeraldBadge, borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.emeraldSurface },
  livePillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.emerald },
  smallBtn: { flex: 1, borderRadius: radius.lg, paddingVertical: 12, alignItems: 'center' },
  smallBtnText: { fontFamily: fonts.bold, fontSize: 14, color: '#FFFFFF' },

  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { width: '48.5%', padding: 12, gap: 2 },
  statLabel: { fontFamily: fonts.bold, fontSize: 11, color: colors.text, letterSpacing: 0.4 },
  statIcon: { width: 26, height: 26, borderRadius: 8, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text },
  statUnit: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },

  guarantee: { flexDirection: 'row', gap: 12, backgroundColor: colors.emeraldSurface, borderRadius: radius.xl, padding: 14, ...shadows.float },
  guaranteeIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  guaranteeTitle: { fontFamily: fonts.bold, fontSize: 15, color: '#FFFFFF' },
  guaranteeText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: '#E3F4EE', marginTop: 2 },

  orangeDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  activeCount: { fontFamily: fonts.semibold, fontSize: 12, color: colors.primaryText },
  orderNo: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  statusPill: { borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  statusText: { fontFamily: fonts.semibold, fontSize: 11 },
  algoBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.cardTint, borderRadius: radius.lg, padding: 10 },
  algoText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.text, flex: 1 },
  courierAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  courierName: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  callBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.cardTint2, borderRadius: radius.lg, paddingHorizontal: 12, paddingVertical: 9 },
  callText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.navy },

  plusIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  quickChip: { flex: 1, alignItems: 'center', gap: 4, backgroundColor: colors.cardTint, borderRadius: radius.lg, paddingVertical: 10 },
  quickChipOn: { backgroundColor: colors.navySurface },
  quickText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.text },
  inputBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, paddingHorizontal: 12, height: 48 },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary, borderRadius: radius.xl, height: 52, ...shadows.glow },
  ctaText: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },

  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  menuDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  menuText: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
});
