// Google ile kayıt / giriş. Google hesabıyla gelen e-posta Google tarafından doğrulanmış sayılır,
// bu yüzden ayrıca e-posta kodu istenmez.
// Android'de Google, uygulama içi WebView'de girişe izin vermez: giriş Chrome Custom Tab'de açılır,
// bitince Supabase kullanıcıyı NATIVE_REDIRECT derin bağlantısıyla uygulamaya geri gönderir.
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { App as CapacitorApp } from '@capacitor/app';
import { supabase } from './supabase';

export const NATIVE_REDIRECT = 'com.organizeticaret.yariskazan://login-callback';

// E-postadaki doğrulama/giriş/sıfırlama bağlantılarının döneceği adres
export const authRedirect = () => (Capacitor.isNativePlatform() ? NATIVE_REDIRECT : window.location.origin);

// Şifre sıfırlama bağlantısı uygulamayı açtığında App yeni şifre ekranını gösterir.
// Bayrak, uygulama henüz açılırken gelen bağlantıyı da kaçırmamak için tutulur.
export const recovery = { pending: false };
export const RECOVERY_EVENT = 'yk-password-recovery';

// Hata mesajı döner, başarılıysa null
export async function signInWithGoogle(): Promise<string | null> {
  const native = Capacitor.isNativePlatform();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: native ? NATIVE_REDIRECT : window.location.origin,
      skipBrowserRedirect: native,
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error) return error.message;
  if (native) {
    if (!data.url) return 'Google giriş adresi alınamadı.';
    await Browser.open({ url: data.url, presentationStyle: 'popover' });
  }
  return null;
}

// Google'dan dönen derin bağlantıdaki oturumu açar (uygulama açılışında bir kez kurulur)
export function listenForGoogleCallback() {
  if (!Capacitor.isNativePlatform()) return;
  CapacitorApp.addListener('appUrlOpen', async ({ url }) => {
    if (!url.startsWith(NATIVE_REDIRECT)) return;
    Browser.close().catch(() => undefined);
    const query = new URLSearchParams(url.split('?')[1]?.split('#')[0] ?? '');
    const hash = new URLSearchParams(url.split('#')[1] ?? '');
    const failure = query.get('error_description') || hash.get('error_description');
    if (failure) {
      alert('Google ile giriş yapılamadı: ' + failure);
      return;
    }
    const code = query.get('code');
    const accessToken = hash.get('access_token');
    const refreshToken = hash.get('refresh_token');
    const isRecovery = query.get('type') === 'recovery' || hash.get('type') === 'recovery';
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : accessToken && refreshToken
        ? await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
        : { error: new Error('Oturum bilgisi gelmedi.') };
    if (error) {
      alert((isRecovery ? 'Şifre sıfırlama bağlantısı geçersiz ya da süresi dolmuş: ' : 'Google ile giriş yapılamadı: ') + error.message);
      return;
    }
    if (isRecovery) {
      recovery.pending = true;
      window.dispatchEvent(new Event(RECOVERY_EVENT));
    }
  });
}
