import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Alert } from '@/lib/alert';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing } from '@/constants/theme';
import { Button } from '@/components/ui';
import { AuthShell, AuthTitle, AuthText, Field, LinkText } from '@/components/auth-shell';

// Yönetici girişi. Rol sunucudaki profiles tablosundan okunur; yönetici değilse oturum kapatılır.
export default function AdminLoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Hata', 'E-posta ve şifre gerekli');
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await signIn(email, password);
      if (error) {
        Alert.alert('Giriş yapılamadı', error);
        return;
      }
      // Yönetici rolü kontrolü ve panoya yönlendirme _layout içindeki AdminGate'te yapılır.
    } finally {
      setSubmitting(false);
    }
  };

  const forgot = () => router.push('/reset-password' as never);

  return (
    <AuthShell showBack={false}>
      <AuthTitle>Yönetici girişi</AuthTitle>
      <AuthText>Bu alan yalnızca yetkili yöneticiler içindir.</AuthText>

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
        <LinkText onPress={forgot}>Şifremi unuttum</LinkText>
      </View>

      <Button title="Giriş Yap" loading={submitting} onPress={login} />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  forgotRow: { alignItems: 'flex-end', marginTop: -spacing.xs },
});
