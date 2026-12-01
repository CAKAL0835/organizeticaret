import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CalendarClock, Trash2, CheckCircle2, Clock, History, Mail, PauseCircle, ShieldCheck, UserCheck } from 'lucide-react';
import { useLanguage, localeFor, fmt } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import {
  Contact,
  DeliveryRow,
  EngineEvent,
  listContacts,
  listDeliveries,
  listEngineEvents,
  listDiaryEntries,
  listMessages,
  listVideos,
  setPause
} from '../lib/data';
import { DEFAULT_SETTINGS, nextMilestone } from '../../supabase/functions/_shared/logic';

const PAUSE_OPTIONS = [7, 14, 30, 60];

export default function SecurityPanel() {
  const { t, language } = useLanguage();
  const locale = localeFor(language);
  const { profile, user, refreshProfile } = useAuth();
  const [delEmail, setDelEmail] = useState('');
  const [delBusy, setDelBusy] = useState(false);
  const [delError, setDelError] = useState('');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [events, setEvents] = useState<EngineEvent[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryRow[]>([]);
  const [counts, setCounts] = useState({ letters: 0, videos: 0, diary: 0, issues: 0 });
  const [pauseDays, setPauseDays] = useState(14);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [testMsg, setTestMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [testBusy, setTestBusy] = useState(false);

  const load = async () => {
    try {
      const [c, ev, dl, msgs, vids, diary] = await Promise.all([
        listContacts(),
        listEngineEvents(15),
        listDeliveries(),
        listMessages(),
        listVideos(),
        listDiaryEntries()
      ]);
      setContacts(c);
      setEvents(ev);
      setDeliveries(dl);
      const emailOf = new Map(c.map((x) => [x.id, x.email.trim()]));
      const hasEmail = (id: string | null) => Boolean(id && emailOf.get(id));
      const issues = [...msgs, ...vids].filter((i) => !hasEmail(i.contactId)).length;
      setCounts({ letters: msgs.length, videos: vids.length, diary: diary.length, issues });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
    refreshProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const trusted = contacts.filter((c) => c.isTrusted && c.email.trim());
  const fmtDate = (iso: string | Date) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
  const paused = profile?.paused_until && new Date(profile.paused_until).getTime() > Date.now() ? new Date(profile.paused_until) : null;

  const milestone = useMemo(() => {
    if (!profile || profile.engine_status !== 'active') return null;
    return nextMilestone(
      {
        engineStatus: profile.engine_status,
        warningsSent: profile.warnings_sent,
        lastSeenAt: new Date(profile.last_seen_at),
        lastWarningAt: profile.last_warning_at ? new Date(profile.last_warning_at) : null,
        pendingSince: profile.pending_since ? new Date(profile.pending_since) : null,
        pausedUntil: profile.paused_until ? new Date(profile.paused_until) : null
      },
      DEFAULT_SETTINGS
    );
  }, [profile]);

  let status = { icon: ShieldCheck, tone: 'bg-emerald-50 border-emerald-200 text-emerald-800', title: t.secStatusActive, body: fmt(t.secStatusActiveBody, [profile ? fmtDate(profile.last_seen_at) : '-']) };
  if (profile?.engine_status === 'deceased') {
    status = { icon: AlertTriangle, tone: 'bg-red-50 border-red-200 text-red-800', title: t.secStatusDeceased, body: t.secStatusDeceasedBody };
  } else if (profile?.engine_status === 'pending') {
    status = { icon: Clock, tone: 'bg-amber-50 border-amber-200 text-amber-800', title: t.secStatusPending, body: t.secStatusPendingBody };
  } else if (paused) {
    status = { icon: PauseCircle, tone: 'bg-sky-50 border-sky-200 text-sky-800', title: t.secStatusPaused, body: fmt(t.secStatusPausedBody, [fmtDate(paused)]) };
  } else if ((profile?.warnings_sent ?? 0) > 0) {
    status = {
      icon: AlertTriangle,
      tone: 'bg-amber-50 border-amber-200 text-amber-800',
      title: t.secStatusWarning,
      body: fmt(t.secStatusWarningBody, [profile?.warnings_sent ?? 0, DEFAULT_SETTINGS.warningDays.length])
    };
  }
  const StatusIcon = status.icon;

  const togglePause = async (days: number) => {
    setBusy(true);
    setError('');
    try {
      await setPause(days);
      await refreshProfile();
      setEvents(await listEngineEvents(15));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    setTestBusy(true);
    setTestMsg(null);
    const { data, error: err } = await supabase.functions.invoke('send-test-email');
    setTestBusy(false);
    if (!err && data?.ok) {
      setTestMsg({ ok: true, text: fmt(t.secTestSent, [data.to]) });
      return;
    }
    let code = '';
    try {
      const body = await (err as { context?: Response } | null)?.context?.json();
      code = body?.error ?? '';
    } catch {
      code = '';
    }
    setTestMsg({
      ok: false,
      text: code === 'email_not_configured' ? t.secTestNotConfigured : code === 'rate_limited' ? t.secTestRateLimited : t.secTestFailed
    });
  };

  const deleteAccount = async () => {
    setDelBusy(true);
    setDelError('');
    const { data, error: err } = await supabase.functions.invoke('delete-account', { body: { confirmEmail: delEmail } });
    if (!err && data?.ok) {
      await supabase.auth.signOut();
      window.location.reload();
      return;
    }
    let code = '';
    try {
      code = (await (err as { context?: Response } | null)?.context?.json())?.error ?? '';
    } catch {
      code = '';
    }
    setDelBusy(false);
    setDelError(code === 'confirm_mismatch' ? t.delMismatch : code === 'admin_account' ? t.delAdmin : t.delFailed);
  };

  const eventLabel = (e: EngineEvent) => {
    switch (e.kind) {
      case 'warning':
        return fmt(t.evWarning, [String(e.detail.number ?? '')]);
      case 'pending':
        return t.evPending;
      case 'decision':
        return t.evDecision;
      case 'deceased':
        return t.evDeceased;
      case 'vouched':
        return t.evVouched;
      case 'trusted_confirmed':
        return t.evTrustedConfirmed;
      case 'reset':
        return t.evReset;
      case 'revived':
        return t.evRevived;
      case 'pause_on':
        return t.evPauseOn;
      case 'pause_off':
        return t.evPauseOff;
      default:
        return e.kind;
    }
  };

  const statusLabel = (d: DeliveryRow) => {
    if (d.openedAt) return t.dlvOpened;
    return { pending: t.dlvScheduled, sent: t.dlvSent, failed: t.dlvFailed, skipped: t.dlvSkipped, cancelled: t.dlvCancelled }[d.status];
  };

  const card = 'bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6';

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6 space-y-5 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{t.secTitle}</h2>
        <p className="text-gray-600 mt-1">{t.secIntro}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Durum */}
      <div className={`rounded-2xl border p-5 md:p-6 flex gap-4 ${status.tone}`}>
        <StatusIcon className="w-7 h-7 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-lg">{status.title}</p>
          <p className="text-sm mt-1 opacity-90">{status.body}</p>
          {milestone && !paused && (
            <p className="text-sm mt-3 flex items-center gap-2 opacity-90">
              <CalendarClock className="w-4 h-4" />
              {milestone.kind === 'warning'
                ? fmt(t.secNextWarning, [String(milestone.number), fmtDate(milestone.at)])
                : fmt(t.secNextDecision, [fmtDate(milestone.at)])}
            </p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Güvenilir kişiler */}
        <div className={card}>
          <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
            <UserCheck className="w-5 h-5 text-primary-600" />
            {t.secTrustedTitle}
          </h3>
          {trusted.length === 0 ? (
            <p className="text-sm text-amber-800 bg-amber-50 rounded-lg p-3">{t.secTrustedNone}</p>
          ) : (
            <>
              <p className="text-sm text-gray-600 mb-2">{fmt(t.secTrustedCount, [trusted.length])}</p>
              <ul className="space-y-1">
                {trusted.map((c) => (
                  <li key={c.id} className="text-sm text-gray-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    {c.name}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* İçerikler */}
        <div className={card}>
          <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
            <Mail className="w-5 h-5 text-primary-600" />
            {t.secContentTitle}
          </h3>
          <p className="text-sm text-gray-700">{fmt(t.secContentCounts, [counts.letters, counts.videos, counts.diary])}</p>
          {counts.issues > 0 && (
            <p className="text-sm text-amber-800 bg-amber-50 rounded-lg p-3 mt-3">{fmt(t.secContentIssues, [counts.issues])}</p>
          )}
        </div>
      </div>

      {/* Tatil modu */}
      {profile?.engine_status !== 'deceased' && (
        <div className={card}>
          <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-1">
            <PauseCircle className="w-5 h-5 text-primary-600" />
            {t.secPauseTitle}
          </h3>
          <p className="text-sm text-gray-600 mb-4">{t.secPauseBody}</p>
          {paused ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-sky-800 bg-sky-50 rounded-full px-3 py-1.5">{fmt(t.secStatusPausedBody, [fmtDate(paused)])}</span>
              <button disabled={busy} onClick={() => togglePause(0)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                {t.secPauseOff}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <select value={pauseDays} onChange={(e) => setPauseDays(Number(e.target.value))} className="px-3 py-2 border border-gray-300 rounded-lg">
                {PAUSE_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {fmt(t.secPauseDays, [d])}
                  </option>
                ))}
              </select>
              <button disabled={busy} onClick={() => togglePause(pauseDays)} className="px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50">
                {t.secPauseOn}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Test e-postası */}
      <div className={card}>
        <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-1">
          <Mail className="w-5 h-5 text-primary-600" />
          {t.secTestTitle}
        </h3>
        <p className="text-sm text-gray-600 mb-4">{t.secTestBody}</p>
        <button
          disabled={testBusy}
          onClick={sendTest}
          className="px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50"
        >
          {testBusy ? t.cSending : t.secTestButton}
        </button>
        {testMsg && (
          <p className={`mt-3 text-sm rounded-lg p-3 ${testMsg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{testMsg.text}</p>
        )}
      </div>

      {/* Nasıl çalışır */}
      <div className={card}>
        <h3 className="font-semibold text-gray-900 mb-3">{t.secHowTitle}</h3>
        <ol className="space-y-2 text-sm text-gray-700 list-decimal pl-5">
          <li>{t.secHow1}</li>
          <li>{t.secHow2}</li>
          <li>{t.secHow3}</li>
          <li>{t.secHow4}</li>
        </ol>
      </div>

      {/* Teslimatlar */}
      {deliveries.length > 0 && (
        <div className={card}>
          <h3 className="font-semibold text-gray-900 mb-3">{t.secDeliveriesTitle}</h3>
          <ul className="divide-y divide-gray-100">
            {deliveries.map((d) => (
              <li key={d.id} className="py-2 flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-800">
                  {d.recipientName} <span className="text-gray-400">· {d.channel}</span>
                </span>
                <span className="text-gray-500 whitespace-nowrap">
                  {statusLabel(d)} · {fmtDate(d.sentAt ?? d.scheduledFor)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Son hareketler */}
      <div className={card}>
        <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
          <History className="w-5 h-5 text-primary-600" />
          {t.secHistoryTitle}
        </h3>
        {events.length === 0 ? (
          <p className="text-sm text-gray-500">{t.secHistoryNone}</p>
        ) : (
          <ul className="space-y-2">
            {events.map((e) => (
              <li key={e.id} className="text-sm flex justify-between gap-3">
                <span className="text-gray-800">{eventLabel(e)}</span>
                <span className="text-gray-400 whitespace-nowrap">{fmtDate(e.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Hesabı sil */}
      <div className="bg-white rounded-2xl shadow-sm border border-red-200 p-5 md:p-6">
        <h3 className="font-semibold text-red-700 flex items-center gap-2 mb-1">
          <Trash2 className="w-5 h-5" />
          {t.delTitle}
        </h3>
        <p className="text-sm text-gray-600 mb-4">{t.delBody}</p>
        <label className="block text-sm font-medium text-gray-700 mb-1">{t.delConfirmLabel}</label>
        <input
          type="email"
          value={delEmail}
          onChange={(e) => setDelEmail(e.target.value)}
          placeholder={user?.email ?? ''}
          className="w-full max-w-sm px-3 py-2 border border-gray-300 rounded-lg mb-3"
        />
        {delError && <p className="text-sm text-red-700 bg-red-50 rounded-lg p-3 mb-3">{delError}</p>}
        <button
          disabled={delBusy || delEmail.trim().toLowerCase() !== (user?.email ?? '').toLowerCase()}
          onClick={deleteAccount}
          className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-40"
        >
          {delBusy ? t.cSending : t.delButton}
        </button>
      </div>
    </div>
  );
}
