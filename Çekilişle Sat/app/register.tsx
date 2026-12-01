import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Alert } from '@/lib/alert';
import { router } from 'expo-router';
import { User, Mail, Lock, Eye, EyeOff, Check } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing } from '@/constants/theme';
import { Button } from '@/components/ui';
import { AuthShell, AuthTitle, AuthText, Field, LinkText } from '@/components/auth-shell';

// Kayıt ekranı (referans 05).
export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Eksik bilgi', 'Lütfen tüm alanları doldurun');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Şifre çok kısa', 'Şifre en az 8 karakter olmalı');
      return;
    }
    if (!accepted) {
      Alert.alert('Onay gerekli', 'Devam etmek için kullanım koşullarını kabul etmelisiniz');
      return;
    }
    setSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp(email, password, name);
    setSubmitting(false);
    if (error) {
      Alert.alert('Kayıt olunamadı', error);
      return;
    }
    if (needsEmailConfirmation) {
      router.replace({ pathname: '/verify', params: { email: email.trim() } });
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <AuthShell>
      <AuthTitle>Hesabımı oluştur</AuthTitle>

      <Field icon={<User size={18} color={colors.textMuted} />} placeholder="Ad Soyad" value={name} onChangeText={setName} />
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
        placeholder="Şifre (en az 8 karakter)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        trailing={
          <TouchableOpacity onPress={() => setShowPassword((v) => !v)} accessibilityLabel="Şifreyi göster">
            {showPassword ? <EyeOff size={18} color={colors.textMuted} /> : <Eye size={18} color={colors.textMuted} />}
          </TouchableOpacity>
        }
      />

      <TouchableOpacity style={styles.terms} onPress={() => setAccepted((v) => !v)} activeOpacity={0.8}>
        <View style={[styles.checkbox, accepted && styles.checkboxOn]}>
          {accepted && <Check size={14} color={colors.white} />}
        </View>
        <Text style={styles.termsText}>Kullanım koşullarını ve gizlilik politikasını kabul ediyorum.</Text>
      </TouchableOpacity>

      <Button title="Kayıt Ol" onPress={submit} loading={submitting} />

      <View style={styles.footer}>
        <AuthText>Zaten hesabın var mı? </AuthText>
        <LinkText onPress={() => router.replace('/auth')}>Giriş Yap</LinkText>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  terms: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.blue },
  termsText: { flex: 1, color: colors.navy, fontSize: 13, lineHeight: 19, fontFamily: 'Inter-Regular' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: spacing.sm },
});
