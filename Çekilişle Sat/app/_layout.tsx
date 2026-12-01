import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { Alert, AlertHost } from '@/lib/alert';
import { PhoneFrame } from '@/components/phone-frame';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

// Oturumu olmayan kullanıcıyı (ilk açılışta tanıtımdan geçerek) giriş ekranına yönlendirir.
// Yönetim paneli bu uygulamada yoktur; ayrı "Çekilişle Sat Yönetim" uygulamasındadır.
function AuthGate() {
  const { session, loading, profile, signOut } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('onboarding_done_v1')
      .then((v) => setOnboarded(v === '1'))
      .catch(() => setOnboarded(true));
  }, []);

  // Yönetici tarafından askıya alınan hesap oturumda kalmasın
  useEffect(() => {
    if (profile && !profile.is_active) {
      signOut().then(() => Alert.alert('Hesap askıda', 'Hesabınız askıya alınmış. Destek için bizimle iletişime geçin.'));
    }
  }, [profile, signOut]);

  useEffect(() => {
    if (loading || onboarded === null) return;
    const [first] = segments as string[];
    // auth-callback: Google girişinden dönüş; oturum kurulana kadar yönlendirme yapılmaz
    const onAuth = ['auth', 'register', 'verify', 'reset-password', 'auth-callback'].includes(first);
    const onOnboarding = first === 'onboarding';

    if (!session && !onAuth && !onOnboarding) {
      router.replace(onboarded ? '/auth' : '/onboarding');
    } else if (session && (onAuth || onOnboarding) && first !== 'reset-password') {
      // Şifre yenileme akışında kod doğrulanınca oturum açılır; ekran yeni şifreyi kaydedene kadar açık kalmalı
      router.replace('/(tabs)');
    }
  }, [session, loading, segments, router, onboarded]);

  return null;
}

export default function RootLayout() {
  useFrameworkReady();

  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <LanguageProvider>
      <AuthProvider>
        <CurrencyProvider>
        <SettingsProvider>
        <PhoneFrame>
        <AuthGate />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="auth-callback" />
          <Stack.Screen name="register" />
          <Stack.Screen name="verify" />
          <Stack.Screen name="reset-password" />
          <Stack.Screen name="listings" />
          <Stack.Screen name="lottery/[id]" />
          <Stack.Screen name="create-lottery" />
          <Stack.Screen name="checkout/[id]" />
          <Stack.Screen name="payment" />
          <Stack.Screen name="purchase-success" />
          <Stack.Screen name="my-ticket/[id]" />
          <Stack.Screen name="results/[id]" />
          <Stack.Screen name="seller" />
          <Stack.Screen name="account" />
          <Stack.Screen name="security" />
          <Stack.Screen name="messages" />
          <Stack.Screen name="faq" />
          <Stack.Screen name="info/[slug]" />
          <Stack.Screen name="about" />
          <Stack.Screen name="draws" />
          <Stack.Screen name="cart" />
          <Stack.Screen name="live-draw/[id]" />
          <Stack.Screen name="help" />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="light" />
        <AlertHost />
        </PhoneFrame>
        </SettingsProvider>
        </CurrencyProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
