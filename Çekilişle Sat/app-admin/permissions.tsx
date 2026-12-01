import React, { useCallback, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing } from '@/constants/theme';
import { Badge, Button, Card, EmptyState, ScreenHeader, goBack } from '@/components/ui';

interface AdminRow {
  id: string;
  name: string;
  email: string;
}

// Yöneticiler: mevcut yöneticileri listeler; e-postayla kullanıcıya yönetici rolü verir veya kaldırır.
export default function AdminsScreen() {
  const { user: me } = useAuth();
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('profiles').select('id, full_name, email').eq('role', 'admin').order('created_at');
    if (error) Alert.alert('Hata', describeError(error));
    else setAdmins((data ?? []).map((p) => ({ id: p.id, name: p.full_name || '(isimsiz)', email: p.email ?? '' })));
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const setRole = async (profileId: string, role: 'admin' | 'user') => {
    const { error } = await supabase.from('profiles').update({ role }).eq('id', profileId);
    if (error) {
      Alert.alert('Hata', describeError(error));
      return false;
    }
    await load();
    return true;
  };

  const add = async () => {
    const target = email.trim().toLowerCase();
    if (!target) {
      Alert.alert('Hata', 'E-posta adresini girin');
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.from('profiles').select('id, role').ilike('email', target).maybeSingle();
    if (error || !data) {
      setBusy(false);
      Alert.alert('Bulunamadı', 'Bu e-postayla kayıtlı kullanıcı yok');
      return;
    }
    if (data.role === 'admin') {
      setBusy(false);
      Alert.alert('Bilgi', 'Bu kullanıcı zaten yönetici');
      return;
    }
    const ok = await setRole(data.id, 'admin');
    setBusy(false);
    if (ok) setEmail('');
  };

  const remove = (a: AdminRow) => {
    if (a.id === me?.id) {
      Alert.alert('Hata', 'Kendi yönetici yetkinizi kaldıramazsınız');
      return;
    }
    Alert.alert('Yetkiyi Kaldır', `${a.name} artık yönetici olmayacak. Emin misiniz?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Kaldır', style: 'destructive', onPress: () => setRole(a.id, 'user') },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Yöneticiler" onBack={() => goBack('/dashboard')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card style={{ gap: spacing.md }}>
          <Text style={styles.title}>Yönetici ekle</Text>
          <Text style={styles.meta}>Kullanıcı önce uygulamaya kayıt olmuş olmalı.</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Kullanıcının e-posta adresi"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Button title="Yönetici Yap" loading={busy} onPress={add} />
        </Card>

        <Text style={styles.section}>Mevcut Yöneticiler ({admins.length})</Text>
        {loading && <EmptyState text="Yükleniyor..." />}
        {admins.map((a) => (
          <Card key={a.id} style={styles.adminCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{a.name}</Text>
              <Text style={styles.meta}>{a.email}</Text>
            </View>
            {a.id === me?.id ? <Badge label="Siz" tone="navy" /> : <Button title="Kaldır" variant="secondary" onPress={() => remove(a)} style={{ height: 40 }} />}
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  title: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  meta: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Regular' },
  section: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold', marginTop: spacing.sm },
  adminCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 46,
    color: colors.text,
    fontSize: 15,
    fontFamily: 'Inter-Regular',
  },
});
