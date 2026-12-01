import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import LanguageSelector from './LanguageSelector';

interface OnboardingProps {
  onFinish: () => void;
}

/** Görselde eski logonun silindiği yerin merkezi (görsel boyutuna göre yüzde); yeni logo buraya yerleşir. */
const LOGO_BOX = [
  { cx: 50.07, cy: 29.32 },
  { cx: 50.47, cy: 24.52 },
  { cx: 50.98, cy: 24.52 }
];
const LOGO_WIDTH = 18; // görsel genişliğinin yüzdesi

export default function Onboarding({ onFinish }: OnboardingProps) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const touchStart = useRef<number | null>(null);

  const slides = [
    { image: '/brand/slide-1.jpg', title: t.obT1, body: t.obB1 },
    { image: '/brand/slide-2.jpg', title: t.obT2, body: t.obB2 },
    { image: '/brand/slide-3.jpg', title: t.obT3, body: t.obB3 }
  ];
  const last = index === slides.length - 1;

  const go = useCallback(
    (to: number) => {
      if (to < 0 || to >= slides.length || to === index) return;
      setDirection(to > index ? 'next' : 'prev');
      setIndex(to);
    },
    [index, slides.length]
  );

  const next = useCallback(() => (last ? onFinish() : go(index + 1)), [go, index, last, onFinish]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, index, next]);

  // Görselleri ve logoyu önceden yükle
  useEffect(() => {
    [...slides.map((s) => s.image), '/brand/logo.png'].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const slide = slides[index];
  const box = LOGO_BOX[index];
  const anim = direction === 'next' ? 'animate-slide-left' : 'animate-slide-right';

  return (
    <div
      className="relative min-h-screen flex flex-col overflow-hidden bg-[#f4f3ee]"
      onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStart.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStart.current;
        touchStart.current = null;
        if (Math.abs(dx) > 50) dx < 0 ? next() : go(index - 1);
      }}
    >
      {/* Dil seçici */}
      <div className="absolute top-3 right-3 z-20 rounded-full bg-white/80 backdrop-blur shadow-sm animate-fade-in">
        <LanguageSelector />
      </div>

      {/* Görsel + logo */}
      <div key={`img-${index}`} className={`relative w-full ${anim}`}>
        <div
          className="overflow-hidden h-[46vh] min-h-[300px] md:h-auto md:min-h-0 md:mx-auto md:max-w-4xl"
          style={{ WebkitMaskImage: 'linear-gradient(to bottom, #000 82%, transparent)', maskImage: 'linear-gradient(to bottom, #000 82%, transparent)' }}
        >
          <div className="relative inline-block h-full md:block md:h-auto md:w-full animate-pan md:animate-none">
            <img src={slide.image} alt="" draggable={false} className="block h-full w-auto max-w-none md:w-full md:h-auto select-none" />
            <img
              src="/brand/logo.png"
              alt="WillToYou"
              draggable={false}
              className="absolute select-none drop-shadow-sm"
              style={{ left: `${box.cx}%`, top: `${box.cy}%`, width: `${LOGO_WIDTH}%`, transform: 'translate(-50%, -50%)' }}
            />
          </div>
        </div>
      </div>

      {/* Metin */}
      <main className="relative z-10 flex-1 flex flex-col items-center px-6 -mt-2 text-center">
        <div key={`txt-${index}`} className={`w-full max-w-xl ${anim}`}>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink-800 leading-tight mb-3">{slide.title}</h1>
          <p className="text-gray-600 leading-relaxed text-[15px] sm:text-lg">{slide.body}</p>
        </div>
      </main>

      {/* Alt çubuk */}
      <footer className="relative z-10 px-5 sm:px-8 pb-8 pt-6 flex items-center justify-between max-w-md w-full mx-auto">
        <button
          onClick={() => go(index - 1)}
          aria-label={t.obBack}
          className={`w-11 h-11 rounded-full bg-white shadow-sm border border-gray-200 text-gray-600 flex items-center justify-center hover:shadow-md ${
            index === 0 ? 'opacity-0 pointer-events-none' : ''
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2" role="tablist">
          {slides.map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === index}
              aria-label={`${i + 1}`}
              onClick={() => go(i)}
              className={`h-2 rounded-full transition-all duration-300 ${i === index ? 'w-7 bg-[#c4733f]' : 'w-2 bg-gray-300 hover:bg-gray-400'}`}
            />
          ))}
        </div>

        <button
          onClick={next}
          aria-label={last ? t.obStart : t.obNext}
          className={`h-11 rounded-full bg-gradient-to-r from-[#c97a45] to-[#a85d2c] text-white font-medium shadow-lg shadow-[#c4733f]/30 flex items-center justify-center gap-2 hover:shadow-xl ${
            last ? 'px-6' : 'w-11'
          }`}
        >
          {last ? (
            <>
              <span>{t.obStart}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <ArrowRight className="w-5 h-5" />
          )}
        </button>
      </footer>
    </div>
  );
}
