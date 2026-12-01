import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { supabase } from './supabase';
import { panelStrings } from '../i18n/panels';

// Yerel (Android) uygulamada origin 'https://localhost' olur; e-posta bağlantıları için genel adres gerekir.
// Yerel uygulamada Google dönüşü bu özel bağlantıyla uygulamaya gelir (Supabase > Redirect URLs listesinde olmalı).
export const NATIVE_OAUTH_REDIRECT = 'com.willtoyou.app://auth-callback';

const redirectBase = () => (import.meta.env.VITE_PUBLIC_URL as string | undefined) || window.location.origin;

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: 'user' | 'admin';
  plan: 'free' | 'silver' | 'gold' | 'platinum';
  subscription_end: string | null;
  last_seen_at: string;
  created_at: string;
  engine_status: 'active' | 'pending' | 'deceased';
  warnings_sent: number;
  last_warning_at: string | null;
  pending_since: string | null;
  deceased_at: string | null;
  paused_until: string | null;
  language: string;
  inactivity_days: number;
  warning_count: number;
  consent_at: string | null;
  setup_done: boolean;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  recovering: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, fullName: string, phone: string) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signInWithGoogle: () => Promise<string | null>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<string | null>;
  updatePassword: (password: string) => Promise<string | null>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const translateError = (message: string): string => {
  let lang = 'tr';
  try {
    lang = localStorage.getItem('willtoyou-language') || 'tr';
  } catch {
    /* depolama kapalıysa varsayılan dil */
  }
  const t = panelStrings[lang] || panelStrings.tr;
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return t.errInvalidLogin;
  if (m.includes('email not confirmed')) return t.errEmailNotConfirmed;
  if (m.includes('already registered')) return t.errAlreadyRegistered;
  if (m.includes('password should be at least')) return t.errPwMin6;
  if (m.includes('rate limit')) return t.errRateLimit;
  if (m.includes('same password')) return t.errSamePassword;
  return message;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovering, setRecovering] = useState(false);

  const loadProfile = useCallback(async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    let row = (data as Profile | null) ?? null;
    // Uygulama her açıldığında "yaşıyorum" sinyali: sayaç sıfırlanır (30 dk'da bir yazılır).
    if (row && Date.now() - new Date(row.last_seen_at).getTime() > 30 * 60 * 1000) {
      const now = new Date().toISOString();
      const { data: updated } = await supabase.from('profiles').update({ last_seen_at: now }).eq('id', userId).select('*').maybeSingle();
      if (updated) row = updated as Profile;
    }
    setProfile(row);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) loadProfile(data.session.user.id).finally(() => setLoading(false));
      else setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      if (next) {
        // Supabase callback içinde await yapmamak için ertele
        setTimeout(() => {
          loadProfile(next.user.id);
          if (event === 'SIGNED_IN') {
            supabase.from('profiles').update({ last_seen_at: new Date().toISOString() }).eq('id', next.user.id).then(() => undefined);
          }
        }, 0);
      } else {
        setProfile(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handle = CapApp.addListener('appUrlOpen', async ({ url }) => {
      if (!url.startsWith(NATIVE_OAUTH_REDIRECT)) return;
      try {
        await Browser.close();
      } catch {
        /* Android'de pencere kendiliğinden kapanmış olabilir */
      }
      const parsed = new URL(url);
      const code = parsed.searchParams.get('code');
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
          try {
            sessionStorage.setItem('wty-welcome', '1');
          } catch {
            /* depolama kapalıysa karşılama gösterilmez */
          }
        }
      }
    });
    return () => {
      handle.then((h) => h.remove());
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error) {
      try {
        sessionStorage.setItem('wty-welcome', '1');
      } catch {
        /* depolama kapalıysa karşılama gösterilmez */
      }
    }
    return error ? translateError(error.message) : null;
  };

  const signUp = async (email: string, password: string, fullName: string, phone: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone }, emailRedirectTo: redirectBase() },
    });
    if (error) return { error: translateError(error.message), needsConfirmation: false };
    return { error: null, needsConfirmation: !data.session };
  };

  const signInWithGoogle = async () => {
    if (Capacitor.isNativePlatform()) {
      // Google, uygulama içi web görünümünde girişe izin vermez: sistem tarayıcısı (Custom Tab) açılır.
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: NATIVE_OAUTH_REDIRECT, skipBrowserRedirect: true },
      });
      if (error || !data?.url) return translateError(error?.message ?? 'oauth_failed');
      await Browser.open({ url: data.url });
      return null;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectBase() },
    });
    return error ? translateError(error.message) : null;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const sendPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectBase() });
    return error ? translateError(error.message) : null;
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (!error) setRecovering(false);
    return error ? translateError(error.message) : null;
  };

  const refreshProfile = async () => {
    if (session) await loadProfile(session.user.id);
  };

  return (
    <AuthContext.Provider
      value={{ session, user: session?.user ?? null, profile, loading, recovering, signIn, signUp, signInWithGoogle, signOut, sendPasswordReset, updatePassword, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
