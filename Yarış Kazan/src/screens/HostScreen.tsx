// Sunucu Paneli: yöneticinin sunucu olarak bağladığı hesap, yarışmacı uygulamasından buraya geçer.
// Sunucu soruyu okurken yayınlar/kapatır; doğru cevabı, katılımı ve finalistleri görür.
// Yarışmacılar bu bilgileri hiçbir zaman görmez (veriler yalnızca sunucu fonksiyonlarından gelir).
import { useCallback, useEffect, useState } from 'react';
import { UserData } from '../App';
import { Contest, HostConsole, HostQuestion, fetchHostConsole, hostCloseQuestion, hostPublishQuestion } from '../lib/data';
import ScreenHeader, { CONTENT_WIDTH } from './ScreenHeader';

interface HostScreenProps {
  user: UserData;
  contest: Contest | null; // canlı ya da planlanmış yarışma
  onExit: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];
const POLL_MS = 2000;

const remainingOf = (q: HostQuestion | undefined, now: number) =>
  q?.published_at ? Math.max(0, Math.ceil(q.time_limit - (now - new Date(q.published_at).getTime()) / 1000)) : 0;

const card = 'w-full rounded-xl bg-surface-container-high p-4 flex flex-col gap-3';

const HostScreen = ({ user, contest, onExit }: HostScreenProps) => {
  const [data, setData] = useState<HostConsole | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());

  const isLive = contest?.status === 'live' || contest?.status === 'final';
  const contestId = contest?.id;

  const refresh = useCallback(async () => {
    if (!contestId) return;
    try {
      setData(await fetchHostConsole(contestId));
      setError(null);
    } catch (e) {
      setError((e as Error).message.includes('Yetkisiz') ? 'Bu hesap sunucu olarak tanımlı değil.' : (e as Error).message);
    }
  }, [contestId]);

  useEffect(() => {
    refresh();
    if (!isLive) return;
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [refresh, isLive]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const questions = data?.questions ?? [];
  const live = questions.find(q => q.status === 'live');
  const nextDraft = questions.find(q => q.status === 'draft');
  const remaining = remainingOf(live, now);
  const total = (data?.distribution ?? []).reduce((a, b) => a + b, 0);
  const asked = questions.filter(q => q.status !== 'draft').length;

  // Süre dolunca soruyu otomatik kapat
  useEffect(() => {
    if (live && remaining === 0 && !busy) run(() => hostCloseQuestion(live.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live?.id, remaining, busy]);

  return (
    <div className="bg-surface text-on-surface flex flex-col min-h-screen">
      <ScreenHeader eyebrow="Sunucu Paneli" title={contest?.title ?? 'Yarışma yok'} onBack={onExit} />
      <main className={`flex-1 w-full mx-auto pt-20 pb-space-xl px-margin-mobile ${CONTENT_WIDTH}`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md items-start">
          {/* Durum */}
          <div className={`${card} md:col-span-3 flex-row items-center justify-between`}>
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isLive ? 'bg-error animate-pulse' : 'bg-outline'}`} />
              <span className="font-label-md text-label-md truncate">
                {!contest ? 'Planlanmış yarışma yok' : isLive ? `Canlı · ${asked}/${questions.length} soru soruldu` : 'Yayın henüz başlamadı (yönetim başlatır)'}
              </span>
            </div>
            <span className="text-body-sm font-body-sm text-on-surface-variant shrink-0">{user.name.split(' ')[0]}</span>
          </div>

          {error && <p className="md:col-span-3 rounded-lg bg-error-container/40 text-error p-3 text-body-sm">{error}</p>}

          <div className="md:col-span-2 flex flex-col gap-space-md">
            {/* Yayındaki soru: doğru cevap yalnızca sunucuda işaretli */}
            {live ? (
              <div className={`${card} ring-2 ring-primary-container`}>
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container text-label-sm font-label-sm font-bold">YAYINDA</span>
                  <span className="text-label-timer font-label-timer text-primary text-2xl">{remaining} sn</span>
                </div>
                <p className="text-headline-sm font-headline-sm">{live.text}</p>
                <div className="flex flex-col gap-2">
                  {live.options.map((o, i) => {
                    const count = data?.distribution?.[i] ?? 0;
                    const pct = total ? Math.round((count / total) * 100) : 0;
                    const correct = live.correct_answer === i;
                    return (
                      <div key={i} className={`relative overflow-hidden rounded-lg px-3 py-2.5 ${correct ? 'bg-tertiary-container/20 ring-1 ring-tertiary' : 'bg-surface-container'}`}>
                        <div className={`absolute inset-y-0 left-0 ${correct ? 'bg-tertiary-container/30' : 'bg-primary-container/20'}`} style={{ width: `${pct}%` }} />
                        <div className="relative flex items-center justify-between gap-2">
                          <span className="min-w-0">
                            <strong className="font-label-currency mr-1">{LETTERS[i]}</strong>
                            {o}
                            {correct && <span className="material-symbols-outlined text-tertiary text-[18px] align-middle ml-1">check_circle</span>}
                          </span>
                          <span className="font-label-currency text-body-sm shrink-0">{count} · %{pct}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-body-sm font-body-sm text-on-surface-variant">{total} cevap · doğru şıkkı yarışmacılara söyleme</span>
                  <button type="button" onClick={() => run(() => hostCloseQuestion(live.id))} disabled={busy} className="px-3 py-2 rounded-lg bg-surface-variant text-label-md font-label-md flex items-center gap-1 disabled:opacity-50">
                    <span className="material-symbols-outlined text-[18px]">lock</span>Kapat
                  </button>
                </div>
              </div>
            ) : (
              isLive && (
                <div className={`${card} items-center text-center`}>
                  {nextDraft ? (
                    <>
                      <span className="text-label-sm font-label-sm uppercase tracking-wider text-outline">Sıradaki soru</span>
                      <p className="text-headline-sm font-headline-sm">{nextDraft.text}</p>
                      <button
                        type="button"
                        onClick={() => run(() => hostPublishQuestion(nextDraft.id))}
                        disabled={busy}
                        className="w-full py-3.5 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 shadow-[0_4px_24px_rgba(255,107,0,0.45)] active:scale-[0.98] disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined">send</span>Soruyu Yayınla
                      </button>
                    </>
                  ) : (
                    <p className="text-body-md font-body-md text-on-surface-variant">Sorulacak soru kalmadı. Finalistleri yönetim belirleyecek.</p>
                  )}
                </div>
              )
            )}

            {/* Soru akışı */}
            {contest && (
              <div className={card}>
                <span className="text-headline-sm font-headline-sm">Soru Akışı</span>
                {questions.length === 0 ? (
                  <p className="text-body-sm font-body-sm text-on-surface-variant">Bu yarışmaya henüz soru atanmadı.</p>
                ) : (
                  questions.map((q, i) => (
                    <div key={q.id} className="flex flex-col gap-1 rounded-lg bg-surface-container p-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-body-md font-body-md"><span className="text-on-surface-variant mr-1">{i + 1}.</span>{q.text}</span>
                        <span className={`text-label-sm font-label-sm shrink-0 ${q.status === 'live' ? 'text-error' : q.status === 'closed' ? 'text-on-surface-variant' : 'text-secondary'}`}>
                          {q.status === 'live' ? 'Yayında' : q.status === 'closed' ? 'Soruldu' : 'Sırada'}
                        </span>
                      </div>
                      {q.correct_answer != null && (
                        <span className="text-body-sm font-body-sm text-tertiary">Doğru: {LETTERS[q.correct_answer]}) {q.options[q.correct_answer]}</span>
                      )}
                      {isLive && q.status === 'draft' && !live && (
                        <button type="button" onClick={() => run(() => hostPublishQuestion(q.id))} disabled={busy} className="self-end px-3 py-1.5 rounded-lg bg-surface-variant text-label-md font-label-md flex items-center gap-1 disabled:opacity-50">
                          <span className="material-symbols-outlined text-[18px]">send</span>Bunu Yayınla
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Sağ sütun: katılım ve finalistler */}
          <div className="flex flex-col gap-space-md">
            <div className={card}>
              <span className="text-headline-sm font-headline-sm">Katılım</span>
              <div className="grid grid-cols-2 gap-2">
                {([
                  ['Katılımcı', data?.stats.total_players, 'text-on-surface'],
                  ['Hepsi doğru', data?.stats.still_perfect, 'text-tertiary'],
                  ['Finalist', data?.stats.finalist_count, 'text-secondary'],
                  ['Elenen', data?.stats.eliminated_count, 'text-error'],
                ] as const).map(([label, value, tone]) => (
                  <div key={label} className="rounded-lg bg-surface-container p-3">
                    <p className={`text-label-timer font-label-timer text-2xl ${tone}`}>{value ?? '–'}</p>
                    <p className="text-body-sm font-body-sm text-on-surface-variant">{label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className={card}>
              <span className="text-headline-sm font-headline-sm">Finalistler</span>
              {!data?.finalists.length ? (
                <p className="text-body-sm font-body-sm text-on-surface-variant">Finalistler belirlenince burada görünür.</p>
              ) : (
                data.finalists.map((f, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 rounded-lg bg-surface-container p-3">
                    <span className="min-w-0 truncate font-semibold">{f.name || 'İsimsiz'}{f.city ? ` (${f.city})` : ''}</span>
                    {f.status === 'winner' && <span className="text-label-sm font-label-sm text-secondary font-bold">KAZANAN</span>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HostScreen;
