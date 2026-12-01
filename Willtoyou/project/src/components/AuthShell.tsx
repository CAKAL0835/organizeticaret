import React from 'react';
import Logo from './Logo';
import LanguageSelector from './LanguageSelector';
import { useLanguage, fmt } from '../i18n/LanguageContext';

export default function AuthShell({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-gray-50">
      {/* Marka paneli (yalnızca geniş ekranda) */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#9dd3d3] via-[#eef1ea] to-[#f2c98f] p-12">
        <div className="relative animate-fade-in">
          <Logo />
        </div>

        <div className="relative max-w-md">
          <h2 className="font-display text-4xl xl:text-5xl font-semibold leading-tight text-ink-800 animate-fade-up">
            {t.ash01}
          </h2>
          <p className="mt-5 text-ink-700/80 text-lg leading-relaxed animate-fade-up [animation-delay:.12s]">
            {t.ash02}
          </p>
        </div>

        <img
          src="/brand/slide-3.jpg"
          alt=""
          aria-hidden
          draggable={false}
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-90 animate-fade-in"
          style={{ WebkitMaskImage: 'linear-gradient(to top, #000 40%, transparent)', maskImage: 'linear-gradient(to top, #000 40%, transparent)', mixBlendMode: 'multiply' }}
        />

        <p className="relative text-sm text-ink-700/50">{fmt(t.ash03, [new Date().getFullYear()])}</p>
      </aside>

      {/* Form alanı */}
      <main className="relative flex items-center justify-center p-5 sm:p-10">
        <div className="absolute top-4 right-4 z-10">
          <LanguageSelector />
        </div>
        <div className="w-full max-w-md animate-fade-up">
          <div className="lg:hidden flex justify-center mb-8">
            <Logo size="large" />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
