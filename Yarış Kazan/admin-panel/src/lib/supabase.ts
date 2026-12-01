import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY .env dosyasında tanımlı olmalı');
}

// Yönetici yetkisi veritabanındaki RLS kurallarıyla denetlenir; service role anahtarı burada KULLANILMAZ.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { storageKey: 'yaris-kazan-admin-auth' },
});
