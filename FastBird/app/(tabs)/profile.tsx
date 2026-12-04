import { clearLocalSession } from '../../utils/session';
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Share, Alert, Platform } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Share2, Gift, Pencil, Shield, LogOut, TrendingUp, ListChecks, CircleCheck, CircleX, Zap, IdCard } from 'lucide-react-native';
import AppHeader from '../../components/ui/AppHeader';
import { supabase } from '../../utils/supabase';
import { dispatchService, CourierRequestRow } from '../../services/dispatch';
import { useI18n, fmt, useDirIcons } from '../../i18n';
import { colors, fonts, radius, shadows, card, type } from '../../constants/theme';

interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  user_type: 'business' | 'courier' | 'admin';
}

const REFERRAL_BASE = 'https://fastbird.app/ref/';

export default function ProfileScreen() {
  const { t } = useI18n();
  const { Chev } = useDirIcons();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [requests, setRequests] = useState<CourierRequestRow[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setProfile(null);
          setLoaded(true);
          return;
        }
        const { data } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, user_type')
          .eq('id', user.id)
          .maybeSingle();
        setProfile(data as Profile | null);
        setRequests(await dispatchService.listMyRequests(user.id).catch(() => []));
        setLoaded(true);
      })();
    }, []),
  );

  const logout = async () => {
    const doLogout = async () => {
      await supabase.auth.signOut().catch(() => {});
      await clearLocalSession();
      router.replace('/auth/login');
    };
    if (Platform.OS === 'web') {
      if (window.confirm(t.profile.logoutConfirm)) doLogout();
      return;
    }
    Alert.alert(t.profile.logout, t.profile.logoutConfirm, [
      { text: t.common.cancel, style: 'cancel' },
      { text: t.profile.logout, style: 'destructive', onPress: doLogout },
    ]);
  };

  const share = async () => {
    const link = REFERRAL_BASE + (profile?.id.slice(0, 8) ?? '');
    try {
      await Share.share({ message: fmt(t.profile.inviteMessage, { link }), url: link });
    } catch {
      Alert.alert(t.common.error, t.profile.shareError);
    }
  };

  const stats = [
    { label: t.profile.stats.total, value: requests.length, Icon: ListChecks, color: colors.navy },
    {
      label: t.profile.stats.active,
      value: requests.filter((r) => ['searching', 'accepted', 'agreed'].includes(r.status)).length,
      Icon: Zap,
      color: colors.primary,
    },
    {
      label: t.profile.stats.completed,
      value: requests.filter((r) => r.status === 'completed' || r.status === 'agreed').length,
      Icon: CircleCheck,
      color: colors.emeraldMid,
    },
    {
      label: t.profile.stats.cancelled,
      value: requests.filter((r) => r.status === 'cancelled' || r.status === 'no_courier').length,
      Icon: CircleX,
      color: colors.danger,
    },
  ];

  const accountType =
    profile?.user_type === 'courier'
      ? t.profile.courierAccount
      : profile?.user_type === 'admin'
        ? t.profile.adminAccount
        : t.profile.businessAccount;

  return (
    <View style={styles.container}>
      <AppHeader title={t.profile.title} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {loaded && !profile ? (
          <View style={[card, { padding: 16, gap: 10 }]}>
            <Text style={type.h2}>{t.profile.notLoggedIn}</Text>
            <Pressable style={styles.primaryBtn} onPress={() => router.push('/auth/login')}>
              <Text style={styles.primaryBtnText}>{t.profile.login}</Text>
            </Pressable>
          </View>
        ) : profile ? (
          <>
            {/* Kullanıcı kartı */}
            <View style={[card, styles.userCard]}>
              <View style={styles.avatar}>
                <User size={30} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name} numberOfLines={1}>{profile.full_name}</Text>
                <Text style={styles.muted} numberOfLines={1}>{profile.email}</Text>
                <View style={styles.typePill}>
                  <Text style={styles.typePillText}>{accountType}</Text>
                </View>
              </View>
              <Pressable style={styles.editBtn} onPress={() => router.push('/profile/edit')}>
                <Pencil size={18} color={colors.primary} />
              </Pressable>
            </View>

            {/* Kurye belgeleri */}
            {profile.user_type === 'courier' && (
              <Pressable style={[card, styles.row, { padding: 14 }]} onPress={() => router.push('/courier-docs' as any)}>
                <View style={styles.oppIcon}>
                  <IdCard size={20} color={colors.emerald} />
                </View>
                <Text style={[styles.menuText, { flex: 1 }]}>{t.ai.docsTitle}</Text>
                <Chev size={18} color={colors.textSoft} />
              </Pressable>
            )}

            {/* İstatistikler (gerçek talepler) */}
            <View style={styles.stats}>
              {stats.map((s) => (
                <View key={s.label} style={[card, styles.stat]}>
                  <View style={[styles.statIcon, { backgroundColor: s.color }]}>
                    <s.Icon size={16} color="#FFFFFF" />
                  </View>
                  <Text style={styles.statValue}>{s.value}</Text>
                  <Text style={styles.muted}>{s.label}</Text>
                </View>
              ))}
            </View>

            {/* Davet */}
            <View style={styles.invite}>
              <View style={styles.row}>
                <Gift size={22} color={colors.primary} />
                <Text style={type.h3}>{t.profile.inviteTitle}</Text>
              </View>
              <Text style={styles.muted}>{t.profile.inviteText}</Text>
              <Pressable style={styles.primaryBtn} onPress={share}>
                <Share2 size={18} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>{t.profile.inviteShare}</Text>
              </Pressable>
            </View>

            {/* Fırsatlar */}
            <Pressable style={[card, styles.row, { padding: 14 }]} onPress={() => router.push('/(tabs)/firsatlar')}>
              <View style={styles.oppIcon}>
                <TrendingUp size={20} color={colors.emerald} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.menuText}>{t.profile.oppTitle}</Text>
                <Text style={styles.muted}>{t.profile.oppSub}</Text>
              </View>
              <Chev size={18} color={colors.textSoft} />
            </Pressable>

            <Pressable style={styles.logoutBtn} onPress={logout}>
              <LogOut size={18} color={colors.danger} />
              <Text style={styles.logoutText}>{t.profile.logout}</Text>
            </Pressable>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  muted: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  userCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primaryDark, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  typePill: { alignSelf: 'flex-start', backgroundColor: colors.primarySoft, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3, marginTop: 6 },
  typePillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.primaryText },
  editBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { width: '48.5%', padding: 12, gap: 4 },
  statIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text },
  invite: { backgroundColor: colors.cardTint, borderRadius: radius.xl, padding: 16, gap: 10 },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary, borderRadius: radius.xl, height: 50, ...shadows.glow },
  primaryBtnText: { fontFamily: fonts.bold, fontSize: 15, color: '#FFFFFF' },
  oppIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.emeraldSoft, alignItems: 'center', justifyContent: 'center' },
  menuText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.dangerSoft, borderRadius: radius.xl, height: 50 },
  logoutText: { fontFamily: fonts.bold, fontSize: 15, color: colors.danger },
});
