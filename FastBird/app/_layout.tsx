import '../utils/webAlert';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '../hooks/useFrameworkReady';
import CourierOfferManager from '../components/CourierOfferManager';
import AuthGate from '../components/AuthGate';
import { I18nProvider } from '../i18n';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Platform } from 'react-native';

// Web: Plus Jakarta Sans'ta olmayan alfabeler (Kiril, Arapça, Çince…) tırnaklı
// varsayılan yazı tipine düşmesin; bu karakter aralıkları için sistem sans-serif kullanılır.
// (iOS/Android eksik harfleri zaten sistem yazı tipinden gösterir.)
if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('fb-script-fallback')) {
  const ranges =
    'U+0370-03FF, U+0400-052F, U+0590-05FF, U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF, ' +
    'U+0900-0DFF, U+0E00-0E7F, U+1100-11FF, U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+AC00-D7AF, U+FF00-FFEF';
  const src = (suffix: string, cjk: string) =>
    [`Segoe UI${suffix}`, `Roboto${suffix}`, `Noto Sans${suffix}`, `Arial${suffix}`, cjk, 'Microsoft YaHei', 'PingFang SC']
      .map((n) => `local('${n.trim()}')`)
      .join(', ');
  // Her ağırlık ayrı bir aile adıyla yüklendiği için sistemdeki eşdeğer kalınlıkla eşlenir
  const faces: [string, string][] = [
    ['400Regular', src('', 'Microsoft YaHei')],
    ['500Medium', src('', 'Microsoft YaHei')],
    ['600SemiBold', src(' Semibold', 'Microsoft YaHei Bold')],
    ['700Bold', src(' Bold', 'Microsoft YaHei Bold')],
    ['800ExtraBold', src(' Black', 'Microsoft YaHei Bold') + ", local('Segoe UI Bold'), local('Arial Bold')"],
  ];
  const style = document.createElement('style');
  style.id = 'fb-script-fallback';
  style.textContent = faces
    .map(([f, s]) => `@font-face{font-family:'PlusJakartaSans_${f}';src:${s};unicode-range:${ranges};}`)
    .join(' ');
  document.head.appendChild(style);
}

export default function RootLayout() {
  const ready = useFrameworkReady();
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!ready || (!fontsLoaded && !fontError)) {
    return null;
  }

  return (
    <I18nProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0B0F17' } }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="ai-assistant" options={{ headerShown: false }} />
        <Stack.Screen name="courier-docs" options={{ headerShown: false }} />
        <Stack.Screen name="legal" options={{ headerShown: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="opportunities" options={{ headerShown: false }} />
        <Stack.Screen name="request" options={{ headerShown: false }} />
        <Stack.Screen name="opportunity" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ headerShown: false }} />
        <Stack.Screen name="vip-request" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <CourierOfferManager />
      <AuthGate />
      <StatusBar style="light" />
    </I18nProvider>
  );
}