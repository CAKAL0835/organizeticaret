import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { describeError } from '@/lib/errors';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { Alert } from '@/lib/alert';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';

// E-postadaki onay bağlantısı uygulamayı açar (Supabase > URL Configuration > Redirect URLs listesinde cekilislesat://** olmalı)
const emailRedirect = () =>
  Platform.OS === 'web' && typeof window !== 'undefined' ? `${window.location.origin}/auth-callback` : Linking.createURL('auth-callback');

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  avatar_url: string | null;
  role: 'user' | 'admin';
  is_active: boolean;
  referral_code: string | null;
  country?: string | null;
  region?: string | null;
  city?: string | null;
  gender?: 'female' | 'male' | 'other' | null;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error: string | null; needsEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  resetPasswordWithCode: (email: string, code: string, newPassword: string) => Promise<{ error: string | null }>;
  verifySignupCode: (email: string, code: string) => Promise<{ error: string | null }>;
  resendSignupCode: (email: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string | undefined) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error) Alert.alert('Profil yüklenemedi', describeError(error));
    setProfile((data as Profile | null) ?? null);
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      await loadProfile(data.session?.user.id);
      if (mounted) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      // Callback içinde await ile supabase çağrısı yapmak kilitlenmeye yol açabilir.
      setTimeout(() => {
        loadProfile(nextSession?.user.id);
      }, 0);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn: AuthContextValue['signIn'] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return { error: error ? describeError(error) : null };
  };

  const signUp: AuthContextValue['signUp'] = async (email, password, fullName) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName.trim() }, emailRedirectTo: emailRedirect() },
    });
    // Kayıtlı ve doğrulanmış bir e-postayla kayıt denenirse Supabase hata vermez, e-posta da göndermez;
    // yalnızca kimlik listesi boş döner. Kullanıcıya "kod gönderildi" demeyelim.
    if (!error && data.user && data.user.identities?.length === 0) {
      return {
        error: 'Bu e-posta adresiyle zaten bir hesap var. Giriş yapın ya da "Şifremi unuttum" ile şifrenizi yenileyin.',
        needsEmailConfirmation: false,
      };
    }
    return {
      error: error ? describeError(error) : null,
      needsEmailConfirmation: !error && !data.session,
    };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const resetPassword: AuthContextValue['resetPassword'] = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    return { error: error ? describeError(error) : null };
  };

  // E-postaya gelen 6 haneli kodla oturum açar ve yeni şifreyi kaydeder (recovery şablonunda {{ .Token }} gerekir)
  const resetPasswordWithCode: AuthContextValue['resetPasswordWithCode'] = async (email, code, newPassword) => {
    const verified = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'recovery' });
    if (verified.error) return { error: describeError(verified.error) };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error ? describeError(error) : null };
  };

  // E-postaya gelen 6 haneli kod ile hesabı doğrular (Supabase e-posta şablonunda {{ .Token }} gerekir)
  const verifySignupCode: AuthContextValue['verifySignupCode'] = async (email, code) => {
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'signup' });
    return { error: error ? describeError(error) : null };
  };

  const resendSignupCode: AuthContextValue['resendSignupCode'] = async (email) => {
    const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: emailRedirect() } });
    return { error: error ? describeError(error) : null };
  };

  const refreshProfile = async () => {
    await loadProfile(session?.user.id);
  };

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAdmin: profile?.role === 'admin' && profile.is_active,
    signIn,
    signUp,
    signOut,
    resetPassword,
    resetPasswordWithCode,
    verifySignupCode,
    resendSignupCode,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth, AuthProvider içinde kullanılmalı');
  return ctx;
}
