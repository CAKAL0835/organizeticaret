import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../utils/supabase';

// Web'de, Google'dan dönen sayfanın oturumu tamamlayabilmesi için gerekli
WebBrowser.maybeCompleteAuthSession();

/** Supabase → Authentication → URL Configuration → Redirect URLs listesine eklenmesi gereken adres */
export function googleRedirectUrl(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `${window.location.origin}/auth/callback`;
  }
  return Linking.createURL('auth/callback'); // ör. fastbird://auth/callback
}

export type GoogleResult =
  | { status: 'redirected' }                 // web: sayfa Google'a yönlendirildi
  | { status: 'signed_in' }                  // telefon: oturum açıldı
  | { status: 'cancelled' }
  | { status: 'error'; message?: string };

/** "Google ile devam et": kayıt ve giriş aynı akış. Yeni kullanıcı bilgi formuna yönlenir. */
export async function signInWithGoogle(): Promise<GoogleResult> {
  const redirectTo = googleRedirectUrl();
  try {
    if (Platform.OS === 'web') {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, queryParams: { prompt: 'select_account' } },
      });
      if (error) return { status: 'error', message: error.message };
      return { status: 'redirected' };
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } },
    });
    if (error || !data?.url) return { status: 'error', message: error?.message };

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== 'success' || !result.url) return { status: 'cancelled' };

    const exchanged = await exchangeFromUrl(result.url);
    return exchanged.ok ? { status: 'signed_in' } : { status: 'error', message: exchanged.message };
  } catch (e: any) {
    return { status: 'error', message: e?.message };
  }
}

/** Google'dan dönen adresteki kodu oturuma çevirir (PKCE) */
export async function exchangeFromUrl(url: string): Promise<{ ok: boolean; message?: string }> {
  const parsed = Linking.parse(url);
  const params = parsed.queryParams ?? {};
  if (params.error || params.error_description) {
    return { ok: false, message: String(params.error_description ?? params.error) };
  }
  const code = typeof params.code === 'string' ? params.code : undefined;
  if (!code) return { ok: false, message: 'missing_code' };
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return error ? { ok: false, message: error.message } : { ok: true };
}

/** Mevcut oturumun kullanıcı profili var mı? */
export async function getSessionState(): Promise<
  | { signedIn: false }
  | { signedIn: true; userId: string; email: string; name: string; hasProfile: boolean; userType?: string }
> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { signedIn: false };
  const { data: profile } = await supabase.from('profiles').select('user_type').eq('id', user.id).maybeSingle();
  const meta = user.user_metadata ?? {};
  return {
    signedIn: true,
    userId: user.id,
    email: user.email ?? '',
    name: (meta.full_name ?? meta.name ?? '') as string,
    hasProfile: !!profile,
    userType: profile?.user_type,
  };
}

/** Giriş sonrası yönlendirme: profil yoksa bilgi formu, varsa ana sayfa */
export async function routeAfterSignIn(router: { replace: (href: any) => void }) {
  const state = await getSessionState();
  if (!state.signedIn) {
    router.replace('/auth/login');
    return;
  }
  if (!state.hasProfile) {
    router.replace('/auth/complete-profile');
    return;
  }
  await AsyncStorage.multiSet([
    ['isLoggedIn', 'true'],
    ['userType', state.userType ?? 'business'],
    ['userId', state.userId],
  ]);
  router.replace('/(tabs)');
}
