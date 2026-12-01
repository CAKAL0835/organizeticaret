// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/2._kay_t_ol/code.html
import { useState } from 'react';
import { UserData } from '../App';
import { isEmbedMode } from '../lib/data';
import GoogleButton from './GoogleButton';

export type RegistrationData = Omit<UserData, 'id' | 'referralCode' | 'referralCount' | 'isAdmin'>;

interface RegisterScreenProps {
  onRegister?: (userData: RegistrationData, password: string) => void;
  onBack?: () => void;
  onGoLogin?: () => void;
}

const RegisterScreen = ({ onRegister, onBack, onGoLogin }: RegisterScreenProps) => {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (key: string) => String(form.get(key) || '').trim();

    if (get('password') !== get('passwordConfirm')) {
      alert('Şifreler eşleşmiyor!');
      return;
    }

    onRegister?.({
      name: get('name'),
      email: get('email'),
      phone: '+90 ' + get('phone'),
      city: get('city'),
      age: Number(get('age')),
      gender: get('gender') as RegistrationData['gender'],
      isVerified: false,
      isPhoneVerified: false,
      referredBy: get('referral') || undefined,
      joinedContests: [],
    }, get('password'));
  };

  return (
  <div className="bg-surface text-on-surface pt-safe pb-safe min-h-screen flex flex-col">
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-3xl mx-auto bg-surface"><div className="flex flex-col w-full relative px-margin-mobile pb-space-xl">
{/* Dynamic Studio Lighting & Atmosphere Background */}
<div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
<div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-primary-container/15 blur-[90px]"></div>
<div className="absolute top-1/3 -right-20 w-64 h-64 rounded-full bg-secondary-container/10 blur-[80px]"></div>
<div className="absolute bottom-10 -left-20 w-72 h-72 rounded-full bg-tertiary-container/10 blur-[100px]"></div>
</div>
<div className="relative z-10 flex flex-col w-full">
{/* Header Hero Banner with Trophy Visual */}
<div className="flex items-center justify-between pt-space-xs pb-space-sm">
<button aria-label="Geri Dön" className="w-10 h-10 rounded-full bg-surface-container/80 backdrop-blur-md flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-transform active:scale-95 shadow-md" type="button" onClick={onBack}>
<span className="material-symbols-outlined text-[20px]">arrow_back_ios_new</span>
</button>
<div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high/90 backdrop-blur-md shadow-inner">
<span className="material-symbols-outlined text-[16px] text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>stars</span>
<span className="font-label-sm text-label-sm text-secondary tracking-wide uppercase">Yarış Kazan Arenası</span>
</div>
<div className="w-10 h-10 rounded-full bg-surface-container/60 backdrop-blur-md flex items-center justify-center text-primary">
<span className="material-symbols-outlined text-[20px]">verified_user</span>
</div>
</div>
{/* Title & Grand Prize Subheader */}
<div className="mt-space-sm mb-space-md text-center flex flex-col items-center">
<div className="relative mb-2">
<div className="w-16 h-16 rounded-2xl bg-surface-container-high/70 backdrop-blur-lg flex items-center justify-center shadow-lg relative overflow-hidden">
<div className="absolute inset-0 bg-gradient-to-tr from-primary-container/20 to-transparent"></div>
<span className="material-symbols-outlined text-[36px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>military_tech</span>
</div>
<div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-md">
<span className="material-symbols-outlined text-[14px]">bolt</span>
</div>
</div>
<h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface tracking-tight">
        Aramıza Katıl
      </h1>
<p className="font-body-md text-body-md text-on-surface-variant max-w-[290px] mt-1 text-center">
<span className="text-secondary font-semibold font-label-currency text-body-md">₺1.000.000</span> ödül ve iyilik hareketinin bir parçası ol.
      </p>
{/* Stepper Badge & Visual Progress */}
<div className="w-full mt-4 max-w-xs flex flex-col gap-1.5">
<div className="flex justify-between items-center px-1">
<span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
            Adım 1/2: Kişisel Bilgiler
          </span>
<span className="font-label-sm text-label-sm text-on-surface-variant">50% Tamamlandı</span>
</div>
<div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden p-0.5">
<div className="h-full rounded-full bg-gradient-to-r from-secondary-container via-primary-container to-primary w-1/2 transition-all duration-500 shadow-[0_0_8px_rgba(255,107,0,0.6)]"></div>
</div>
</div>
</div>
{/* Registration Glassmorphic Card Container */}
<div className="w-full rounded-xl bg-surface-container/70 backdrop-blur-xl p-space-md shadow-xl flex flex-col gap-space-md relative overflow-hidden">
{/* Ambient Inner Card Glow */}
<div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-primary-container/10 blur-2xl pointer-events-none"></div>
{!isEmbedMode() && (
<div className="relative z-10 flex flex-col gap-3">
<GoogleButton label="Google ile Kayıt Ol" />
<p className="text-center font-body-sm text-body-sm text-on-surface-variant">Google ile kayıtta e-posta doğrulama kodu gerekmez.</p>
<div className="flex items-center gap-3">
<div className="flex-1 h-px bg-surface-variant"></div>
<span className="font-label-sm text-label-sm text-on-surface-variant/60 uppercase tracking-widest">veya e-posta ile</span>
<div className="flex-1 h-px bg-surface-variant"></div>
</div>
</div>
)}
<form className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-x-5 relative z-10" id="registerForm" onSubmit={handleSubmit}>
{/* Ad Soyad Input Field */}
<div className="flex flex-col gap-1">
<label className="font-label-md text-label-md text-on-surface flex items-center justify-between">
<span>Ad Soyad</span>
<span className="font-label-sm text-label-sm text-on-surface-variant">Zorunlu</span>
</label>
<div className="relative flex items-center">
<span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">person</span>
<input className="w-full h-12 pl-11 pr-4 rounded-lg bg-surface-dim/80 text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:bg-surface-container-low transition-colors shadow-inner" placeholder="Adınız ve Soyadınız" required type="text" name="name" />
</div>
</div>
{/* E-posta Adresi Input Field */}
<div className="flex flex-col gap-1">
<label className="font-label-md text-label-md text-on-surface flex items-center justify-between">
<span>E-posta Adresi</span>
<span className="font-label-sm text-label-sm text-on-surface-variant">Doğrulama için</span>
</label>
<div className="relative flex items-center">
<span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">alternate_email</span>
<input className="w-full h-12 pl-11 pr-4 rounded-lg bg-surface-dim/80 text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:bg-surface-container-low transition-colors shadow-inner" placeholder="ornek@hesap.com" required type="email" name="email" />
</div>
</div>
{/* Telefon Numarası Input Field */}
<div className="flex flex-col gap-1">
<label className="font-label-md text-label-md text-on-surface flex items-center justify-between">
<span>Telefon Numarası</span>
<span className="font-label-sm text-label-sm text-secondary flex items-center gap-0.5">
<span className="material-symbols-outlined text-[13px]">call</span> İletişim için
            </span>
</label>
<div className="relative flex items-center">
<div className="absolute left-3 flex items-center gap-1 text-on-surface-variant font-label-currency text-body-sm pointer-events-none pr-2">
<span className="w-5 h-3.5 bg-error-container rounded-xs overflow-hidden flex flex-col justify-center items-center">
<span className="w-full h-1/2 bg-red-600 block"></span>
<span className="w-full h-1/2 bg-red-600 block"></span>
</span>
<span className="text-on-surface font-semibold ml-1">+90</span>
</div>
<input className="w-full h-12 pl-20 pr-4 rounded-lg bg-surface-dim/80 text-on-surface font-label-currency text-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:bg-surface-container-low transition-colors shadow-inner tracking-wide" id="phoneInput" maxLength={13} placeholder="5XX XXX XX XX" required type="tel" name="phone" />
</div>
</div>
{/* Şehir Seçim Kutusu */}
<div className="flex flex-col gap-1">
<label className="font-label-md text-label-md text-on-surface">Şehir</label>
<div className="relative flex items-center">
<span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">location_city</span>
<select className="w-full h-12 pl-11 pr-10 rounded-lg bg-surface-dim/80 text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:bg-surface-container-low transition-colors shadow-inner" required name="city" defaultValue="">
<option className="bg-surface-container-highest text-on-surface-variant" disabled value="">Şehrinizi Seçin</option>
<option className="bg-surface-container-highest text-on-surface" value="İstanbul">İstanbul</option>
<option className="bg-surface-container-highest text-on-surface" value="Ankara">Ankara</option>
<option className="bg-surface-container-highest text-on-surface" value="İzmir">İzmir</option>
<option className="bg-surface-container-highest text-on-surface" value="Adana">Adana</option>
<option className="bg-surface-container-highest text-on-surface" value="Antalya">Antalya</option>
<option className="bg-surface-container-highest text-on-surface" value="Bursa">Bursa</option>
<option className="bg-surface-container-highest text-on-surface" value="Diğer">Diğer Şehirler...</option>
</select>
<span className="material-symbols-outlined absolute right-3.5 text-on-surface-variant text-[20px] pointer-events-none">expand_more</span>
</div>
</div>
{/* Yaş ve Cinsiyet Seçimi (Yan yana) */}
<div className="grid grid-cols-5 gap-2.5">
{/* Yaş Kutusu */}
<div className="col-span-2 flex flex-col gap-1">
<label className="font-label-md text-label-md text-on-surface">Yaş</label>
<div className="relative flex items-center">
<span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px] pointer-events-none">cake</span>
<input className="w-full h-12 pl-9 pr-2 rounded-lg bg-surface-dim/80 text-on-surface font-label-currency text-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:bg-surface-container-low transition-colors shadow-inner text-center" max="99" min="12" placeholder="Örn: 24" required type="number" name="age" />
</div>
</div>
{/* Cinsiyet Seçim Kutusu */}
<div className="col-span-3 flex flex-col gap-1">
<label className="font-label-md text-label-md text-on-surface">Cinsiyet</label>
<div className="relative flex items-center">
<span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px] pointer-events-none">wc</span>
<select className="w-full h-12 pl-9 pr-8 rounded-lg bg-surface-dim/80 text-on-surface font-body-md text-body-sm appearance-none focus:outline-none focus:bg-surface-container-low transition-colors shadow-inner" required name="gender" defaultValue="">
<option className="bg-surface-container-highest text-on-surface-variant" disabled value="">Seçiniz</option>
<option className="bg-surface-container-highest text-on-surface" value="male">Erkek</option>
<option className="bg-surface-container-highest text-on-surface" value="female">Kadın</option>
<option className="bg-surface-container-highest text-on-surface" value="unspecified">Belirtmek İstemiyorum</option>
</select>
<span className="material-symbols-outlined absolute right-2.5 text-on-surface-variant text-[18px] pointer-events-none">expand_more</span>
</div>
</div>
</div>
{/* Şifre ve Şifre Tekrar Alanları */}
<div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-x-5">
<div className="flex flex-col gap-1">
<label className="font-label-md text-label-md text-on-surface">Şifre Oluştur</label>
<div className="relative flex items-center">
<span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">lock</span>
<input className="w-full h-12 pl-11 pr-11 rounded-lg bg-surface-dim/80 text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:bg-surface-container-low transition-colors shadow-inner" id="passwordInput" placeholder="En az 6 karakter" required type={showPassword ? 'text' : 'password'} name="password" minLength={6} />
<button aria-label="Şifreyi Göster" className="absolute right-3.5 text-on-surface-variant hover:text-on-surface transition-colors" type="button" onClick={() => setShowPassword(!showPassword)}>
<span className="material-symbols-outlined text-[18px]">visibility</span>
</button>
</div>
</div>
<div className="flex flex-col gap-1">
<label className="font-label-md text-label-md text-on-surface">Şifre Tekrarı</label>
<div className="relative flex items-center">
<span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">lock_reset</span>
<input className="w-full h-12 pl-11 pr-4 rounded-lg bg-surface-dim/80 text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant/50 focus:outline-none focus:bg-surface-container-low transition-colors shadow-inner" placeholder="Şifrenizi tekrar yazın" required type={showPassword ? 'text' : 'password'} name="passwordConfirm" />
</div>
</div>
</div>
{/* Davet Kodu (Joker & Can Ödülü) */}
<div className="md:col-span-2 p-3 rounded-lg bg-surface-container-high/60 backdrop-blur-md flex flex-col gap-2 shadow-sm">
<div className="flex items-center justify-between">
<div className="flex items-center gap-1.5">
<span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>redeem</span>
<span className="font-label-md text-label-md text-on-surface font-semibold">Davet Kodu (İsteğe Bağlı)</span>
</div>
</div>
<div className="relative flex items-center">
<input className="w-full h-11 pl-3.5 pr-20 uppercase rounded bg-surface-dim/90 text-secondary font-label-currency text-body-sm placeholder:normal-case placeholder:font-body-md placeholder:text-on-surface-variant/50 focus:outline-none transition-colors" placeholder="Arkadaşının kodunu gir, avantaj kazan" type="text" name="referral" />
</div>
</div>
{/* KVKK ve Kullanım Koşulları Checkbox */}
<label className="md:col-span-2 flex items-start gap-2.5 mt-1 cursor-pointer select-none group">
<div className="relative flex items-center justify-center mt-0.5">
<input className="peer sr-only" required type="checkbox" />
<div className="w-5 h-5 rounded bg-surface-dim peer-checked:bg-primary-container peer-checked:shadow-[0_0_10px_rgba(255,107,0,0.5)] transition-all flex items-center justify-center">
<span className="material-symbols-outlined text-on-primary-container text-[16px] font-bold opacity-0 peer-checked:opacity-100 transition-opacity">check</span>
</div>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
<a className="text-primary hover:underline font-semibold" href="#">Kullanım Koşulları</a> ve <a className="text-primary hover:underline font-semibold" href="#">KVKK Aydınlatma Metnini</a> okudum, yarışma şartlarını onaylıyorum.
          </span>
</label>
{/* CTA Action Button: Devam Et & E-postayı Doğrula */}
<button className="md:col-span-2 w-full h-14 mt-2 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary font-headline-sm text-headline-sm flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(255,107,0,0.35)] active:scale-[0.98] transition-all duration-150 hover:brightness-110" type="submit">
<span>Devam Et & E-postayı Doğrula</span>
<span className="material-symbols-outlined text-[20px] font-bold">arrow_forward</span>
</button>
</form>
</div>
{/* Login Link Footer Anchor */}
<div className="mt-space-md mb-space-sm text-center">
<p className="font-body-md text-body-md text-on-surface-variant">
        Zaten bir hesabın var mı? 
        <a className="font-label-md text-label-md text-primary font-bold hover:underline ml-1 inline-flex items-center gap-0.5" href="#" onClick={e => { e.preventDefault(); (onGoLogin ?? onBack)?.(); }}>
          Giriş Yap
          <span className="material-symbols-outlined text-[14px]">open_in_new</span>
</a>
</p>
</div>
</div>
</div>
</main>
  </div>
  );
};

export default RegisterScreen;
