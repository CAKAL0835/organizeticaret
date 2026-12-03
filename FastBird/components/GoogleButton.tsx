import React, { useState } from 'react';
import { Pressable, Text, View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { signInWithGoogle, routeAfterSignIn } from '../services/googleAuth';
import { useI18n } from '../i18n';
import { colors, fonts, radius, shadows } from '../constants/theme';

function GoogleG({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </Svg>
  );
}

/**
 * "Google ile devam et" — kayıt ve giriş için aynı akış.
 * Google hesabı ilk kez geliyorsa, bilgi formuna (telefon, adres…) yönlendirilir.
 */
export default function GoogleButton({ mode }: { mode: 'login' | 'register' }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);

  const press = async () => {
    setBusy(true);
    const res = await signInWithGoogle();
    if (res.status === 'signed_in') {
      await routeAfterSignIn(router); // telefon: oturum burada tamamlandı
    } else if (res.status === 'error') {
      Alert.alert(t.auth.error, t.social.failed);
    }
    // 'redirected' (web): sayfa Google'a gidiyor; 'cancelled': sessizce vazgeçildi
    if (res.status !== 'redirected') setBusy(false);
  };

  return (
    <View style={{ gap: 12, marginTop: 4 }}>
      <View style={styles.dividerRow}>
        <View style={styles.line} />
        <Text style={styles.or}>{t.social.or}</Text>
        <View style={styles.line} />
      </View>
      <Pressable style={[styles.btn, busy && { opacity: 0.6 }]} onPress={press} disabled={busy}>
        {busy ? <ActivityIndicator color={colors.text} /> : <GoogleG />}
        <Text style={styles.text}>{mode === 'login' ? t.social.signInGoogle : t.social.signUpGoogle}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  or: { fontFamily: fonts.medium, fontSize: 12, color: colors.textSoft },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 50,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    ...shadows.card,
  },
  text: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
});
