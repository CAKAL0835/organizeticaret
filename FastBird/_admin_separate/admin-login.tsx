import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ShieldCheck } from 'lucide-react-native';
import Logo from '../../components/Logo';
import { supabase } from '../../utils/supabase';
import { useI18n } from '../../i18n';
import { colors, fonts, radius, shadows, card } from '../../constants/theme';

/**
 * Admin girişi: normal Supabase hesabıyla (e-posta + şifre).
 * Yetki, veritabanındaki profiles.user_type = 'admin' alanından kontrol edilir;
 * uygulamanın içinde hiçbir şifre saklanmaz.
 */
export default function AdminLoginScreen() {
  const router = useRouter();
  const a = useI18n().t.adminLogin;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError(a.required);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError || !data.user) {
        setError(a.wrong);
        setPassword('');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profile?.user_type !== 'admin') {
        // Admin olmayan hesapla giriş yapılmasın
        await supabase.auth.signOut();
        setError(a.notAdmin);
        setPassword('');
        return;
      }

      await AsyncStorage.multiSet([
        ['userType', 'admin'],
        ['isLoggedIn', 'true'],
      ]);
      router.replace('/admin');
    } catch {
      setError(a.failed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.logo}>
        <Logo width={200} height={76} />
      </View>
      <View style={[card, styles.form]}>
        <View style={styles.iconWrap}>
          <ShieldCheck size={28} color={colors.navy} />
        </View>
        <Text style={styles.title}>{a.title}</Text>
        <Text style={styles.subtitle}>{a.subtitle}</Text>

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            setError('');
          }}
          placeholder={a.emailPlaceholder}
          placeholderTextColor={colors.textSoft}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            setError('');
          }}
          placeholder={a.placeholder}
          placeholderTextColor={colors.textSoft}
          secureTextEntry
          autoCapitalize="none"
          onSubmitEditing={handleLogin}
        />
        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>{a.login}</Text>}
        </Pressable>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>{a.back}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 20 },
  logo: { alignItems: 'center' },
  form: { padding: 20, gap: 12 },
  iconWrap: { alignSelf: 'center', width: 56, height: 56, borderRadius: 28, backgroundColor: colors.cardTint2, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.bold, fontSize: 22, color: colors.text, textAlign: 'center' },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 4 },
  input: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    height: 50,
  },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger, textAlign: 'center' },
  button: { backgroundColor: colors.navy, borderRadius: radius.xl, height: 52, alignItems: 'center', justifyContent: 'center', ...shadows.float },
  buttonText: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },
  back: { alignItems: 'center', paddingVertical: 8 },
  backText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textMuted },
});
