import { useLanguage, fmt } from '../i18n/LanguageContext';
import { setupStrings } from '../i18n/setup';
import { DEFAULT_SETTINGS, INACTIVITY_CHOICES, WARNING_COUNT_MAX, WARNING_COUNT_MIN, settingsFor } from '../../supabase/functions/_shared/logic';

interface Props {
  days: number;
  count: number;
  onChange: (days: number, count: number) => void;
}

/** Hareketsizlik süresi + uyarı sayısı seçimi (kurulum ekranı ve Güvenlik sayfasında ortak). */
export default function InactivitySettings({ days, count, onChange }: Props) {
  const { language } = useLanguage();
  const s = setupStrings[language] ?? setupStrings.en;
  const labels: Record<number, string> = { 15: s.d15, 30: s.d30, 60: s.d60, 90: s.d90 };
  const plan = settingsFor(DEFAULT_SETTINGS, days, count);
  const counts = Array.from({ length: WARNING_COUNT_MAX - WARNING_COUNT_MIN + 1 }, (_, i) => WARNING_COUNT_MIN + i);

  const chip = (active: boolean) =>
    `px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
      active ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
    }`;

  return (
    <div className="space-y-5">
      <div>
        <p className="font-medium text-gray-900">{s.period}</p>
        <p className="text-sm text-gray-500 mb-2">{s.periodHelp}</p>
        <div className="flex flex-wrap gap-2">
          {INACTIVITY_CHOICES.map((d) => (
            <button key={d} type="button" onClick={() => onChange(d, count)} className={chip(d === days)}>
              {labels[d]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-medium text-gray-900">{s.warnings}</p>
        <p className="text-sm text-gray-500 mb-2">{s.warningsHelp}</p>
        <div className="flex flex-wrap gap-2">
          {counts.map((c) => (
            <button key={c} type="button" onClick={() => onChange(days, c)} className={chip(c === count)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-gray-600 bg-gray-50 rounded-xl px-4 py-3 break-words">
        {fmt(s.schedule, [plan.warningDays.join(', '), plan.decisionDays])}
      </p>
    </div>
  );
}
