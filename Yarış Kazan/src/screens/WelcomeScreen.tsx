// Tanıtımdan sonra (ve oturum kapalıyken) açılan karşılama: Kayıt Ol / Giriş Yap
import { LOGO_URL } from './brand';

interface WelcomeScreenProps {
  onRegister: () => void;
  onLogin: () => void;
  liveShowTime?: string;
}

const WelcomeScreen = ({ onRegister, onLogin, liveShowTime }: WelcomeScreenProps) => (
  <div className="bg-surface text-on-surface pt-safe pb-safe min-h-screen flex flex-col overflow-hidden">
    <main className="relative flex-1 w-full max-w-md md:max-w-4xl mx-auto flex flex-col md:flex-row md:items-center md:gap-16 px-margin-mobile pb-space-xl">
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-80 bg-primary-container/20 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute bottom-24 -left-20 w-72 h-72 bg-tertiary-container/10 rounded-full blur-[85px] pointer-events-none" />

      <div className="relative flex-1 flex flex-col items-center justify-center text-center gap-space-sm">
        <div className="relative mb-space-sm">
          <div className="absolute inset-0 bg-primary-container/25 rounded-full blur-xl scale-95 animate-pulse" />
          <img src={LOGO_URL} alt="Yarış Kazan Logosu" className="relative w-44 h-44 rounded-[2rem] drop-shadow-[0_12px_24px_rgba(255,107,0,0.35)]" />
        </div>
        <h1 className="font-headline-xl-mobile text-headline-xl-mobile text-secondary font-extrabold tracking-tight">Her Gün ₺1.000.000 Kazan!</h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-[300px]">Sosyal sorumluluk görevli canlı bilgi yarışması</p>
        {liveShowTime && (
          <div className="flex items-center gap-2 mt-space-sm px-3 py-1.5 rounded-full bg-surface-container-high">
            <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
            <span className="font-label-sm text-label-sm text-on-surface">Canlı yayın her akşam {liveShowTime}’da</span>
          </div>
        )}
      </div>

      <div className="relative flex flex-col gap-space-sm md:flex-1 md:max-w-sm">
        <button
          type="button"
          onClick={onRegister}
          className="w-full py-3.5 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 shadow-[0_4px_24px_rgba(255,107,0,0.45)] active:scale-[0.98] transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">person_add</span>
          Kayıt Ol
        </button>
        <button
          type="button"
          onClick={onLogin}
          className="w-full py-3.5 rounded-xl bg-surface-container-high text-on-surface font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 hover:bg-surface-container-highest active:scale-[0.98] transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">login</span>
          Giriş Yap
        </button>
      </div>
    </main>
  </div>
);

export default WelcomeScreen;
