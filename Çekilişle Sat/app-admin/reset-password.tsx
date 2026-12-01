import React from 'react';
import { router } from 'expo-router';
import { AuthShell } from '@/components/auth-shell';
import { ResetPasswordFlow } from '@/components/reset-password-flow';

// Yönetici şifre yenileme: kodla yeni şifre belirlenir; yönetici olmayan hesap AdminGate tarafından çıkış yaptırılır.
export default function AdminResetPasswordScreen() {
  return (
    <AuthShell showBack={false}>
      <ResetPasswordFlow loginPath="/login" onDone={() => router.replace('/dashboard' as never)} />
    </AuthShell>
  );
}
