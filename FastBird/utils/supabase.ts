import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-url-polyfill/auto';

const supabaseUrl = 'https://taroahctcikxmrvzkziv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRhcm9haGN0Y2lreG1ydnpreml2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0NTE1NTIsImV4cCI6MjA4MTAyNzU1Mn0.KGpUg7fZnJtRVY-Z8PdCQBYfSSfYi4NjCdMXyb59kGs';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
