import { supabase } from '../utils/supabase';
import { deviceCountry } from '../constants/fx';

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  phone: string;
  user_type: 'business' | 'courier';
  city?: string;
  district?: string;
  neighborhood?: string;
  address_type?: string;
  street?: string;
  building_number?: string;
  /** Kullanıcının uygulama dili; doğrulama e-postası bu dilde gönderilir */
  language?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

/**
 * profiles tablosuna satır ekler. `street` / `building_number` sütunları henüz eklenmediyse
 * (migration çalıştırılmadıysa) bunlarsız yeniden dener; böylece kayıt hiçbir zaman bozulmaz.
 */
export async function insertProfileRow(row: Record<string, any>) {
  row = { country: deviceCountry(), ...row };
  let { error } = await supabase.from('profiles').insert(row);
  if (error && /street|building_number|country|column/i.test(error.message)) {
    const { street, building_number, country, ...rest } = row;
    ({ error } = await supabase.from('profiles').insert(rest));
  }
  return error;
}

export async function updateProfileRow(id: string, row: Record<string, any>) {
  let { error } = await supabase.from('profiles').update(row).eq('id', id);
  if (error && /street|building_number|country|column/i.test(error.message)) {
    const { street, building_number, country, ...rest } = row;
    ({ error } = await supabase.from('profiles').update(rest).eq('id', id));
  }
  return error;
}

export const authService = {
  async register(data: RegisterData) {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        // E-posta şablonunda {{ .Data.language }} olarak kullanılır
        options: { data: { language: data.language ?? 'en', full_name: data.full_name } },
      });

      if (authError) {
        // Check for specific error: User already registered
        if (authError.message.includes('already registered') ||
            authError.message.includes('User already registered') ||
            authError.status === 422) {
          return {
            success: false,
            error: 'USER_EXISTS',
            message: 'Bu e-posta adresi zaten kayıtlı. Lütfen giriş yapın.'
          };
        }

        // Check for rate limit errors
        if (authError.message.includes('rate limit') ||
            authError.message.includes('too many requests')) {
          return {
            success: false,
            error: 'RATE_LIMIT',
            message: 'Çok fazla deneme yaptınız. Lütfen birkaç dakika sonra tekrar deneyin.'
          };
        }

        throw authError;
      }

      if (!authData.user) throw new Error('Kullanıcı oluşturulamadı');

      return { success: true, user: authData.user };
    } catch (error: any) {
      console.error('Register error:', error);
      return {
        success: false,
        error: error.message || 'Kayıt sırasında bir hata oluştu'
      };
    }
  },

  async verifyEmail(email: string, token: string) {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'signup',
      });

      if (error) {
        // Check for invalid OTP code
        if (error.message.includes('invalid') ||
            error.message.includes('expired') ||
            error.message.includes('Token')) {
          return {
            success: false,
            error: 'INVALID_OTP',
            message: 'Girdiğiniz doğrulama kodu hatalı. Lütfen e-postanızı kontrol edip tekrar deneyin.'
          };
        }

        throw error;
      }

      if (!data.user) throw new Error('Doğrulama başarısız');

      return { success: true, user: data.user };
    } catch (error: any) {
      console.error('Verify email error:', error);
      return {
        success: false,
        error: error.message || 'Doğrulama sırasında bir hata oluştu'
      };
    }
  },

  async insertProfile(data: RegisterData, userId: string) {
    try {
      const profileError = await insertProfileRow({
        id: userId,
        email: data.email,
        full_name: data.full_name,
        phone: data.phone,
        user_type: data.user_type,
        city: data.city || null,
        district: data.district || null,
        neighborhood: data.neighborhood || null,
        address_type: data.address_type || null,
        street: data.street || null,
        building_number: data.building_number || null,
      });

      if (profileError) throw profileError;

      return { success: true };
    } catch (error: any) {
      console.error('Insert profile error:', error);
      return {
        success: false,
        error: error.message || 'Profil oluşturulurken bir hata oluştu'
      };
    }
  },

  async login(data: LoginData) {
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Giriş yapılamadı');

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      return {
        success: true,
        user: authData.user,
        profile: profile
      };
    } catch (error: any) {
      console.error('Login error:', error);
      return {
        success: false,
        error: error.message || 'Giriş sırasında bir hata oluştu'
      };
    }
  },

  async logout() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error('Logout error:', error);
      return {
        success: false,
        error: error.message || 'Çıkış sırasında bir hata oluştu'
      };
    }
  },

  async getCurrentUser() {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return { success: true, user: null, profile: null };

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      return { success: true, user, profile };
    } catch (error: any) {
      console.error('Get current user error:', error);
      return {
        success: false,
        error: error.message || 'Kullanıcı bilgisi alınamadı'
      };
    }
  },
};
