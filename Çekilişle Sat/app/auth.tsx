import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Alert } from '@/lib/alert';
import { router } from 'expo-router';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { signInWithGoogle } from '@/lib/oauth';
import { colors, spacing } from '@/constants/theme';
import { Button } from '@/components/ui';
import { AuthShell, AuthTitle, Field, LinkText, SocialButton, Divider } from '@/components/auth-shell';

// Giriş ekranı (referans 04). Hesaplar e-posta ile açıldığı için alan e-posta olarak tutuldu.
export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Eksik bilgi', 'E-posta ve şifre alanlarını doldurun');
      return;
    }
    setSubmitting(true);
    const { error } = await signIn(email, password);
    setSubmitting(false);
    if (error) {
      Alert.alert('Giriş yapılamadı', error);
      return;
    }
    router.replace('/(tabs)');
  };

  const google = async () => {
    if (googleBusy) return;
    setGoogleBusy(true);
    const { error } = await signInWithGoogle();
    setGoogleBusy(false);
    if (error) Alert.alert('Google ile giriş yapılamadı', error);
    // Başarılıysa oturum açılır ve AuthGate ana sayfaya yönlendirir
  };

  return (
    <AuthShell>
      <AuthTitle>Hesabına giriş yap</AuthTitle>

      <Field
        icon={<Mail size={18} color={colors.textMuted} />}
        placeholder="E-posta adresi"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Field
        icon={<Lock size={18} color={colors.textMuted} />}
        placeholder="Şifre"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        trailing={
          <TouchableOpacity onPress={() => setShowPassword((v) => !v)} accessibilityLabel="Şifreyi göster">
            {showPassword ? <EyeOff size={18} color={colors.textMuted} /> : <Eye size={18} color={colors.textMuted} />}
          </TouchableOpacity>
        }
      />

      <View style={styles.forgotRow}>
        <LinkText onPress={() => router.push('/reset-password')}>Şifremi unuttum</LinkText>
      </View>

      <Button title="Giriş Yap" onPress={submit} loading={submitting} />

      <Divider label="veya" />

      <SocialButton label="Google ile Giriş Yap" icon={require('@/assets/images/ref/icon-google.png')} onPress={google} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Hesabın yok mu? </Text>
        <LinkText onPress={() => router.push('/register')}>Kayıt Ol</LinkText>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  forgotRow: { alignItems: 'flex-end', marginTop: -spacing.xs },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: spacing.sm },
  footerText: { color: colors.textMuted, fontSize: 14, fontFamily: 'Inter-Regular' },
});
