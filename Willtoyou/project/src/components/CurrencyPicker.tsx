import { currencyLabel, useCurrency } from '../i18n/CurrencyContext';
import { useLanguage } from '../i18n/LanguageContext';
import { currencyStrings } from '../i18n/pay';

/** Gösterim para birimi seçici (ödeme her zaman TL; bkz. CurrencyContext). */
export default function CurrencyPicker({ compact = false }: { compact?: boolean }) {
  const { language } = useLanguage();
  const { currency, setCurrency, currencies } = useCurrency();
  const s = currencyStrings[language] ?? currencyStrings.en;
  return (
    <label className="block">
      <span className={compact ? 'sr-only' : 'block text-sm font-medium text-gray-900 mb-1'}>{s.label}</span>
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        aria-label={s.label}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0f4a49]"
      >
        {currencies.map((c) => (
          <option key={c} value={c}>
            {currencyLabel(c, language)}
          </option>
        ))}
      </select>
      {!compact && <span className="block text-xs text-gray-500 mt-1">{s.hint}</span>}
    </label>
  );
}
