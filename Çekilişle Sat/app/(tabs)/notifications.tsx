import React, { useCallback, useState } from 'react';
import { describeError } from '@/lib/errors';
import { Alert } from '@/lib/alert';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Bell, ChevronRight } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { AppNotification, fetchNotifications, markNotificationRead, timeAgo } from '@/lib/notifications';
import { PREF_ANNOUNCEMENTS, useBooleanPref } from '@/lib/preferences';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { EmptyState, ScreenHeader, goBack } from '@/components/ui';

export default function NotificationsScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);
  const announcements = useBooleanPref(PREF_ANNOUNCEMENTS, true);
  // Ayarlar'da genel duyurular kapalıysa yalnızca kullanıcıya özel bildirimler gösterilir
  const visible = items.filter((n) => announcements.value || !n.broadcast);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setLoadError(null);
      fetchNotifications(user.id)
        .then(setItems)
        .catch((e) => setLoadError(describeError(e)))
        .finally(() => setLoading(false));
    }, [user])
  );

  const open = async (n: AppNotification) => {
    if (!user || n.isRead) return;
    try {
      await markNotificationRead(n, user.id);
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
    } catch (e) {
      Alert.alert('Okundu olarak işaretlenemedi', describeError(e));
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Bildirimler" onBack={() => goBack()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading && <EmptyState text="Yükleniyor..." />}
        {!loading && loadError && <EmptyState text={loadError} />}
        {!loading && !loadError && visible.length === 0 && <EmptyState text={items.length > 0 ? "Gösterilecek bildirim yok (genel duyurular Ayarlar'dan kapalı)" : "Henüz bildiriminiz yok"} />}

        {visible.map((n) => (
          <TouchableOpacity key={n.id} style={[styles.item, !n.isRead && styles.unread]} activeOpacity={0.85} onPress={() => open(n)}>
            <View style={[styles.icon, !n.isRead && styles.iconOn]}>
              <Bell size={18} color={n.isRead ? colors.navy : colors.white} />
            </View>
            <View style={styles.body}>
              <View style={styles.titleRow}>
                <Text style={styles.title} numberOfLines={1}>{n.title}</Text>
                <Text style={styles.time}>{timeAgo(n.createdAt)}</Text>
              </View>
              <Text style={styles.message}>{n.message}</Text>
            </View>
            <ChevronRight size={18} color={colors.blue} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  item: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow,
  },
  unread: { borderLeftWidth: 3, borderLeftColor: colors.orange },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOn: { backgroundColor: colors.orange },
  body: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1, color: colors.text, fontSize: 15, fontFamily: 'Inter-Bold' },
  time: { color: colors.textMuted, fontSize: 11, fontFamily: 'Inter-Regular' },
  message: { color: colors.textMuted, fontSize: 13, lineHeight: 18, fontFamily: 'Inter-Regular' },
});
