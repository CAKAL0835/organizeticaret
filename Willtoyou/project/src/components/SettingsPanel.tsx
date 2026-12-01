import { useEffect, useState } from 'react';
import { useLanguage, availableLanguages } from '../i18n/LanguageContext';
import CurrencyPicker from './CurrencyPicker';
import { setupStrings } from '../i18n/setup';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import InactivitySettings from './InactivitySettings';
import { privacyStrings } from '../i18n/privacy';
import { isDeviceRooted, isNative, setSecureScreen } from '../lib/native';

export default function SettingsPanel() {
  const { t, language, setLanguage } = useLanguage();
  const { profile, refreshProfile } = useAuth();
  const s = setupStrings[language] ?? setupStrings.en;
  const [days, setDays] = useState(profile?.inactivity_days ?? 30);
  const [count, setCount] = useState(profile?.warning_count ?? 4);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const p = privacyStrings[language] ?? privacyStrings.en;
  const [secure, setSecure] = useState(() => {
    try {
      return localStorage.getItem('wty-secure') === '1';
    } catch {
      return false;
    }
  });
  const [rooted, setRooted] = useState(false);
  useEffect(() => {
    isDeviceRooted().then(setRooted);
  }, []);
  const toggleSecure = (on: boolean) => {
    setSecure(on);
    try {
      localStorage.setItem('wty-secure', on ? '1' : '0');
    } catch {
      /* depolama kapalıysa yalnızca bu oturumda geçerli olur */
    }
    setSecureScreen(on);
  };

  const dirty = days !== (profile?.inactivity_days ?? 30) || count !== (profile?.warning_count ?? 4);

  const save = async () => {
    if (!profile) return;
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.from('profiles').update({ inactivity_days: days, warning_count: count }).eq('id', profile.id);
    setBusy(false);
    if (error) {
      setMsg({ ok: false, text: error.message });
      return;
    }
    await refreshProfile();
    setMsg({ ok: true, text: s.saved });
  };

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20 md:pb-6">
      <h2 className="text-2xl font-bold text-gray-900">{t.appSettingsTitle}</h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 md:p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">{s.language}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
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

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 md:p-6">
        <CurrencyPicker />
      </div>

      {(isNative() || rooted) && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 md:p-6 space-y-3">
          <h3 className="text-lg font-semibold text-gray-900">{p.title}</h3>
          {rooted && <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">{p.rooted}</p>}
          {isNative() && (
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={secure} onChange={(e) => toggleSecure(e.target.checked)} />
              <span>
                <span className="block text-sm font-medium text-gray-900">{p.secureLabel}</span>
                <span className="block text-xs text-gray-500">{p.secureHelp}</span>
              </span>
            </label>
          )}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 md:p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{s.settingsTitle}</h3>
          <p className="text-sm text-gray-500">{s.settingsHelp}</p>
        </div>
        <InactivitySettings days={days} count={count} onChange={(d, c) => { setDays(d); setCount(c); setMsg(null); }} />
        {msg && <p className={`text-sm ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</p>}
        <button
          onClick={save}
          disabled={busy || !dirty}
          className="bg-ink-900 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-ink-800 disabled:opacity-50 transition-colors"
        >
          {t.save ?? 'OK'}
        </button>
      </div>
    </div>
  );
}
