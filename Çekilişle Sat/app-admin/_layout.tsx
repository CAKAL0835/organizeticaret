import { useEffect } from 'react';
import { Alert, AlertHost } from '@/lib/alert';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { PhoneFrame } from '@/components/phone-frame';
// Yönetim uygulaması: kullanıcı uygulamasından ayrı paketlenir, aynı Supabase'e bağlanır.
SplashScreen.preventAutoHideAsync();

// Oturumsuzu girişe, yönetici olmayan hesabı çıkışa, yöneticiyi panoya yönlendirir.
function AdminGate() {
  const { session, profile, loading, isAdmin, signOut } = useAuth();
  const segments = useSegments() as string[];
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const onLogin = segments[0] === 'login';
    const onReset = segments[0] === 'reset-password';

    if (!session) {
      if (!onLogin && !onReset) router.replace('/login' as never);
    } else if (profile && !isAdmin) {
      signOut().then(() => Alert.alert('Yetkisiz', 'Bu hesabın yönetici yetkisi yok'));
      router.replace('/login' as never);
    } else if (isAdmin && (onLogin || segments.length === 0)) {
      router.replace('/dashboard' as never);
    }
  }, [session, profile, loading, isAdmin, segments, router, signOut]);

  return null;
}

export default function AdminRootLayout() {
  useFrameworkReady();

  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <AuthProvider>
      <PhoneFrame>
      <AdminGate />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="reset-password" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="listings" />
        <Stack.Screen name="results" />
        <Stack.Screen name="users" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="permissions" />
        <Stack.Screen name="app-settings" />
        <Stack.Screen name="rates" />
        <Stack.Screen name="all-listings" />
        <Stack.Screen name="slides" />
        <Stack.Screen name="edit-listing" />
        <Stack.Screen name="draw-reports" />
        <Stack.Screen name="payouts" />
        <Stack.Screen name="live-draw" />
      </Stack>
      <StatusBar style="light" />
      <AlertHost />
      </PhoneFrame>
    </AuthProvider>
  );
}
