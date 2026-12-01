import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users, FileText, Ticket, Wallet, Bell, Trophy, ShieldCheck, ChevronRight, LogOut, Settings, Images, CalendarClock, Banknote } from 'lucide-react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { timeAgo } from '@/lib/notifications';
import { formatUsd } from '@/lib/fx';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Card, EmptyState, ScreenHeader } from '@/components/ui';

const ACTION_LABELS: Record<string, string> = {
  listing_approved: 'İlan onaylandı',
  listing_rejected: 'İlan reddedildi',
  draw_run: 'Çekiliş yapıldı',
};

const ACTIONS = [
  { title: 'İlan Onayları', Icon: FileText, route: '/listings' },
  { title: 'Tüm İlanlar', Icon: Ticket, route: '/all-listings' },
  { title: 'Çekiliş Raporu', Icon: CalendarClock, route: '/draw-reports' },
  { title: 'Çekiliş Sonuçları', Icon: Trophy, route: '/results' },
  { title: 'Ödemeler ve İadeler', Icon: Banknote, route: '/payouts' },
  { title: 'Kur ve Ödemeler', Icon: Wallet, route: '/rates' },
  { title: 'Uygulama Ayarları', Icon: Settings, route: '/app-settings' },
  { title: 'Ana Sayfa Slider', Icon: Images, route: '/slides' },
  { title: 'Kullanıcılar', Icon: Users, route: '/users' },
  { title: 'Bildirim Gönder', Icon: Bell, route: '/notifications' },
  { title: 'Yöneticiler', Icon: ShieldCheck, route: '/permissions' },
] as const;

// Bu uygulamanın rota ağacı (app-admin/) kullanıcı uygulamasındakinden ayrı olduğundan tür üretimi kapalıdır.
const go = (path: string) => router.push(path as never);

// Yönetim paneli: gerçek sayılar, hızlı işlemler ve son işlem kayıtları.
export default function AdminDashboardScreen() {
  const { signOut } = useAuth();
  const [counts, setCounts] = useState({ users: 0, pending: 0, ready: 0, tickets: 0, revenue: 0 });
  const [activities, setActivities] = useState<{ id: string; action: string; entity: string; time: string }[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const [users, pending, ready, tickets, paid, audit] = await Promise.all([
          supabase.from('profiles').select('id', { count: 'exact', head: true }),
          supabase.from('listings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
          supabase.from('listings').select('id', { count: 'exact', head: true }).eq('status', 'sold_out'),
          supabase.from('tickets').select('id', { count: 'exact', head: true }),
          supabase.from('orders').select('amount').eq('status', 'paid'),
          supabase.from('audit_log').select('id, action, entity, created_at').order('created_at', { ascending: false }).limit(6),
        ]);
        if (!active) return;
        const failed = [users, pending, ready, tickets, paid, audit].find((r) => r.error);
        if (failed?.error) Alert.alert('Veriler yüklenemedi', describeError(failed.error));
        setCounts({
          users: users.count ?? 0,
          pending: pending.count ?? 0,
          ready: ready.count ?? 0,
          tickets: tickets.count ?? 0,
          revenue: (paid.data ?? []).reduce((sum, o) => sum + Number(o.amount), 0),
        });
        setActivities(
          (audit.data ?? []).map((a) => ({
            id: String(a.id),
            action: ACTION_LABELS[a.action] ?? a.action,
            entity: a.entity ?? '',
            time: timeAgo(a.created_at),
          }))
        );
      })();
      return () => {
        active = false;
      };
    }, [])
  );

  const stats = [
    { label: 'Kullanıcı', value: counts.users.toLocaleString('tr-TR'), Icon: Users },
    { label: 'Onay Bekleyen İlan', value: counts.pending.toLocaleString('tr-TR'), Icon: FileText },
    { label: 'Satılan Bilet', value: counts.tickets.toLocaleString('tr-TR'), Icon: Ticket },
    { label: 'Ödenen Tutar ($ karşılığı)', value: formatUsd(counts.revenue), Icon: Wallet },
  ];

  const logout = () =>
    Alert.alert('Çıkış yap', 'Yönetim panelinden çıkmak istiyor musunuz?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/login' as never);
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        title="Yönetim Paneli"
        right={
          <TouchableOpacity onPress={logout} hitSlop={10} accessibilityLabel="Çıkış yap">
            <LogOut size={22} color={colors.white} />
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.statsGrid}>
          {stats.map(({ label, value, Icon }) => (
            <View key={label} style={styles.stat}>
              <View style={styles.statIcon}>
                <Icon size={20} color={colors.white} />
              </View>
              <Text style={styles.statValue}>{value}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {(counts.pending > 0 || counts.ready > 0) && (
          <Card style={styles.todo}>
            <Text style={styles.sectionTitle}>Bekleyen İşler</Text>
            {counts.pending > 0 && (
              <TouchableOpacity style={styles.todoRow} onPress={() => go('/listings')}>
                <Text style={styles.todoText}>{counts.pending} ilan onay bekliyor</Text>
                <ChevronRight size={18} color={colors.blue} />
              </TouchableOpacity>
            )}
            {counts.ready > 0 && (
              <TouchableOpacity style={styles.todoRow} onPress={() => go('/results')}>
                <Text style={styles.todoText}>{counts.ready} çekiliş yapılmaya hazır</Text>
                <ChevronRight size={18} color={colors.blue} />
              </TouchableOpacity>
            )}
          </Card>
        )}

        <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
        <View style={styles.menu}>
          {ACTIONS.map(({ title, Icon, route }, i) => (
            <TouchableOpacity
              key={title}
              style={[styles.menuRow, i < ACTIONS.length - 1 && styles.divider]}
              activeOpacity={0.7}
              onPress={() => go(route)}>
              <Icon size={20} color={colors.navy} />
              <Text style={styles.menuLabel}>{title}</Text>
              <ChevronRight size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Son İşlemler</Text>
        {activities.length === 0 && <EmptyState text="Henüz işlem kaydı yok" />}
        {activities.length > 0 && (
          <View style={styles.menu}>
            {activities.map((a, i) => (
              <View key={a.id} style={[styles.menuRow, i < activities.length - 1 && styles.divider]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuLabel}>{a.action}</Text>
                  {!!a.entity && <Text style={styles.muted}>{a.entity}</Text>}
                </View>
                <Text style={styles.muted}>{a.time}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 40 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  stat: { width: '47.5%', backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.xs, ...shadow },
  statIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  statValue: { color: colors.navy, fontSize: 22, fontFamily: 'Inter-Bold', marginTop: spacing.xs },
  statLabel: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  todo: { gap: spacing.sm },
  todoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.xs },
  todoText: { color: colors.orange, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  sectionTitle: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold', marginTop: spacing.sm },
  menu: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden', ...shadow },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  menuLabel: { flex: 1, color: colors.navy, fontSize: 15, fontFamily: 'Inter-SemiBold' },
  muted: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
});
