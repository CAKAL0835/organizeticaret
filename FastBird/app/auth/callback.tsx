import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { supabase } from '../../utils/supabase';
import { routeAfterSignIn } from '../../services/googleAuth';
import { useI18n } from '../../i18n';
import { colors, fonts, radius } from '../../constants/theme';

/** Google'dan dönülen sayfa: kodu oturuma çevirir, sonra profil formuna ya da ana sayfaya yönlendirir. */
export default function AuthCallback() {
  const { t } = useI18n();
  const params = useLocalSearchParams<{ code?: string; error?: string; error_description?: string }>();
  const [failed, setFailed] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    (async () => {
      // Telefonda oturum zaten uygulama içinden tamamlanmış olabilir
      const { data: existing } = await supabase.auth.getSession();
      if (existing.session) {
        await routeAfterSignIn(router);
        return;
      }
      if (params.error || params.error_description || !params.code) {
        setFailed(true);
        return;
      }
      const { error } = await supabase.auth.exchangeCodeForSession(String(params.code));
      if (error) {
        setFailed(true);
        return;
      }
      await routeAfterSignIn(router);
    })();
  }, [params.code, params.error, params.error_description]);

  return (
    <View style={styles.container}>
      {failed ? (
        <>
          <Text style={styles.text}>{t.social.failed}</Text>
          <Pressable style={styles.btn} onPress={() => router.replace('/auth/login')}>
            <Text style={styles.btnText}>{t.auth.login}</Text>
          </Pressable>
        </>
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.text}>{t.social.working}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, backgroundColor: colors.bg },
  text: { fontFamily: fonts.medium, fontSize: 15, color: colors.text, textAlign: 'center' },
  btn: { backgroundColor: colors.primary, borderRadius: radius.xl, paddingHorizontal: 28, height: 48, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: fonts.bold, fontSize: 15, color: '#FFFFFF' },
});
