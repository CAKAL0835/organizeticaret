import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useLanguage, localeFor, fmt } from '../i18n/LanguageContext';
import { callFunction } from '../lib/functions';
import Logo from './Logo';
import LanguageSelector from './LanguageSelector';

interface Delivery {
  kind: 'message' | 'video' | 'diary';
  sender: string;
  language: string;
  recipientName: string;
  title?: string;
  content?: string;
  videoUrl?: string | null;
  createdAt?: string;
  entries?: { entry_date: string; content: string }[];
}

/** Alıcının e-postadaki özel bağlantıyla açtığı sayfa (oturum gerekmez). */
export default function DeliveryViewer({ token }: { token: string }) {
  const { t, language, setLanguage } = useLanguage();
  const locale = localeFor(language);
  const [state, setState] = useState<'loading' | 'ok' | 'missing'>('loading');
  const [data, setData] = useState<Delivery | null>(null);

  useEffect(() => {
    callFunction<Delivery>('get-delivery', { query: { token } }).then((r) => {
      if (r.ok && r.data) {
        setData(r.data);
        setState('ok');
        // Alıcı henüz dil seçmediyse gönderenin dilini kullan.
        let stored: string | null = null;
        try {
          stored = localStorage.getItem('willtoyou-language');
        } catch {
          stored = null;
        }
        if (!stored && r.data.language) setLanguage(r.data.language);
      } else {
        setState('missing');
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e7f1ef] via-[#f7f5f0] to-[#f7f5f0]">
      <header className="flex items-center justify-between px-5 py-4 max-w-3xl mx-auto">
        <Logo size="small" />
        <LanguageSelector />
      </header>

      <main className="max-w-3xl mx-auto px-5 pb-16 pt-4 animate-fade-up">
        {state === 'loading' && <p className="text-center text-gray-500 py-20">{t.cLoading}</p>}

        {state === 'missing' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <p className="text-gray-700">{t.viewNotFound}</p>
          </div>
        )}

        {state === 'ok' && data && (
          <article className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-10">
            <p className="text-sm text-primary-700 font-medium">{fmt(t.viewFrom, [data.sender || 'WillToYou'])}</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink-800 mt-2 mb-6">
              {data.kind === 'diary' ? fmt(t.viewDiaryTitle, [data.sender]) : data.title}
            </h1>
            <p className="text-gray-500 mb-4">{fmt(t.viewDear, [data.recipientName])}</p>

            {data.kind === 'message' && <div className="font-display text-lg sm:text-xl leading-relaxed text-gray-800 whitespace-pre-wrap">{data.content}</div>}

            {data.kind === 'video' && (
              <>
                {data.videoUrl ? (
                  <video src={data.videoUrl} controls className="w-full rounded-2xl bg-black max-h-[70vh]" />
                ) : (
                  <p className="text-gray-500">{t.viewVideoUnavailable}</p>
                )}
                {data.content && <p className="mt-5 text-gray-700 whitespace-pre-wrap">{data.content}</p>}
              </>
            )}

            {data.kind === 'diary' && (
              <div className="space-y-8">
                {(data.entries ?? []).map((e, i) => (
                  <section key={i}>
                    <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">
                      {new Date(e.entry_date).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <div className="font-display text-lg leading-relaxed text-gray-800 whitespace-pre-wrap">{e.content}</div>
                  </section>
                ))}
              </div>
            )}

            <p className="mt-10 pt-6 border-t border-gray-100 text-sm text-gray-400 flex items-center justify-center gap-2">
              <Heart className="w-4 h-4 text-primary-400" />
              {t.viewFooter}
            </p>
          </article>
        )}
      </main>
    </div>
  );
}
