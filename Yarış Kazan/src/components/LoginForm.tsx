import React, { useState } from 'react';
import { User, Lock, Trophy, Eye, EyeOff, Radio, ArrowRight, PlayCircle, HeartHandshake, Users, ShieldCheck, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LoginFormProps {
  onLogin: (email: string, password: string) => void;
  onRegister: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLogin, onRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      alert('Google ile giriş başlatılamadı: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-surface font-sans text-on-surface flex flex-col">
      <header className="h-16 px-4 flex items-center gap-2 bg-surface-container-lowest/80 backdrop-blur-xl">
        <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center">
          <Trophy className="w-4 h-4 text-white" />
        </div>
        <span className="text-lg font-bold">Yarış Kazan</span>
      </header>

      <main className="relative flex-1 w-full max-w-md mx-auto px-4 pt-4 pb-8 flex flex-col items-center overflow-hidden">
        <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-gradient-to-b from-primary-container/20 via-secondary-container/10 to-transparent blur-3xl" />

        <div className="relative z-10 flex items-center gap-2 bg-surface-container-high/90 px-4 py-1.5 rounded-full mb-4">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-container opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-container" />
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-secondary">Canlı yayın 20:30'da başlıyor</span>
          <Radio className="w-3.5 h-3.5 text-secondary" />
        </div>

        <div className="relative z-10 mb-3 w-24 h-24 rounded-full bg-gradient-to-tr from-surface-container-highest via-surface-container to-surface-container-high p-1 shadow-2xl shadow-primary-container/20">
          <div className="w-full h-full rounded-full bg-surface-container-lowest flex items-center justify-center bg-gradient-to-br from-primary-container/25 via-transparent to-tertiary-container/20">
            <Trophy className="w-12 h-12 text-primary" />
          </div>
        </div>

        <div className="relative z-10 text-center mb-6 max-w-xs">
          <p className="inline-block px-3 py-1 mb-3 rounded-full bg-surface-container-low/80 text-xs font-semibold text-on-surface-variant">
            Canlı Bilgi Yarışması &amp; Sosyal Dayanışma
          </p>
          <h1 className="text-[26px] leading-8 font-extrabold tracking-tight">
            Her Gün{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary">1.000.000 TL</span>{' '}
            Kazan!
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Bilgini sına, canlı yarışa katıl ve sosyal görevle büyük ödüle hak kazan.
          </p>
        </div>

        <div className="relative z-10 w-full bg-surface-container/85 backdrop-blur-xl rounded-xl p-4 shadow-2xl mb-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-surface-container-lowest rounded-lg mb-4">
            <button
              type="button"
              onClick={() => setShowAdminLogin(false)}
              className={`py-2 rounded-md text-sm font-bold ${!showAdminLogin ? 'bg-primary-container text-white' : 'text-on-surface-variant'}`}
            >
              Kullanıcı Girişi
            </button>
            <button
              type="button"
              onClick={() => setShowAdminLogin(true)}
              className={`py-2 rounded-md text-sm font-bold ${showAdminLogin ? 'bg-primary-container text-white' : 'text-on-surface-variant'}`}
            >
              Admin Girişi
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="identifier" className="text-xs font-semibold flex items-center gap-1.5">
                <User className="w-4 h-4 text-primary" />
                {showAdminLogin ? 'Kullanıcı Adı' : 'E-posta'}
              </label>
              <input
                id="identifier"
                type={showAdminLogin ? 'text' : 'email'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={showAdminLogin ? 'hakan' : 'ornek@posta.com'}
                required
                className="w-full h-12 px-4 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline shadow-inner focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-xs font-semibold flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-primary" />
                Şifre
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full h-12 pl-4 pr-12 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline shadow-inner focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
                <button
                  type="button"
                  aria-label="Şifreyi göster veya gizle"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-outline hover:text-on-surface"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl text-sm font-bold text-on-primary flex items-center justify-center gap-2 bg-gradient-to-r from-primary-container via-secondary-container to-primary-container shadow-lg shadow-primary-container/25 active:scale-[0.98]"
            >
              <PlayCircle className="w-5 h-5" />
              Giriş Yap &amp; Yarışa Başla
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {!showAdminLogin && (
            <>
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-surface-container-highest" />
                <span className="text-[11px] text-on-surface-variant">veya</span>
                <div className="flex-1 h-px bg-surface-container-highest" />
              </div>
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full py-3 rounded-xl bg-white text-gray-800 text-sm font-bold flex items-center justify-center gap-3 active:scale-[0.98]"
              >
                <svg className="w-5 h-5" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
                </svg>
                Google ile Giriş Yap
              </button>
            </>
          )}

          {!showAdminLogin ? (
            <div className="mt-4 pt-3 flex items-center justify-center gap-1.5 text-center">
              <span className="text-xs text-on-surface-variant">Henüz bir hesabın yok mu?</span>
              <button onClick={onRegister} className="text-xs font-semibold text-primary flex items-center gap-1">
                Hemen Kayıt Ol <UserPlus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <p className="mt-4 text-center text-[11px] text-on-surface-variant/70">
              Admin: hakan veya admin@yariskazan.com | Şifre: 12345
            </p>
          )}
        </div>

        <div className="relative z-10 w-full bg-surface-container-low rounded-xl p-3 flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-full bg-tertiary-container/20 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5 text-tertiary" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase text-tertiary truncate">Dayanışma Havuzu</p>
              <p className="text-xs font-semibold truncate">342.500 TL Destek Sağlandı</p>
            </div>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded bg-surface-container-highest/80 shrink-0">
            <Users className="w-3.5 h-3.5 text-secondary" />
            <span className="text-[10px] font-bold">18.4K Online</span>
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center gap-1.5 text-center text-on-surface-variant/70">
          <div className="flex items-center gap-2 text-[10px] font-semibold tracking-wide">
            <ShieldCheck className="w-4 h-4 text-tertiary" />
            256-Bit SSL &amp; KVKK Güvencesi
          </div>
          <p className="text-[10px] max-w-xs leading-relaxed">
            Giriş yaparak Kullanım Koşulları ve KVKK Açık Rıza Beyanını kabul etmiş olursunuz.
          </p>
        </div>
      </main>
    </div>
  );
};

export default LoginForm;
