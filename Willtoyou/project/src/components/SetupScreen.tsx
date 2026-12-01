import { useState } from 'react';
import { useLanguage, availableLanguages } from '../i18n/LanguageContext';
import { setupStrings } from '../i18n/setup';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import Logo from './Logo';
import InactivitySettings from './InactivitySettings';

/** Girişten sonra bir kez gösterilir: dil + hareketsizlik süresi + uyarı sayısı + onay. */
export default function SetupScreen() {
  const { language, setLanguage } = useLanguage();
  const { profile, refreshProfile } = useAuth();
  const s = setupStrings[language] ?? setupStrings.en;
  const [days, setDays] = useState(profile?.inactivity_days ?? 30);
  const [count, setCount] = useState(profile?.warning_count ?? 4);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    if (!consent) {
      setError(s.consentNeeded);
      return;
    }
    if (!profile) return;
    setBusy(true);
    setError('');
    const { error: e } = await supabase
      .from('profiles')
      .update({ inactivity_days: days, warning_count: count, consent_at: new Date().toISOString(), setup_done: true, language })
      .eq('id', profile.id);
    setBusy(false);
    if (e) {
      setError(e.message);
      return;
    }
    await refreshProfile();
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 overflow-x-hidden">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex justify-center">
          <Logo size="medium" showText={true} />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-8 space-y-6">
          <div>
            <h1 className="font-display text-2xl text-ink-900 mb-1">{s.title}</h1>
            <p className="text-sm text-gray-600">{s.intro}</p>
          </div>

          <div>
            <p className="font-medium text-gray-900 mb-2">{s.language}</p>
            <div className="grid grid-cols-2 gap-2">
              {availableLanguages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm text-left transition-colors ${
                    l.code === language ? 'border-ink-900 bg-ink-900 text-white' : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <span className="text-lg">{l.flag}</span>
                  <span className="truncate">{l.name}</span>
                </button>
              ))}
            </div>
          </div>

          <InactivitySettings days={days} count={count} onChange={(d, c) => { setDays(d); setCount(c); }} />

          <label className="flex items-start gap-3 text-sm text-gray-800 cursor-pointer">
            <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setError(''); }} className="mt-1 h-4 w-4 shrink-0" />
            <span className="break-words">{s.consent}</span>
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            onClick={save}
            disabled={busy}
            className="w-full bg-ink-900 text-white py-3 rounded-xl font-medium hover:bg-ink-800 disabled:opacity-60 transition-colors"
          >
            {s.save}
          </button>
        </div>
      </div>
    </div>
  );
}
