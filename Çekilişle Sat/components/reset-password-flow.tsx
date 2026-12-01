import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Mail, Lock, Eye, EyeOff, KeyRound } from 'lucide-react-native';
import { Alert } from '@/lib/alert';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing } from '@/constants/theme';
import { Button } from '@/components/ui';
import { AuthTitle, AuthText, Field, LinkText } from '@/components/auth-shell';

// Şifre yenileme: 1) e-postaya 6 haneli kod gönderilir, 2) kod ve yeni şifre girilir.
export function ResetPasswordFlow({ loginPath, onDone }: { loginPath: string; onDone: () => void }) {
  const { resetPassword, resetPasswordWithCode } = useAuth();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const sendCode = async () => {
    if (!email.trim()) {
      Alert.alert('Eksik bilgi', 'Lütfen e-posta adresinizi girin');
      return;
    }
    setSubmitting(true);
    const { error } = await resetPassword(email);
    setSubmitting(false);
    if (error) {
      Alert.alert('Kod gönderilemedi', error);
      return;
    }
    setStep('code');
  };

  const save = async () => {
    if (code.trim().length !== 6) {
      Alert.alert('Eksik kod', 'E-postanıza gelen 6 haneli kodu girin');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Şifre çok kısa', 'Şifre en az 8 karakter olmalı');
      return;
    }
    setSubmitting(true);
    const { error } = await resetPasswordWithCode(email, code, password);
    setSubmitting(false);
    if (error) {
      Alert.alert('Şifre yenilenemedi', error);
      return;
    }
    Alert.alert('Şifren yenilendi', 'Yeni şifrenle giriş yaptın.', [{ text: 'Tamam', onPress: onDone }]);
  };

  return (
    <>
      <AuthTitle>Şifreni yenile</AuthTitle>

      {step === 'email' ? (
        <>
          <AuthText>E-posta adresini gir, sana 6 haneli bir kod gönderelim.</AuthText>
          <Field
            icon={<Mail size={18} color={colors.textMuted} />}
            placeholder="E-posta adresi"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Button title="Kod Gönder" onPress={sendCode} loading={submitting} />
        </>
      ) : (
        <>
          <AuthText>{`${email.trim()} adresine gönderilen 6 haneli kodu ve yeni şifreni gir.`}</AuthText>
          <Field
            icon={<KeyRound size={18} color={colors.textMuted} />}
            placeholder="6 haneli kod"
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
          />
          <Field
            icon={<Lock size={18} color={colors.textMuted} />}
            placeholder="Yeni şifre (en az 8 karakter)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            trailing={
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)} accessibilityLabel="Şifreyi göster">
                {showPassword ? <EyeOff size={18} color={colors.textMuted} /> : <Eye size={18} color={colors.textMuted} />}
              </TouchableOpacity>
            }
          />
          <Button title="Şifreyi Yenile" onPress={save} loading={submitting} />
          <View style={styles.center}>
            <LinkText onPress={sendCode}>Kodu tekrar gönder</LinkText>
          </View>
        </>
      )}

      <View style={styles.center}>
        <LinkText onPress={() => router.replace(loginPath as never)}>← Girişe dön</LinkText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', marginTop: spacing.sm },
});
