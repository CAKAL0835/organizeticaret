import { createClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anonKey) {
  throw new Error('VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY .env dosyasında tanımlı olmalı.');
}

export const supabase = createClient(url, anonKey, {
  // Yerel uygulamada Google girişi dış tarayıcıdan döner; kod değişimi (PKCE) yakalanan bağlantıyı güvenli kılar.
  auth: { persistSession: true, autoRefreshToken: true, flowType: Capacitor.isNativePlatform() ? 'pkce' : 'implicit' },
});
