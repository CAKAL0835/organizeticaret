import React, { useState } from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing } from '@/constants/theme';
import { Button, Card, ScreenHeader, goBack } from '@/components/ui';

// Güvenlik: şifre değiştirme, e-postaya gönderilen yenileme bağlantısıyla yapılır.
export default function SecurityScreen() {
  const { profile, resetPassword } = useAuth();
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!profile?.email) return;
    setSending(true);
    const { error } = await resetPassword(profile.email);
    setSending(false);
    if (error) {
      Alert.alert('Gönderilemedi', error);
      return;
    }
    Alert.alert('Gönderildi', 'Şifre yenileme bağlantısı e-posta adresinize gönderildi.');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Güvenlik" onBack={() => goBack('/(tabs)/profile')} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ gap: spacing.md }}>
          <Text style={styles.title}>Şifreyi değiştir</Text>
          <Text style={styles.text}>
            {`${profile?.email ?? 'E-posta adresinize'} adresine bir şifre yenileme bağlantısı göndeririz. Bağlantıyı açarak yeni şifrenizi belirleyebilirsiniz.`}
          </Text>
          <Button title="Bağlantı Gönder" loading={sending} onPress={send} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, minHeight: '100%' },
  title: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold' },
  text: { color: colors.textMuted, fontSize: 14, lineHeight: 21, fontFamily: 'Inter-Regular' },
});
