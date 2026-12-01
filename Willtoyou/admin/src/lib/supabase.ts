import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anonKey) {
  throw new Error('VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY .env dosyasında tanımlı olmalı.');
}

// Oturum yalnızca sekme açıkken yaşar (sessionStorage): sekme kapanınca giriş gider.
export const supabase = createClient(url, anonKey, {
  auth: {
    storage: window.sessionStorage,
    storageKey: 'wty-admin-auth',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false
  }
});
