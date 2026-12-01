import { useLanguage, localeFor } from '../i18n/LanguageContext';
import { deliveryStrings } from '../i18n/delivery';
import type { Contact, DeliveryMode, RecipientType } from '../lib/data';

export interface RecipientValue {
  contactId: string | null;
  recipientName: string;
  recipientType: RecipientType;
  sendMonth: number | null;
  sendDay: number | null;
  deliveryMode: DeliveryMode;
}

interface Props {
  value: RecipientValue;
  contacts: Contact[];
  onChange: (next: RecipientValue) => void;
  ringClass?: string;
  /** Yalnızca "ne zaman gitsin" bölümü gösterilir (atama sayfasında kişi ayrıca seçilir). */
  hideRecipient?: boolean;
}

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Alıcıyı kişilerden seçtirir (teslimat için e-posta gerekir) ve isteğe bağlı teslimat tarihi alır. */
export default function RecipientFields({ value, contacts, onChange, ringClass = 'focus:ring-green-500', hideRecipient = false }: Props) {
  const { t, language } = useLanguage();
  const locale = localeFor(language);
  const monthNames = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2024, i, 1)));
  const maxDay = value.sendMonth ? DAYS_IN_MONTH[value.sendMonth - 1] : 31;
  const d = deliveryStrings[language] ?? deliveryStrings.en;
  const input = `w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 ${ringClass} focus:border-transparent`;
  const family = contacts.filter((c) => c.kind === 'family');
  const friends = contacts.filter((c) => c.kind === 'friend');
  const legacy = !value.contactId && value.recipientName;

  const radio = (active: boolean) =>
    `flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${active ? 'border-ink-900 bg-gray-50' : 'border-gray-300 hover:bg-gray-50'}`;

  return (
    <div className="space-y-4">
      {!hideRecipient && (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{d.recipientLabel}</label>
        <select
          value={value.contactId ?? (legacy ? '__legacy' : '')}
          onChange={(e) => {
            if (e.target.value === '') {
              onChange({ ...value, contactId: null, recipientName: '' });
              return;
            }
            const c = contacts.find((x) => x.id === e.target.value);
            if (c) onChange({ ...value, contactId: c.id, recipientName: c.name, recipientType: c.kind });
          }}
          className={input}
        >
          <option value="">{d.notYet}</option>
          {legacy && <option value="__legacy">{value.recipientName}</option>}
          {family.length > 0 && (
            <optgroup label={t.msgFamilyMember}>
              {family.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          )}
          {friends.length > 0 && (
            <optgroup label={t.msgFriend}>
              {friends.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        <p className="text-xs text-gray-500 mt-1">{d.recipientHint}</p>
        {contacts.length === 0 && <p className="text-xs text-amber-700 mt-1">{t.msgNoContacts}</p>}
      </div>
      )}

      <div>
        <p className="block text-sm font-medium text-gray-700 mb-2">{d.when}</p>
        <div className="space-y-2">
          <label className={radio(value.deliveryMode === 'on_death')}>
            <input type="radio" name="delivery-mode" className="mt-1" checked={value.deliveryMode === 'on_death'} onChange={() => onChange({ ...value, deliveryMode: 'on_death', sendMonth: null, sendDay: null })} />
            <span>
              <span className="block text-sm font-medium text-gray-900">{d.onDeath}</span>
              <span className="block text-xs text-gray-500">{d.onDeathHint}</span>
            </span>
          </label>
          <label className={radio(value.deliveryMode === 'on_date')}>
            <input type="radio" name="delivery-mode" className="mt-1" checked={value.deliveryMode === 'on_date'} onChange={() => onChange({ ...value, deliveryMode: 'on_date' })} />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-gray-900">{d.onDate}</span>
              <span className="block text-xs text-gray-500">{d.onDateHint}</span>
            </span>
          </label>
        </div>
        {value.deliveryMode === 'on_date' && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{d.monthLabel}</label>
              <select
                value={value.sendMonth ?? ''}
                onChange={(e) => {
                  const m = e.target.value ? Number(e.target.value) : null;
                  onChange({ ...value, sendMonth: m, sendDay: m && value.sendDay && value.sendDay > DAYS_IN_MONTH[m - 1] ? DAYS_IN_MONTH[m - 1] : value.sendDay });
                }}
                className={input}
              >
                <option value="" />
                {monthNames.map((n, i) => (
                  <option key={i} value={i + 1}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{d.dayLabel}</label>
              <select value={value.sendDay ?? ''} onChange={(e) => onChange({ ...value, sendDay: e.target.value ? Number(e.target.value) : null })} className={input}>
                <option value="" />
                {Array.from({ length: maxDay }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
