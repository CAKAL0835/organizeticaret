import React from 'react';
import { router } from 'expo-router';
import { AuthShell } from '@/components/auth-shell';
import { ResetPasswordFlow } from '@/components/reset-password-flow';

// Şifre yenileme ekranı (referans 07): e-postaya kod gönderilir, kod ve yeni şifreyle oturum açılır.
export default function ResetPasswordScreen() {
  return (
    <AuthShell>
      <ResetPasswordFlow loginPath="/auth" onDone={() => router.replace('/(tabs)')} />
    </AuthShell>
  );
}
