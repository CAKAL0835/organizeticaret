import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { supabase } from '@/lib/supabase';
import { describeError } from '@/lib/errors';

// Tarayıcıdan dönen oturum açma penceresini tamamlar (web'de açılır pencere akışı için gerekir).
WebBrowser.maybeCompleteAuthSession();

// Supabase > Authentication > URL Configuration > Redirect URLs listesinde izinli olmalı:
//   telefon: cekilislesat://**     web (geliştirme): http://localhost:8081/**
export const AUTH_CALLBACK_PATH = 'auth-callback';

// Dönüş adresinden oturumu kurar: hata, PKCE kodu ya da (implicit) adres parçasındaki jetonlar işlenir.
export async function sessionFromUrl(url: string): Promise<{ error: string | null }> {
  const [beforeHash, hash = ''] = url.split('#');
  const query = new URLSearchParams(beforeHash.split('?')[1] ?? '');
  const fragment = new URLSearchParams(hash);

  const errorDescription = query.get('error_description') ?? fragment.get('error_description');
  if (errorDescription) return { error: errorDescription };

  const code = query.get('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return { error: error ? describeError(error) : null };
  }

  const accessToken = fragment.get('access_token');
  const refreshToken = fragment.get('refresh_token');
  if (!accessToken || !refreshToken) return { error: 'Google girişinden oturum bilgisi alınamadı' };
  const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  return { error: error ? describeError(error) : null };
}

// Google ile giriş. Kullanıcı pencereyi kapatırsa hata dönmez (error: null, oturum açılmaz).
export async function signInWithGoogle(): Promise<{ error: string | null }> {
  try {
    if (Platform.OS === 'web') {
      // Web: sayfa Google'a yönlenir, dönüşte auth-callback ekranı oturumu kurar.
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/${AUTH_CALLBACK_PATH}` },
      });
      return { error: error ? describeError(error) : null };
    }

    const redirectTo = Linking.createURL(AUTH_CALLBACK_PATH);
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error || !data.url) return { error: describeError(error ?? new Error('Google giriş adresi alınamadı')) };

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== 'success') return { error: null };
    return await sessionFromUrl(result.url);
  } catch (e) {
    return { error: describeError(e) };
  }
}
