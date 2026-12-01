import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY .env dosyasında tanımlı olmalı');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Yalnızca girişte şifre kontrolü için: oturumu saklamaz ve uygulamanın oturumunu etkilemez.
// Şifre doğruysa asıl oturum e-postaya gönderilen kodla açılır.
export const passwordCheckClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'yariskazan-password-check' },
});
