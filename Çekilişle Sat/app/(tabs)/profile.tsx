import { currentLocale } from '@/lib/i18n';
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import {
  User,
  Store,
  Bell,
  MessageCircle,
  Settings,
  HelpCircle,
  Info,
  Lock,
  LogOut,
  ChevronRight,
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { fetchMyListings } from '@/lib/listings';
import { fetchMyTickets } from '@/lib/orders';
import { fetchMyWinIds } from '@/lib/draws';
import { colors, radius, spacing, shadow } from '@/constants/theme';

// Profilim (referans 22): kullanıcı bandı ve menü. Bilgi düzenleme, satıcı işleri ve diğerleri kendi ekranlarında.
export default function ProfileScreen() {
  const { profile, signOut } = useAuth();
  const name = profile?.full_name?.trim() || 'Adınızı ekleyin';
  const email = profile?.email ?? '';
  const initial = (profile?.full_name || email || '?').trim().charAt(0).toUpperCase();

  const logout = () => {
    Alert.alert('Çıkış yap', 'Hesabınızdan çıkmak istiyor musunuz?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/auth');
        },
      },
    ]);
  };

  const { user } = useAuth();
  const [stats, setStats] = useState<{ listings: number; tickets: number; wins: number } | null>(null);

  // Gerçek sayılar; henüz ilan, bilet ya da kazanç yoksa 0 görünür
  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      let active = true;
      Promise.all([fetchMyListings(user.id), fetchMyTickets(user.id), fetchMyWinIds(user.id)])
        .then(([l, t, w]) => active && setStats({ listings: l.length, tickets: t.length, wins: w.length }))
        .catch(() => active && setStats(null));
      return () => {
        active = false;
      };
    }, [user])
  );
  const memberSince = user?.created_at ? new Date(user.created_at).toLocaleDateString(currentLocale()) : null;

  const icon = (Icon: typeof User) => <Icon size={20} color={colors.navy} />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Profilim</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
            <Text style={styles.email} numberOfLines={1}>{email}</Text>
          </View>
        </View>

        {memberSince && <Text style={styles.member}>Üyelik tarihi: {memberSince}</Text>}

        <View style={styles.statsRow}>
          <StatCell value={stats?.listings} label="İlanlarım" />
          <StatCell value={stats?.tickets} label="Biletlerim" />
          <StatCell value={stats?.wins} label="Kazandıklarım" />
        </View>

        <View style={styles.menu}>
          <MenuRow icon={icon(User)} label="Hesap Bilgileri" onPress={() => router.push('/account')} />
          <MenuRow icon={icon(Store)} label="Satıcı Paneli" onPress={() => router.push('/seller')} />
          <MenuRow icon={icon(Bell)} label="Bildirimler" onPress={() => router.push('/notifications')} />
          <MenuRow icon={icon(MessageCircle)} label="Mesajlar" onPress={() => router.push('/messages')} />
          <MenuRow icon={icon(Lock)} label="Güvenlik" onPress={() => router.push('/security')} />
          <MenuRow icon={icon(Settings)} label="Ayarlar" onPress={() => router.push('/settings')} />
          <MenuRow icon={icon(HelpCircle)} label="Yardım & Destek" onPress={() => router.push('/help')} />
          <MenuRow icon={icon(Info)} label="Hakkımızda" onPress={() => router.push('/about')} />
          <MenuRow icon={<LogOut size={20} color={colors.danger} />} label="Çıkış Yap" danger onPress={logout} last />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCell({ value, label }: { value: number | undefined; label: string }) {
  return (
    <View style={styles.statCell}>
      <Text style={styles.statValue}>{value === undefined ? '–' : value.toLocaleString(currentLocale())}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
  danger,
  last,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  danger?: boolean;
  last?: boolean;
}) {
  return (
    <TouchableOpacity style={[styles.menuRow, !last && styles.menuDivider]} onPress={onPress} activeOpacity={0.7}>
      {icon}
      <Text style={[styles.menuLabel, danger && { color: colors.danger }]}>{label}</Text>
      <ChevronRight size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  header: { backgroundColor: colors.navy, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  title: { color: colors.white, fontSize: 22, fontFamily: 'Inter-Bold' },
  scroll: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.lg,
    minHeight: '100%',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.sm },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontSize: 34, fontFamily: 'Inter-Bold' },
  name: { color: colors.navy, fontSize: 20, fontFamily: 'Inter-Bold' },
  email: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Regular', marginTop: 2 },
  member: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular', marginTop: -spacing.sm },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  statCell: { flex: 1, backgroundColor: colors.white, borderRadius: radius.md, paddingVertical: spacing.md, alignItems: 'center', gap: 2, ...shadow },
  statValue: { color: colors.navy, fontSize: 20, fontFamily: 'Inter-Bold' },
  statLabel: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  menu: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden', ...shadow },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 16 },
  menuDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  menuLabel: { flex: 1, color: colors.navy, fontSize: 15, fontFamily: 'Inter-SemiBold' },
});
