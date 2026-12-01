import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import { Alert } from '@/lib/alert';
import { sessionFromUrl } from '@/lib/oauth';
import { supabase } from '@/lib/supabase';
import { colors } from '@/constants/theme';

// Google girişinden dönüş adresi (cekilislesat://auth-callback). Telefonda oturumu giriş akışı kurar;
// bu ekran yalnızca "bulunamadı" sayfasını göstermemek ve web dönüşünü işlemek içindir.
export default function AuthCallbackScreen() {
  // Telefonda e-posta onay bağlantısıyla açıldığında gelen adres (cekilislesat://auth-callback#access_token=... ya da ?code=...)
  const incoming = Linking.useURL();
  useEffect(() => {
    (async () => {
      const url =
        Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.href : incoming ?? (await Linking.getInitialURL()) ?? '';
      // Google girişi oturumu zaten kurmuşsa aynı adres ikinci kez işlenmez
      const { data: existing } = await supabase.auth.getSession();
      if (!existing.session && /access_token|[?&]code=|error_description/.test(url)) {
        const { error } = await sessionFromUrl(url);
        if (error) Alert.alert('Giriş tamamlanamadı', `${error}

Uygulamadan e-posta ve şifrenizle giriş yapmayı deneyin.`);
        else Alert.alert('E-posta doğrulandı', 'Hesabınız onaylandı, hoş geldiniz!');
      }
      router.replace('/(tabs)'); // oturum yoksa AuthGate giriş ekranına yönlendirir
    })();
  }, [incoming]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={colors.white} />
    </View>
  );
}
