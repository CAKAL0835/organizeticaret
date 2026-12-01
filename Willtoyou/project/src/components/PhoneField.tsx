import { useMemo } from 'react';
import { Contact as ContactIcon } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { dialOptions, splitPhone } from '../lib/dialCodes';
import { isNative, pickPhoneContact } from '../lib/native';

interface Props {
  iso: string;
  onIso: (iso: string) => void;
  value: string;
  onValue: (v: string) => void;
  ringClass?: string;
  required?: boolean;
  /** Rehberden seçilince (telefon uygulamasında) çağrılır; ad boş formu doldurmak için verilir. */
  onPicked?: (name: string) => void;
  /** Telefon rehberi düğmesini göster (yalnızca telefon uygulamasında görünür). */
  showPicker?: boolean;
}

/** Ülke kodu (dünyadaki tüm ülkeler) + numara + isteğe bağlı rehber seçici. */
export default function PhoneField({ iso, onIso, value, onValue, ringClass = 'focus:ring-primary-500', required, onPicked, showPicker }: Props) {
  const { language } = useLanguage();
  const options = useMemo(() => dialOptions(language), [language]);

  const pick = async () => {
    const c = await pickPhoneContact();
    if (!c) return;
    const { iso: found, national } = splitPhone(c.phone);
    if (found) onIso(found);
    onValue(national);
    if (c.name && onPicked) onPicked(c.name);
  };

  return (
    <div className="flex min-w-0">
      <select
        value={iso}
        onChange={(e) => onIso(e.target.value)}
        className={`w-[6.5rem] shrink-0 px-2 py-2 border border-gray-300 rounded-l-lg focus:ring-2 ${ringClass} focus:border-transparent bg-gray-50`}
        aria-label="+"
      >
        {options.map((o) => (
          <option key={o.iso} value={o.iso}>
            {o.label}
          </option>
        ))}
      </select>
      <input
        type="tel"
        inputMode="tel"
        value={value}
        onChange={(e) => onValue(e.target.value)}
        required={required}
        className={`flex-1 min-w-0 w-full px-3 py-2 border border-gray-300 ${showPicker && isNative() ? '' : 'rounded-r-lg'} focus:ring-2 ${ringClass} focus:border-transparent`}
        placeholder="555 123 4567"
      />
      {showPicker && isNative() && (
        <button
          type="button"
          onClick={pick}
          className="shrink-0 px-3 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 text-gray-600 hover:bg-gray-100"
          aria-label="Rehber"
          title="Rehber"
        >
          <ContactIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
