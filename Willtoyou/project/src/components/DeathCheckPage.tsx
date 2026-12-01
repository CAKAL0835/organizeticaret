import { useEffect, useState } from 'react';
import { HeartPulse, ShieldAlert } from 'lucide-react';
import { useLanguage, fmt } from '../i18n/LanguageContext';
import { callFunction } from '../lib/functions';
import Logo from './Logo';
import LanguageSelector from './LanguageSelector';

interface Info {
  userName: string;
  contactName: string;
  status: 'pending' | 'alive' | 'confirmed';
  profileStatus: string;
}

/** Güvenilir kişinin e-postadaki bağlantıyla açtığı doğrulama sayfası. */
export default function DeathCheckPage({ token, initialAction }: { token: string; initialAction: 'alive' | 'confirm' | null }) {
  const { t } = useLanguage();
  const [info, setInfo] = useState<Info | null>(null);
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState<'alive' | 'confirmed' | 'already' | 'notpending' | 'error' | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(initialAction === 'confirm');

  useEffect(() => {
    callFunction<Info>('death-check', { query: { token } }).then((r) => {
      if (r.ok && r.data) setInfo(r.data);
      setLoading(false);
    });
  }, [token]);

  const answer = async (action: 'alive' | 'confirm') => {
    setBusy(true);
    const r = await callFunction<{ ok?: boolean; status?: string; error?: string }>('death-check', { body: { token, action } });
    setBusy(false);
    if (r.status === 409) return setDone('notpending');
    if (!r.ok || !r.data?.ok) return setDone('error');
    if (r.data.status === 'alive') return setDone('alive');
    if (r.data.status === 'confirmed') return setDone('confirmed');
    setDone('already');
  };

  const message = {
    alive: t.chkDoneAlive,
    confirmed: t.chkDoneConfirm,
    already: t.chkAlready,
    notpending: t.chkNotPending,
    error: t.chkError
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e7f1ef] via-[#f7f5f0] to-[#f7f5f0]">
      <header className="flex items-center justify-between px-5 py-4 max-w-2xl mx-auto">
        <Logo size="small" />
        <LanguageSelector />
      </header>

      <main className="max-w-2xl mx-auto px-5 pb-16 pt-6 animate-fade-up">
        {loading && <p className="text-center text-gray-500 py-20">{t.cLoading}</p>}

        {!loading && !info && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center text-gray-700">{t.viewNotFound}</div>
        )}

        {!loading && info && (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-10">
            {done ? (
              <div className="text-center py-6">
                <HeartPulse className="w-12 h-12 text-primary-500 mx-auto mb-4" />
                <p className="text-lg text-gray-800">{message[done]}</p>
              </div>
            ) : info.status !== 'pending' ? (
              <p className="text-center text-gray-700 py-6">{t.chkAlready}</p>
            ) : (
              <>
                <h1 className="font-display text-3xl font-semibold text-ink-800 mb-3">{fmt(t.chkTitle, [info.userName])}</h1>
                <p className="text-gray-600 mb-8">{fmt(t.chkBody, [info.userName])}</p>

                <div className="space-y-3">
                  <button
                    disabled={busy}
                    onClick={() => answer('alive')}
                    className="w-full py-3.5 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {t.chkAlive}
                  </button>

                  {!confirming ? (
                    <button
                      disabled={busy}
                      onClick={() => setConfirming(true)}
                      className="w-full py-3.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50"
                    >
                      {t.chkConfirm}
                    </button>
                  ) : (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                      <p className="text-sm text-red-800 flex items-start gap-2 mb-3">
                        <ShieldAlert className="w-5 h-5 shrink-0" />
                        {t.chkConfirmWarn}
                      </p>
                      <button
                        disabled={busy}
                        onClick={() => answer('confirm')}
                        className="w-full py-3 rounded-lg bg-gray-800 text-white font-medium hover:bg-gray-900 disabled:opacity-50"
                      >
                        {t.chkConfirm}
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
