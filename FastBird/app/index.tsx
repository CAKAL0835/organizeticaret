import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Logo from '../components/Logo';
import { supabase } from '../utils/supabase';
import { colors } from '../constants/theme';

/**
 * Açılış: oturumu geri yükler.
 *  - Oturum yok            → tanıtım (ilk açılış) / karşılama ekranı
 *  - Oturum var, profil yok → "kaydı tamamla" formu
 *  - Oturum + profil var    → ana sayfa (admin ise admin paneli)
 */
export default function Index() {
  const [target, setTarget] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        // getSession yerel olduğundan internet yokken de çalışır
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          // İlk açılışta tanıtım ekranları, sonrasında doğrudan karşılama
          const seen = await AsyncStorage.getItem('onboardingSeen');
          setTarget(seen ? '/welcome' : '/onboarding');
          return;
        }
        try {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('user_type')
            .eq('id', session.user.id)
            .maybeSingle();
          if (error) throw error;
          if (!profile) {
            setTarget('/auth/complete-profile');
            return;
          }
          await AsyncStorage.multiSet([
            ['isLoggedIn', 'true'],
            ['userType', profile.user_type],
            ['userId', session.user.id],
          ]);
          setTarget('/(tabs)');
        } catch {
          // Profil okunamadı (ör. bağlantı yok): oturum açık kullanıcıyı dışarı atma
          setTarget('/(tabs)');
        }
      } catch {
        setTarget('/welcome');
      }
    })();
  }, []);

  if (!target) {
    return (
      <View style={styles.splash}>
        <Logo width={200} height={76} />
        <ActivityIndicator style={{ marginTop: 24 }} color={colors.primary} />
      </View>
    );
  }
  return <Redirect href={target as any} />;
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
});
