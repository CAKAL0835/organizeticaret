// Uygulama ilk açıldığında gösterilen 3 sayfalık tanıtım (onboarding)
import { useRef, useState } from 'react';
import { LOGO_URL } from './brand';

interface OnboardingScreenProps {
  onFinish: () => void;
}

interface Slide {
  icon: string;
  accent: string; // ikon rengi
  glow: string; // arka plan parlaması
  badge: string;
  title: string;
  text: string;
  points: { icon: string; label: string }[];
}

const SLIDES: Slide[] = [
  {
    icon: 'emoji_events',
    accent: 'text-secondary',
    glow: 'bg-secondary-container/25',
    badge: 'Canlı Bilgi Yarışması',
    title: 'Her Gün ₺1.000.000 Kazanma Şansı',
    text: 'Her akşam canlı yayında, dünyanın farklı yerlerinden sunucular soruları soruyor. Telefonundan katıl, cevapla, büyük ödülün peşine düş.',
    points: [
      { icon: 'live_tv', label: 'YouTube ve TV’de canlı yayın' },
      { icon: 'smartphone', label: 'Cevaplar uygulamadan, anında' },
    ],
  },
  {
    icon: 'volunteer_activism',
    accent: 'text-tertiary',
    glow: 'bg-tertiary-container/25',
    badge: 'Sosyal Sorumluluk',
    title: 'İyilik Yap, Ödüle Hak Kazan',
    text: 'Herkes yarışabilir; ödülü ise günün sosyal görevini tamamlayanlar alır. Görevler 1–2 gün önceden duyurulur.',
    points: [
      { icon: 'favorite', label: 'Vakıflara bağış ve dayanışma görevleri' },
      { icon: 'verified', label: 'Görevin onaylanınca ödül hakkın açılır' },
    ],
  },
  {
    icon: 'videocam',
    accent: 'text-primary-container',
    glow: 'bg-primary-container/25',
    badge: 'Büyük Final',
    title: 'Son 10’a Kal, Canlı Yayında Kazan',
    text: 'Cevaplarının doğru olup olmadığını yarışma boyunca kimse bilmez. Son 10 kişi telefondan görüntülü bağlanır, tek kişi kalana kadar devam edilir.',
    points: [
      { icon: 'lock', label: 'Sonuçlar son 10’a kadar gizli' },
      { icon: 'account_balance', label: 'Ödül ertesi sabah 08:30’da hesabında' },
    ],
  },
];

const OnboardingScreen = ({ onFinish }: OnboardingScreenProps) => {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const isLast = index === SLIDES.length - 1;

  const next = () => (isLast ? onFinish() : setIndex(i => i + 1));
  const prev = () => setIndex(i => Math.max(0, i - 1));

  // Parmakla sağa/sola kaydırma
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -50 && !isLast) next();
    if (dx > 50) prev();
  };

  return (
    <div className="bg-surface text-on-surface pt-safe pb-safe min-h-screen flex flex-col overflow-hidden">
      <div className="w-full max-w-md md:max-w-4xl mx-auto flex flex-col flex-1">
        {/* Üst çubuk: logo ve Atla */}
        <div className="flex items-center justify-between px-margin-mobile h-16">
          <div className="flex items-center gap-2">
            <img src={LOGO_URL} alt="Yarış Kazan" className="w-9 h-9 rounded-lg" />
            <span className="font-headline-sm text-headline-sm">Yarış Kazan</span>
          </div>
          {!isLast && (
            <button type="button" onClick={onFinish} className="px-3 py-1.5 rounded-full font-label-md text-label-md text-on-surface-variant hover:text-on-surface">
              Atla
            </button>
          )}
        </div>

        {/* Sayfalar */}
        <div className="flex-1 overflow-hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div className="flex h-full transition-transform duration-300 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
            {SLIDES.map(slide => (
              <section key={slide.title} className="w-full shrink-0 h-full flex flex-col md:flex-row items-center justify-center px-margin-mobile text-center md:text-left gap-space-md md:gap-16">
                {/* Görsel */}
                <div className="relative flex items-center justify-center w-56 h-56 md:w-80 md:h-80 mb-space-sm shrink-0">
                  <div className={`absolute inset-0 rounded-full blur-3xl ${slide.glow}`} />
                  <div className="absolute inset-6 rounded-full border border-surface-container-highest" />
                  <div className="absolute inset-14 rounded-full border border-surface-container-high" />
                  <div className="relative w-32 h-32 rounded-[2rem] bg-surface-container-high shadow-2xl flex items-center justify-center rotate-3">
                    <span className={`material-symbols-outlined text-[72px] ${slide.accent}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                      {slide.icon}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-center md:items-start gap-space-md">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-container-high font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                  {slide.badge}
                </span>
                <h1 className="font-headline-xl-mobile text-headline-xl-mobile tracking-tight">{slide.title}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-[320px]">{slide.text}</p>
                <ul className="flex flex-col gap-2 w-full max-w-[320px] mt-space-xs">
                  {slide.points.map(p => (
                    <li key={p.label} className="flex items-center gap-3 rounded-xl bg-surface-container px-3 py-2.5 text-left">
                      <span className={`material-symbols-outlined text-[20px] ${slide.accent}`}>{p.icon}</span>
                      <span className="font-body-md text-body-md">{p.label}</span>
                    </li>
                  ))}
                </ul>
                </div>
              </section>
            ))}
          </div>
        </div>

        {/* Alt: sayfa noktaları ve buton */}
        <div className="px-margin-mobile pb-space-lg pt-space-md flex flex-col items-center gap-space-md md:max-w-sm md:mx-auto md:w-full">
          <div className="flex items-center gap-2" aria-label={`Sayfa ${index + 1} / ${SLIDES.length}`}>
            {SLIDES.map((s, i) => (
              <button
                key={s.title}
                type="button"
                aria-label={`${i + 1}. sayfa`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${i === index ? 'w-8 bg-primary-container' : 'w-2 bg-surface-container-highest'}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            className="w-full py-3.5 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 shadow-[0_4px_24px_rgba(255,107,0,0.45)] active:scale-[0.98] transition-all"
          >
            <span>{isLast ? 'Başla' : 'İleri'}</span>
            <span className="material-symbols-outlined text-[20px]">{isLast ? 'rocket_launch' : 'arrow_forward'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingScreen;
