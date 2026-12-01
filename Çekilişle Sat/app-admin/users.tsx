import React, { useCallback, useMemo, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search } from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Badge, Button, Card, Chip, EmptyState, ScreenHeader, goBack } from '@/components/ui';

interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  active: boolean;
  role: 'user' | 'admin';
}

type Filter = 'all' | 'active' | 'suspended';

// Kullanıcı yönetimi: arama, filtre ve hesabı askıya alma / yeniden etkinleştirme.
export default function UsersManagementScreen() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      supabase
        .from('profiles')
        .select('id, full_name, email, phone, role, is_active, created_at')
        .order('created_at', { ascending: false })
        .then(({ data, error }) => {
          if (!active) return;
          if (error) {
            Alert.alert('Hata', describeError(error));
          } else {
            setUsers(
              (data ?? []).map((p) => ({
                id: p.id,
                name: p.full_name || '(isimsiz)',
                email: p.email ?? '',
                phone: p.phone ?? '-',
                createdAt: p.created_at,
                active: p.is_active,
                role: p.role,
              }))
            );
          }
          setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  const toggle = (u: UserRow) => {
    if (u.id === me?.id) {
      Alert.alert('Hata', 'Kendi hesabınızı askıya alamazsınız');
      return;
    }
    const suspend = u.active;
    Alert.alert(suspend ? 'Hesabı Askıya Al' : 'Hesabı Etkinleştir', `${u.name} için işlem yapılsın mı?`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Evet',
        style: suspend ? 'destructive' : 'default',
        onPress: async () => {
          const { error } = await supabase.from('profiles').update({ is_active: !suspend }).eq('id', u.id);
          if (error) {
            Alert.alert('Hata', describeError(error));
            return;
          }
          setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, active: !suspend } : x)));
        },
      },
    ]);
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matches = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const byFilter = filter === 'all' || (filter === 'active' ? u.active : !u.active);
      return matches && byFilter;
    });
  }, [users, query, filter]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Kullanıcılar" onBack={() => goBack('/dashboard')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.searchBox}>
          <Search size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Ad veya e-posta ara..."
            value={query}
            onChangeText={setQuery}
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.chips}>
          <Chip label="Tümü" active={filter === 'all'} onPress={() => setFilter('all')} />
          <Chip label="Aktif" active={filter === 'active'} onPress={() => setFilter('active')} />
          <Chip label="Askıda" active={filter === 'suspended'} onPress={() => setFilter('suspended')} />
        </View>

        <Text style={styles.count}>{shown.length} kullanıcı</Text>
        {loading && <EmptyState text="Yükleniyor..." />}
        {!loading && shown.length === 0 && <EmptyState text="Kullanıcı bulunamadı" />}

        {shown.map((u) => (
          <Card key={u.id} style={styles.card}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{u.name}</Text>
                <Text style={styles.meta}>{u.email}</Text>
                <Text style={styles.meta}>
                  {u.phone} · Kayıt: {new Date(u.createdAt).toLocaleDateString('tr-TR')}
                </Text>
              </View>
              <View style={{ gap: spacing.xs, alignItems: 'flex-end' }}>
                {u.role === 'admin' && <Badge label="Yönetici" tone="navy" />}
                <Badge label={u.active ? 'Aktif' : 'Askıda'} tone={u.active ? 'success' : 'muted'} />
              </View>
            </View>
            {u.id !== me?.id && (
              <Button title={u.active ? 'Askıya Al' : 'Etkinleştir'} variant="secondary" onPress={() => toggle(u)} />
            )}
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 40 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 46,
    ...shadow,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15, fontFamily: 'Inter-Regular' },
  chips: { flexDirection: 'row', gap: spacing.sm },
  count: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  card: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  name: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  meta: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Regular', marginTop: 2 },
});
