import { useEffect, useRef, useState } from 'react';
import { useAppConfig } from '../hooks/useAppConfig';
import { useLanguage } from '../i18n/LanguageContext';
import { homeStrings } from '../i18n/home';

interface Sponsor {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string;
  isActive: boolean;
}

interface Slide {
  id: string;
  title: string;
  imageUrl?: string;
  linkUrl?: string;
  text?: string;
}

const BRAND_BG = [
  'linear-gradient(135deg,#0f4a49 0%,#1d7a76 100%)',
  'linear-gradient(135deg,#c4733f 0%,#e29a62 100%)',
  'linear-gradient(135deg,#0e1628 0%,#2b3a63 100%)'
];

/**
 * Ana sayfa üstündeki kaydırıcı: tam genişlik, 5 saniyede bir sağdan sola kayar.
 * İçerik yönetici panelinden gelir (en çok 10 görsel). Hiç reklam yoksa marka mesajları gösterilir.
 */
export default function SponsorSlider() {
  const { content } = useAppConfig();
  const { language } = useLanguage();
  const h = homeStrings[language] ?? homeStrings.en;

  const sponsors = (Array.isArray(content.sponsors) ? (content.sponsors as Sponsor[]) : [])
    .filter((s) => s && s.isActive !== false && /^https:\/\//i.test(s.imageUrl || ''))
    .slice(0, 10);
  const slides: Slide[] =
    sponsors.length > 0
      ? sponsors.map((s) => ({ id: s.id, title: s.title, imageUrl: s.imageUrl, linkUrl: s.linkUrl }))
      : [
          { id: 'b1', title: h.slide1, text: h.slide1 },
          { id: 'b2', title: h.slide2, text: h.slide2 },
          { id: 'b3', title: h.slide3, text: h.slide3 }
        ];
  const count = slides.length;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    if (count < 2 || paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(timer);
  }, [count, paused]);

  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-gray-100 shadow-sm select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        startX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (startX.current === null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => {
          const inner = s.imageUrl ? (
            <img src={s.imageUrl} alt={s.title} draggable={false} loading="lazy" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center px-8 text-center" style={{ background: BRAND_BG[i % BRAND_BG.length] }}>
              <p className="font-display text-xl md:text-3xl text-white leading-snug">{s.text}</p>
            </div>
          );
          return (
            <div key={s.id} className="w-full shrink-0 aspect-[16/8] md:aspect-[16/5]">
              {s.linkUrl && /^https?:\/\//i.test(s.linkUrl) ? (
                <a href={s.linkUrl} target="_blank" rel="noopener noreferrer sponsored" className="block w-full h-full" aria-label={s.title}>
                  {inner}
                </a>
              ) : (
                inner
              )}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={String(i + 1)}
              className={`h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
