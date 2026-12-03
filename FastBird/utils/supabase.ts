import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-url-polyfill/auto';

/**
 * Supabase bağlantısı.
 * Değerler .env dosyasındaki EXPO_PUBLIC_SUPABASE_URL ve EXPO_PUBLIC_SUPABASE_ANON_KEY'den okunur.
 * (EAS/üretim derlemesinde aynı değişkenleri EAS ortam değişkenleri olarak tanımlayın.)
 *
 * ÖNEMLİ: Buraya yalnızca "anon" (herkese açık) anahtar konur. "service_role" anahtarı
 * ASLA uygulamaya, .env'ye veya EXPO_PUBLIC_ ile başlayan bir değişkene konmamalıdır;
 * uygulamayı indiren herkes onu okuyup veritabanının tamamına erişebilir.
 */
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://gsqkylyoxeevnurfosoh.supabase.co';
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdzcWt5bHlveGVldm51cmZvc29oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNTg1NTQsImV4cCI6MjExMTYzNDU1NH0.TKQPh4jJSFK104KaHy72HYdcj5Mqrw4ytrtvZbahsHE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // Google girişi: dönüşte güvenli kod (PKCE) ile oturum açılır
    flowType: 'pkce',
  },
});
