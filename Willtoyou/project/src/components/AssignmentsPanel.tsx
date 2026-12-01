import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Mail, Trash2, Video } from 'lucide-react';
import { useLanguage, localeFor, fmt } from '../i18n/LanguageContext';
import { assignStrings } from '../i18n/assign';
import { deliveryStrings } from '../i18n/delivery';
import {
  Contact,
  LetterMessage,
  VideoMessage,
  DeliveryMode,
  assignItems,
  listContacts,
  listDiaryRecipientIds,
  listMessages,
  listVideos,
  setDiaryRecipientIds,
  unassignItems
} from '../lib/data';
import { marketStrings } from '../i18n/market';
import RecipientFields from './RecipientFields';

const empty = { contactId: null as string | null, recipientName: '', recipientType: 'family' as 'family' | 'friend', sendMonth: null as number | null, sendDay: null as number | null, deliveryMode: 'on_death' as DeliveryMode };

/** Kime hangi mektup / video / günlük, ne zaman gidecek: seçim ekranı ve atama listesi (rapor). */
export default function AssignmentsPanel({ onOpenMarket }: { onOpenMarket?: (c: Contact) => void }) {
  const { language } = useLanguage();
  const locale = localeFor(language);
  const a = assignStrings[language] ?? assignStrings.en;
  const d = deliveryStrings[language] ?? deliveryStrings.en;
  const mk = marketStrings[language] ?? marketStrings.en;

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messages, setMessages] = useState<LetterMessage[]>([]);
  const [videos, setVideos] = useState<VideoMessage[]>([]);
  const [diaryIds, setDiaryIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [contactId, setContactId] = useState('');
  const [msgSel, setMsgSel] = useState<Set<string>>(new Set());
  const [vidSel, setVidSel] = useState<Set<string>>(new Set());
  const [diarySel, setDiarySel] = useState(false);
  const [when, setWhen] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = async () => {
    try {
      const [c, m, v, di] = await Promise.all([listContacts(), listMessages(), listVideos(), listDiaryRecipientIds()]);
      setContacts(c);
      setMessages(m);
      setVideos(v);
      setDiaryIds(di);
    } catch (e) {
      setLoadError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const contact = contacts.find((c) => c.id === contactId) ?? null;

  // Kişi seçilince hiçbir şey işaretli gelmez; yalnızca dokunulanlar atanır. Mevcut atamalar aşağıdaki raporda görünür ve oradan kaldırılır.
  useEffect(() => {
    setMsgSel(new Set());
    setVidSel(new Set());
    setDiarySel(false);
    setWhen({ ...empty, contactId: contactId || null });
    setMsg(null);
  }, [contactId]);

  const toggle = (set: Set<string>, id: string, apply: (s: Set<string>) => void) => {
    const next = new Set(set);
    next.has(id) ? next.delete(id) : next.add(id);
    apply(next);
    setMsg(null);
  };

  const nameOf = (id: string | null) => contacts.find((c) => c.id === id)?.name ?? '';
  const whenText = (mode: DeliveryMode, m: number | null, day: number | null) =>
    mode === 'on_date' && m && day
      ? fmt(d.sendingOn, [new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(new Date(2024, m - 1, day))])
      : d.onDeathBadge;

  const save = async () => {
    if (!contact) return setMsg({ ok: false, text: a.needPerson });
    if (msgSel.size === 0 && vidSel.size === 0 && !diarySel) return setMsg({ ok: false, text: a.needItem });
    if (when.deliveryMode === 'on_date' && (!when.sendMonth || !when.sendDay)) return setMsg({ ok: false, text: d.dateRequired });
    setBusy(true);
    setMsg(null);
    try {
      await assignItems(contact, { messageIds: [...msgSel], videoIds: [...vidSel], mode: when.deliveryMode, month: when.sendMonth, day: when.sendDay });
      if (diarySel && !diaryIds.includes(contact.id)) await setDiaryRecipientIds([...diaryIds, contact.id]);
      setMsgSel(new Set());
      setVidSel(new Set());
      setDiarySel(false);
      await load();
      setMsg({ ok: true, text: a.saved });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const removeOne = async (kind: 'm' | 'v', id: string) => {
    try {
      await unassignItems(kind === 'm' ? [id] : [], kind === 'v' ? [id] : []);
      await load();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  };

  const removeDiary = async (cid: string) => {
    try {
      await setDiaryRecipientIds(diaryIds.filter((x) => x !== cid));
      await load();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  };

  // Rapor: kişi başına gruplama
  const report = useMemo(() => {
    const byContact = contacts
      .map((c) => ({
        contact: c,
        letters: messages.filter((x) => x.contactId === c.id),
        videos: videos.filter((x) => x.contactId === c.id),
        diary: diaryIds.includes(c.id)
      }))
      .filter((r) => r.letters.length || r.videos.length || r.diary);
    return {
      byContact,
      lettersNo: messages.filter((x) => !x.contactId),
      videosNo: videos.filter((x) => !x.contactId)
    };
  }, [contacts, messages, videos, diaryIds]);

  if (loading) return <div className="p-6 text-gray-500">…</div>;

  const check = 'mt-1 h-4 w-4 shrink-0';
  const row = 'flex items-start gap-3 p-3 rounded-xl border border-gray-200 text-sm cursor-pointer hover:bg-gray-50';

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20 md:pb-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">{a.title}</h2>
        <p className="text-sm text-gray-600">{a.intro}</p>
      </div>
      {loadError && <p className="text-sm text-red-600">{loadError}</p>}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 space-y-5">
        <div>
          <p className="font-medium text-gray-900 mb-2">{a.step1}</p>
          {contacts.length === 0 ? (
            <p className="text-sm text-amber-700">{a.noContacts}</p>
          ) : (
            <select value={contactId} onChange={(e) => setContactId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
              <option value="">{a.pickPlaceholder}</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {contact && (
          <>
            <div className="space-y-4">
              <p className="font-medium text-gray-900">
                {a.step2} <span className="text-xs font-normal text-gray-500">({a.optional})</span>
              </p>

              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2"><Mail className="w-4 h-4" /> {a.letters}</p>
                {messages.length === 0 ? (
                  <p className="text-sm text-gray-500">{a.none}</p>
                ) : (
                  <div className="space-y-2">
                    {messages.map((m) => (
                      <label key={m.id} className={row}>
                        <input type="checkbox" className={check} checked={msgSel.has(m.id)} onChange={() => toggle(msgSel, m.id, setMsgSel)} />
                        <span className="min-w-0">
                          <span className="block font-medium text-gray-900 break-words">{m.title}</span>
                          {m.contactId && m.contactId !== contact.id && <span className="block text-xs text-amber-700">{fmt(a.currentlyFor, [nameOf(m.contactId)])}</span>}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2"><Video className="w-4 h-4" /> {a.videos}</p>
                {videos.length === 0 ? (
                  <p className="text-sm text-gray-500">{a.none}</p>
                ) : (
                  <div className="space-y-2">
                    {videos.map((v) => (
                      <label key={v.id} className={row}>
                        <input type="checkbox" className={check} checked={vidSel.has(v.id)} onChange={() => toggle(vidSel, v.id, setVidSel)} />
                        <span className="min-w-0">
                          <span className="block font-medium text-gray-900 break-words">{v.title}</span>
                          {v.contactId && v.contactId !== contact.id && <span className="block text-xs text-amber-700">{fmt(a.currentlyFor, [nameOf(v.contactId)])}</span>}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2"><BookOpen className="w-4 h-4" /> {a.diary}</p>
                <label className={row}>
                  <input type="checkbox" className={check} checked={diarySel} onChange={(e) => { setDiarySel(e.target.checked); setMsg(null); }} />
                  <span>
                    <span className="block font-medium text-gray-900">{a.diaryAll}</span>
                    <span className="block text-xs text-gray-500">{a.diaryNote}</span>
                  </span>
                </label>
              </div>
            </div>

            <div>
              <p className="font-medium text-gray-900 mb-2">{a.step3}</p>
              <RecipientFields hideRecipient value={when} contacts={contacts} onChange={(v) => { setWhen({ ...when, ...v }); setMsg(null); }} />
            </div>

            {msg && <p className={`text-sm ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</p>}
            {onOpenMarket && (
              <button type="button" onClick={() => onOpenMarket(contact)} className="w-full py-2.5 rounded-xl border border-[#0f4a49] text-[#0f4a49] font-medium hover:bg-[#0f4a49]/5 transition-colors">
                {mk.assignLink}
              </button>
            )}
            <button onClick={save} disabled={busy} className="w-full bg-[#0f4a49] text-white py-3 rounded-xl font-medium hover:bg-[#0c3c3b] disabled:opacity-60 transition-colors">
              {a.save}
            </button>
          </>
        )}
      </div>

      {/* Rapor */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">{a.reportTitle}</h3>
        {report.byContact.length === 0 && report.lettersNo.length === 0 && report.videosNo.length === 0 && <p className="text-sm text-gray-500">{a.reportEmpty}</p>}

        {report.byContact.map((r) => (
          <div key={r.contact.id} className="border border-gray-200 rounded-xl p-3 space-y-2">
            <p className="font-semibold text-gray-900 break-words">{r.contact.name}</p>
            {r.letters.map((m) => (
              <div key={m.id} className="flex items-start gap-2 text-sm">
                <Mail className="w-4 h-4 mt-0.5 shrink-0 text-green-600" />
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-gray-900">{m.title}</span>
                  <span className="block text-xs text-gray-500">{whenText(m.deliveryMode, m.sendMonth, m.sendDay)}</span>
                </span>
                <button onClick={() => removeOne('m', m.id)} aria-label={a.remove} title={a.remove} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
            {r.videos.map((v) => (
              <div key={v.id} className="flex items-start gap-2 text-sm">
                <Video className="w-4 h-4 mt-0.5 shrink-0 text-primary-600" />
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-gray-900">{v.title}</span>
                  <span className="block text-xs text-gray-500">{whenText(v.deliveryMode, v.sendMonth, v.sendDay)}</span>
                </span>
                <button onClick={() => removeOne('v', v.id)} aria-label={a.remove} title={a.remove} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
            {r.diary && (
              <div className="flex items-start gap-2 text-sm">
                <BookOpen className="w-4 h-4 mt-0.5 shrink-0 text-purple-600" />
                <span className="min-w-0 flex-1">
                  <span className="block text-gray-900">{a.diaryAll}</span>
                  <span className="block text-xs text-gray-500">{d.onDeathBadge}</span>
                </span>
                <button onClick={() => removeDiary(r.contact.id)} aria-label={a.remove} title={a.remove} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            )}
          </div>
        ))}

        {(report.lettersNo.length > 0 || report.videosNo.length > 0) && (
          <div className="border border-amber-200 bg-amber-50 rounded-xl p-3 space-y-1">
            <p className="font-semibold text-amber-900">{a.unassigned}</p>
            {report.lettersNo.map((m) => (
              <p key={m.id} className="flex items-center gap-2 text-sm text-amber-900"><Mail className="w-4 h-4 shrink-0" /> <span className="break-words">{m.title}</span></p>
            ))}
            {report.videosNo.map((v) => (
              <p key={v.id} className="flex items-center gap-2 text-sm text-amber-900"><Video className="w-4 h-4 shrink-0" /> <span className="break-words">{v.title}</span></p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
