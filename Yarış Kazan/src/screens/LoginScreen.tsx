// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/1._giri_yap/code.html
import { useState } from 'react';
import { isEmbedMode } from '../lib/data';
import { Capacitor } from '@capacitor/core';
import { supabase } from '../lib/supabase';
import { NATIVE_REDIRECT } from '../lib/googleAuth';
import { LOGO_URL } from './brand';
import GoogleButton from './GoogleButton';

interface LoginScreenProps {
  onLogin?: (email: string, password: string) => void;
  onRegister?: () => void;
  liveShowTime?: string;
  onBack?: () => void;
}

const isNative = Capacitor.isNativePlatform();
// Sponsor sayfasına gömülü (iframe) cevap butonunda Google girişi çalışmaz
const hideGoogle = isEmbedMode();

const LoginScreen = ({ onLogin, onRegister, liveShowTime, onBack }: LoginScreenProps) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin?.(identifier, password);
  };

  const handleForgotPassword = async () => {
    if (!identifier.trim()) {
      alert('Şifre sıfırlama bağlantısı için önce e-posta adresini yaz.');
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(identifier.trim(), { redirectTo: isNative ? NATIVE_REDIRECT : window.location.origin });
    alert(error ? 'Gönderilemedi: ' + error.message : 'Şifre sıfırlama bağlantısı e-posta adresine gönderildi.');
  };

  return (
  <div className="bg-surface text-on-surface pt-safe pb-safe min-h-screen flex flex-col">
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-4xl mx-auto bg-surface md:justify-center"><div className="flex flex-col md:grid md:grid-cols-2 md:gap-x-12 md:items-center w-full relative overflow-hidden px-margin-mobile pb-space-xl">
{onBack && (
<div className="md:col-span-2 flex items-center h-14">
<button aria-label="Geri" type="button" onClick={onBack} className="w-10 h-10 rounded-full bg-surface-container/80 flex items-center justify-center text-on-surface hover:bg-surface-container-high active:scale-95 transition-transform">
<span className="material-symbols-outlined text-[20px]">arrow_back_ios_new</span>
</button>
</div>
)}
{/* Ambient Studio Lighting / Neon Radial Highlights */}
<div className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-80 bg-primary-container/20 rounded-full blur-[90px] pointer-events-none -z-10"></div>
<div className="absolute top-48 -right-20 w-64 h-64 bg-secondary/15 rounded-full blur-[80px] pointer-events-none -z-10"></div>
<div className="absolute bottom-20 -left-20 w-72 h-72 bg-tertiary-container/10 rounded-full blur-[85px] pointer-events-none -z-10"></div>
{/* Hero Logo & Production Atmosphere */}
<div className="md:row-span-2 flex flex-col items-center text-center mt-space-sm mb-space-md">
<div className="relative flex items-center justify-center mb-space-sm">
<div className="absolute inset-0 bg-primary-container/25 rounded-full blur-xl scale-95 animate-pulse"></div>
<img alt="Yarış Kazan Logosu" className="w-36 h-36 object-contain relative drop-shadow-[0_12px_24px_rgba(255,107,0,0.35)]" src={LOGO_URL} />
</div>
{/* Power Slogan with Gold Gradient Feel */}
<div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high/80 backdrop-blur-md mb-2">
<span className="material-symbols-outlined text-secondary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>stars</span>
<span className="font-headline-sm text-headline-sm text-secondary tracking-wide uppercase">CANLI YARIŞMA</span>
</div>
<h1 className="font-headline-xl-mobile text-headline-xl-mobile text-secondary font-extrabold tracking-tight drop-shadow-sm mb-1">
      Her Gün ₺ 1.000.000 Kazan!
    </h1>
<p className="font-body-md text-body-md text-on-surface-variant max-w-[300px] leading-snug">
      Sosyal sorumluluk görevli canlı bilgi yarışması
    </p>
</div>
{/* Glassmorphic Login Form Card */}
<form onSubmit={handleSubmit} className="bg-surface-container/70 backdrop-blur-xl rounded-xl p-space-md shadow-xl flex flex-col gap-space-md">
{/* Identifier Input (Email / Phone) */}
<div className="flex flex-col gap-1.5">
<label className="font-label-md text-label-md text-on-surface flex items-center gap-1.5" htmlFor="identifier">
<span className="material-symbols-outlined text-secondary text-[16px]">alternate_email</span>
<span>E-posta Adresi</span>
</label>
<div className="relative flex items-center">
<input className="w-full bg-surface-container-lowest/80 text-on-surface font-body-md text-body-md px-3.5 py-3 rounded-lg placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all" id="identifier" placeholder="ad@ornek.com" type="email" autoComplete="email" value={identifier} onChange={e => setIdentifier(e.target.value)} required />
</div>
</div>
{/* Password Input with Toggle */}
<div className="flex flex-col gap-1.5">
<div className="flex items-center justify-between">
<label className="font-label-md text-label-md text-on-surface flex items-center gap-1.5" htmlFor="password">
<span className="material-symbols-outlined text-secondary text-[16px]">lock</span>
          Şifre
        </label>
<button className="font-label-sm text-label-sm text-primary hover:underline" type="button" onClick={handleForgotPassword}>
          Şifremi Unuttum
        </button>
</div>
<div className="relative flex items-center">
<input className="w-full bg-surface-container-lowest/80 text-on-surface font-body-md text-body-md pl-3.5 pr-11 py-3 rounded-lg placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all" id="password" placeholder="••••••••" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required />
<button aria-label="Şifreyi Göster" className="absolute right-3 text-on-surface-variant hover:text-on-surface flex items-center justify-center p-1" type="button" onClick={() => setShowPassword(!showPassword)}>
<span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
</button>
</div>
</div>
{/* Live Studio Notice (Contextual Delight) */}
{liveShowTime && (
<div className="flex items-start gap-2.5 bg-secondary-container/15 p-2.5 rounded-lg">
<span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">timer</span>
<p className="font-body-sm text-body-sm text-secondary-fixed leading-tight">
        Günün canlı yayını saat <strong>{liveShowTime}</strong>'da başlıyor! Giriş yaparak şimdiden yerini ayırt.
      </p>
</div>
)}
{/* Primary Action: Giriş Yap Button (Neon Electric Orange) */}
<button className="w-full py-3.5 px-4 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold tracking-wide shadow-[0_4px_24px_rgba(255,107,0,0.45)] hover:shadow-[0_4px_30px_rgba(255,107,0,0.65)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group" type="submit">
<span>Giriş Yap</span>
<span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">bolt</span>
</button>
{!hideGoogle && (
<>
{/* Alternative Divider */}
<div className="flex items-center gap-3 my-0.5">
<div className="flex-1 h-px bg-surface-variant"></div>
<span className="font-label-sm text-label-sm text-on-surface-variant/60 uppercase tracking-widest">veya</span>
<div className="flex-1 h-px bg-surface-variant"></div>
</div>
{/* Google ile giriş: e-posta kodu gerekmez */}
<GoogleButton label="Google ile Giriş Yap" />
</>
)}
</form>
{/* Sign Up Footer Invitation */}
<div className="flex items-center justify-center gap-1.5 mt-space-lg text-center">
<span className="font-body-md text-body-md text-on-surface-variant">Henüz hesabın yok mu?</span>
<button className="font-label-md text-label-md text-secondary hover:text-primary font-bold transition-colors underline decoration-secondary/50 underline-offset-4" type="button" onClick={onRegister}>
      Hemen Kayıt Ol
    </button>
</div>
</div>
</main>
  </div>
  );
};

export default LoginScreen;
