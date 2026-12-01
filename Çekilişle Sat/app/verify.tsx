import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Pressable } from 'react-native';
import { Alert } from '@/lib/alert';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { colors, radius, spacing } from '@/constants/theme';
import { Button } from '@/components/ui';
import { AuthShell, AuthTitle, AuthText, LinkText } from '@/components/auth-shell';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;

// Doğrulama ekranı (referans 06). E-postaya gelen 6 haneli kod girilir.
export default function VerifyScreen() {
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const { verifySignupCode, resendSignupCode } = useAuth();
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const submit = async () => {
    if (code.length !== CODE_LENGTH) {
      Alert.alert('Eksik kod', `Lütfen ${CODE_LENGTH} haneli kodu girin`);
      return;
    }
    setSubmitting(true);
    const { error } = await verifySignupCode(email, code);
    setSubmitting(false);
    if (error) {
      Alert.alert('Doğrulanamadı', error);
      return;
    }
    router.replace('/(tabs)');
  };

  const resend = async () => {
    const { error } = await resendSignupCode(email);
    if (error) {
      Alert.alert('Gönderilemedi', error);
      return;
    }
    setSeconds(RESEND_SECONDS);
  };

  const digits = Array.from({ length: CODE_LENGTH }, (_, i) => code[i] ?? '');
  const active = Math.min(code.length, CODE_LENGTH - 1);

  return (
    <AuthShell>
      <AuthTitle>E-postanı doğrula</AuthTitle>
      <AuthText>{`${email || 'E-posta adresine'} gönderilen ${CODE_LENGTH} haneli doğrulama kodunu gir.`}</AuthText>

      <Pressable style={styles.row} onPress={() => inputRef.current?.focus()}>
        {digits.map((d, i) => (
          <View key={i} style={[styles.box, i === active && styles.boxActive, !!d && styles.boxFilled]}>
            <Text style={styles.digit}>{d}</Text>
          </View>
        ))}
      </Pressable>

      {/* Görünmez giriş: kodu tek alanda toplar */}
      <TextInput
        ref={inputRef}
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, CODE_LENGTH))}
        keyboardType="number-pad"
        maxLength={CODE_LENGTH}
        autoFocus
        style={styles.hidden}
      />

      <View style={styles.resendRow}>
        {seconds > 0 ? (
          <AuthText>{`Kodu tekrar gönder (00:${String(seconds).padStart(2, '0')})`}</AuthText>
        ) : (
          <TouchableOpacity onPress={resend}>
            <Text style={styles.resend}>Kodu tekrar gönder</Text>
          </TouchableOpacity>
        )}
      </View>

      <Button title="Devam Et" onPress={submit} loading={submitting} />

      <View style={styles.footer}>
        <LinkText onPress={() => router.replace('/auth')}>← Girişe dön</LinkText>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: spacing.md },
  box: {
    width: 46,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { borderColor: colors.blue, borderWidth: 2 },
  boxFilled: { borderColor: colors.navy },
  digit: { color: colors.navy, fontSize: 22, fontFamily: 'Inter-Bold' },
  hidden: { position: 'absolute', opacity: 0, height: 1, width: 1 },
  resendRow: { alignItems: 'center' },
  resend: { color: colors.orange, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  footer: { alignItems: 'center', marginTop: spacing.sm },
});
