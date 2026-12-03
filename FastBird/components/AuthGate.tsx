import { useEffect } from 'react';
import { router, usePathname } from 'expo-router';
import { supabase } from '../utils/supabase';

/**
 * Google ile giriş yapıp kayıt bilgilerini (telefon, adres…) doldurmadan ayrılan kullanıcıyı,
 * uygulamayı tekrar açtığında da kayıt formuna geri götürür.
 * (E-posta ile kayıt olanların profili kayıt ekranında oluşturulur; onlara karışmaz.)
 */
export default function AuthGate() {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || cancelled) return;
      if (user.app_metadata?.provider === 'email') return;
      if (pathname.startsWith('/auth/complete-profile') || pathname.startsWith('/auth/callback')) return;

      const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle();
      if (!profile && !cancelled) router.replace('/auth/complete-profile' as any);
    };

    check();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      // Supabase çağrılarını olay içinde değil, bir sonraki turda yap (kilitlenmeyi önler)
      if (event === 'SIGNED_IN') setTimeout(check, 0);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [pathname]);

  return null;
}
