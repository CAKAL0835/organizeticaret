// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/3._telefon_do_rulama/code.html
// Telefon/SMS yerine Supabase'in e-postayla gönderdiği doğrulama kodu kullanılır.
import { useEffect, useState } from 'react';

// Supabase Dashboard > Authentication > Sign In / Providers > Email > "Email OTP Length" ile aynı olmalı
export const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;

interface EmailVerifyScreenProps {
  email: string;
  mode?: 'signup' | 'login'; // kayıt doğrulaması veya girişte iki adımlı doğrulama
  onVerify: (code: string) => Promise<string | null>; // hata mesajı döner, başarılıysa null
  onResend: () => Promise<string | null>;
  onBack?: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

const maskEmail = (email: string) => {
  const [name, domain] = email.split('@');
  if (!domain) return email;
  return `${name.slice(0, 2)}${'*'.repeat(Math.max(1, name.length - 2))}@${domain}`;
};

const EmailVerifyScreen = ({ email, mode = 'signup', onVerify, onResend, onBack }: EmailVerifyScreenProps) => {
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  // Fiziksel klavye ve e-postadan kopyalanan kodu yapıştırma
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) setCode(c => (c.length < CODE_LENGTH ? c + e.key : c));
      if (e.key === 'Backspace') setCode(c => c.slice(0, -1));
    };
    const onPaste = (e: ClipboardEvent) => {
      const digits = (e.clipboardData?.getData('text') ?? '').replace(/\D/g, '').slice(0, CODE_LENGTH);
      if (digits) setCode(digits);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('paste', onPaste);
    };
  }, []);

  const press = (key: string) => setCode(c => (c.length < CODE_LENGTH ? c + key : c));

  const verify = async () => {
    setBusy(true);
    setError(null);
    const message = await onVerify(code);
    setBusy(false);
    if (message) {
      setError(message);
      setCode('');
    }
  };

  const resend = async () => {
    setError(null);
    const message = await onResend();
    if (message) {
      setError(message);
    } else {
      setInfo('Yeni kod e-posta adresine gönderildi.');
      setSecondsLeft(RESEND_SECONDS);
    }
  };

  const countdown = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;

  return (
  <div className="bg-surface text-on-surface pt-safe pb-safe min-h-screen flex flex-col">
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-2xl mx-auto bg-surface"><div className="flex flex-col w-full pb-8">
<div className="flex items-center justify-between px-margin-mobile py-space-sm">
<button aria-label="Geri dön" className="flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-variant transition-all active:scale-95" type="button" onClick={onBack}>
<span className="material-symbols-outlined text-[20px]">arrow_back</span>
</button>
<div className="flex items-center gap-space-xs px-3 py-1 rounded-full bg-surface-container-high text-tertiary">
<span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
<span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary">Hesap Güvenliği</span>
</div>
<div className="w-10"></div>
</div>
<div className="flex flex-col items-center px-margin-mobile mt-space-sm text-center">
<div className="relative flex items-center justify-center w-20 h-20 mb-space-md">
<div className="absolute inset-0 rounded-full bg-tertiary/15 blur-xl"></div>
<div className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-surface-container-high shadow-xl shadow-tertiary-container/10">
<div className="relative flex items-center justify-center w-14 h-14 rounded-xl bg-surface-container-highest">
<span className="material-symbols-outlined text-[32px] text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>mark_email_unread</span>
<span className="absolute -bottom-1 -right-1 flex items-center justify-center w-6 h-6 rounded-full bg-tertiary text-on-tertiary shadow-md">
<span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
</span>
</div>
</div>
</div>
<h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface tracking-tight mb-space-xs">{mode === 'login' ? 'Giriş Kodunu Gir' : 'E-postanı Doğrula'}</h1>
<p className="font-body-md text-body-md text-on-surface-variant max-w-[340px]">
<span className="font-body-md font-semibold text-on-surface">{maskEmail(email)}</span> adresine gönderilen {CODE_LENGTH} haneli {mode === 'login' ? 'giriş' : 'doğrulama'} kodunu aşağıya gir <span className="font-semibold text-on-surface">ya da</span> e-postadaki {mode === 'login' ? 'giriş' : 'doğrulama'} bağlantısına dokun.<br />Hangisi sana kolaysa onu kullan.
    </p>
{/* Kod kutuları */}
<div className="flex items-center justify-center gap-2 mt-space-lg w-full max-w-[340px]">
{Array.from({ length: CODE_LENGTH }, (_, i) => (
<div key={i} className={`relative flex items-center justify-center flex-1 h-14 rounded-xl bg-surface-container-high transition-all duration-200 ${i === code.length ? 'ring-2 ring-primary-container' : ''} ${error ? 'ring-2 ring-error' : ''}`}>
<span className="font-label-timer text-headline-md text-on-surface select-none">{code[i] ?? ''}</span>
{i === code.length && !error && <div className="absolute w-0.5 h-6 bg-primary animate-pulse"></div>}
</div>
))}
</div>
{error && <p className="mt-space-sm text-body-sm font-body-sm text-error">{error}</p>}
{info && !error && <p className="mt-space-sm text-body-sm font-body-sm text-tertiary">{info}</p>}
{/* Tekrar gönder */}
<div className="flex items-center justify-between w-full max-w-[340px] mt-space-md px-1">
<div className="flex items-center gap-1.5 text-secondary">
<span className="material-symbols-outlined text-[16px]">timer</span>
<span className="font-label-currency text-body-sm font-semibold tracking-wide">{countdown}</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">sonra tekrar gönderebilirsin</span>
</div>
<button className={`font-label-md text-label-md text-primary transition-all hover:text-primary-fixed-dim ${secondsLeft > 0 ? 'opacity-40 pointer-events-none' : ''}`} type="button" onClick={resend}>
        Kodu Tekrar Gönder
      </button>
</div>
<div className="flex items-start gap-space-sm p-3 mt-space-md w-full max-w-[340px] rounded-xl bg-surface-container-low text-left">
<span className="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
<p className="font-body-sm text-body-sm text-on-surface-variant">E-posta gelmediyse gereksiz (spam) klasörünü kontrol et. Bağlantıya dokunursan uygulama kendiliğinden açılır; kodu kopyalayıp buraya da yapıştırabilirsin.</p>
</div>
<button className="relative group overflow-hidden flex items-center justify-center w-full max-w-[340px] py-3.5 px-6 mt-space-md rounded-xl bg-gradient-to-r from-tertiary-container via-primary-container to-secondary font-headline-sm text-headline-sm text-on-primary-fixed shadow-lg shadow-primary-container/20 transition-all duration-200 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none" type="button" disabled={code.length !== CODE_LENGTH || busy} onClick={verify}>
<span className="relative z-10 flex items-center gap-2 font-bold tracking-tight">
<span>{busy ? 'Doğrulanıyor...' : 'Doğrula ve Başla'}</span>
<span className="material-symbols-outlined text-[20px]">bolt</span>
</span>
</button>
</div>
{/* Ekran tuş takımı */}
<div className="w-full max-w-[340px] mx-auto px-4 mt-space-md grid grid-cols-3 gap-2">
{KEYS.map(digit => (
<button key={digit} className="flex items-center justify-center py-3 rounded-xl bg-surface-container-high text-on-surface active:bg-surface-variant active:scale-95 transition-all" type="button" onClick={() => press(digit)}>
<span className="font-label-timer text-headline-sm">{digit}</span>
</button>
))}
<div></div>
<button className="flex items-center justify-center py-3 rounded-xl bg-surface-container-high text-on-surface active:bg-surface-variant active:scale-95 transition-all" type="button" onClick={() => press('0')}>
<span className="font-label-timer text-headline-sm">0</span>
</button>
<button aria-label="Sil" className="flex items-center justify-center py-3 rounded-xl bg-surface-container-high text-on-surface-variant hover:text-error active:bg-surface-variant active:scale-95 transition-all" type="button" onClick={() => setCode(c => c.slice(0, -1))}>
<span className="material-symbols-outlined text-[24px]">backspace</span>
</button>
</div>
</div>
</main>
  </div>
  );
};

export default EmailVerifyScreen;
