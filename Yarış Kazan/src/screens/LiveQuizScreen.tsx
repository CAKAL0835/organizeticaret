// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/7._canl_yar_ma/code.html
// Soruyu yönetim uygulaması yayınlar; burada yalnızca gösterilir ve cevap kaydedilir.
// Patronun kuralı: yarışmacı cevabının doğru/yanlış olduğunu ASLA görmez.
import { useEffect, useState } from 'react';
import { UserData } from '../App';
import type { LiveQuestion } from '../lib/data';
import { LOGO_URL } from './brand';

interface LiveQuizScreenProps {
  user: UserData;
  hostNames: string;
  question: LiveQuestion | null;
  questionNumber: number;
  myAnswer: number | null;
  onSubmit: (answer: number) => Promise<string | null>; // hata mesajı döner, başarılıysa null
  onExit: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];
const CIRCUMFERENCE = 125.6;

const secondsLeft = (q: LiveQuestion | null) =>
  q?.published_at ? Math.max(0, Math.ceil(q.time_limit - (Date.now() - new Date(q.published_at).getTime()) / 1000)) : 0;

const LiveQuizScreen = ({ user, hostNames, question, questionNumber, myAnswer, onSubmit, onExit }: LiveQuizScreenProps) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(() => secondsLeft(question));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Yeni soru gelince seçimi sıfırla
  useEffect(() => {
    setSelected(null);
    setError(null);
    setTimeLeft(secondsLeft(question));
  }, [question?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!question) return;
    const timer = setInterval(() => setTimeLeft(secondsLeft(question)), 500);
    return () => clearInterval(timer);
  }, [question]);

  const locked = myAnswer !== null;
  const roundClosed = !question || timeLeft <= 0;
  const chosen = locked ? myAnswer : selected;

  const lockAnswer = async () => {
    if (selected === null || roundClosed) return;
    setBusy(true);
    const message = await onSubmit(selected);
    setBusy(false);
    setError(message);
  };

  const timeLimit = question?.time_limit ?? 10;
  const timerOffset = CIRCUMFERENCE * (1 - timeLeft / timeLimit);

  return (
  <div className="bg-surface text-on-surface flex flex-col min-h-screen">
<header className="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.3)]"><div className="h-16 px-space-sm flex items-center justify-between max-w-md mx-auto"><div className="flex items-center gap-space-xs"><button type="button" aria-label="Yarışmadan çık" onClick={onExit} className="w-11 h-11 flex items-center justify-center text-on-surface rounded-full hover:bg-surface-variant/40 transition-colors"><span className="material-symbols-outlined text-2xl">arrow_back_ios_new</span></button><img alt="Yarış Kazan Logo" className="h-7 w-auto object-contain" src={LOGO_URL} /><h1 className="text-headline-sm font-headline-sm text-on-surface truncate max-w-[140px]">Canlı Yarışma</h1></div><div className="flex items-center gap-space-sm"><div className="w-8 h-8 rounded-full ring-1 ring-primary-container/40 bg-surface-container-highest flex items-center justify-center text-label-md font-label-md">{user.name.charAt(0).toUpperCase()}</div></div></div></header>
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-3xl mx-auto pt-20 pb-space-xl bg-surface"><div className="flex flex-col w-full px-margin-mobile space-y-space-md">
{/* Yayın bilgisi ve sayaç */}
<div className="w-full bg-surface-container-high/90 rounded-xl p-space-sm backdrop-blur-md shadow-lg flex items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1.5 rounded-lg min-w-0">
<span className="flex items-center gap-1 bg-error-container text-on-error-container px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider shrink-0">
<span className="w-1.5 h-1.5 rounded-full bg-error animate-ping"></span>CANLI
</span>
<span className="text-label-sm font-label-sm text-on-surface truncate">{hostNames || 'Canlı Yayın'}</span>
</div>
<div className="flex items-center gap-space-sm shrink-0">
{questionNumber > 0 && <span className="text-label-sm font-label-sm uppercase tracking-wider text-secondary">Soru {questionNumber}</span>}
<div className="relative flex items-center justify-center w-14 h-14">
<svg className="w-full h-full -rotate-90" viewBox="0 0 48 48">
<circle className="stroke-surface-container-lowest" cx="24" cy="24" fill="transparent" r="20" strokeWidth="4" />
<circle className={`stroke-primary-container transition-all duration-500 ${question && timeLeft <= 3 ? 'animate-pulse' : ''}`} cx="24" cy="24" fill="transparent" r="20" strokeDasharray={CIRCUMFERENCE} strokeDashoffset={question ? timerOffset : CIRCUMFERENCE} strokeLinecap="round" strokeWidth="4" />
</svg>
<div className="absolute flex flex-col items-center justify-center">
<span className="text-label-currency font-label-timer text-on-surface text-lg leading-none">{question ? String(timeLeft).padStart(2, '0') : '--'}</span>
<span className="text-[8px] uppercase tracking-tighter text-on-surface-variant font-semibold">sn</span>
</div>
</div>
</div>
</div>
{!question ? (
/* Soru bekleniyor */
<div className="w-full bg-surface-container/90 rounded-xl p-space-lg shadow-md flex flex-col items-center gap-space-sm text-center">
<span className="material-symbols-outlined text-secondary text-5xl animate-pulse">hourglass_top</span>
<p className="text-headline-sm font-headline-sm">Sıradaki soru bekleniyor</p>
<p className="text-body-sm font-body-sm text-on-surface-variant">Sunucu soruyu yayınladığında burada görünecek. Sonuçlar son 10 kişi kalana kadar gizli kalır.</p>
</div>
) : (
<>
{/* Soru */}
<div className="w-full bg-surface-container/90 rounded-xl p-space-md shadow-md flex flex-col gap-space-xs backdrop-blur-md">
<div className="flex items-center justify-end text-[11px] text-on-surface-variant gap-1">
<span className="material-symbols-outlined text-sm">lock_clock</span>
<span>{roundClosed ? 'Süre doldu' : timeLeft <= 3 ? 'Süre daralıyor' : `${timeLeft} saniye`}</span>
</div>
<p className="text-headline-md font-headline-md text-on-surface leading-snug">{question.text}</p>
</div>
{/* Şıklar — seçim gösterilir, doğru/yanlış ASLA gösterilmez */}
<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-space-xs">
{question.options.map((option, i) => {
  const isChosen = chosen === i;
  const dimmed = (locked || roundClosed) && !isChosen;
  return (
<button key={i} type="button" onClick={() => setSelected(i)} disabled={locked || roundClosed || busy} className={`w-full p-space-md rounded-xl text-on-surface flex items-center justify-between transition-transform active:scale-[0.99] text-left ${isChosen ? 'bg-surface-bright shadow-md ring-2 ring-primary-container' : 'bg-surface-container/70'} ${dimmed ? 'opacity-60' : ''}`}>
<div className="flex items-center gap-space-sm min-w-0">
<div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isChosen ? 'bg-secondary text-on-secondary shadow-sm' : 'bg-surface-container-highest'}`}>
<span className="font-label-currency font-bold text-sm">{LETTERS[i]}</span>
</div>
<span className={`text-body-md font-body-md truncate ${isChosen ? 'font-bold' : 'font-semibold'}`}>{option}</span>
</div>
{isChosen && locked && (
<div className="flex items-center gap-1.5 bg-surface-container-highest px-space-xs py-1 rounded text-on-surface text-label-sm font-label-sm shrink-0">
<span className="material-symbols-outlined text-sm text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span>
<span>Seçildi</span>
</div>
)}
</button>
  );
})}
</div>
{error && <p className="text-body-sm font-body-sm text-error text-center">{error}</p>}
{!locked && !roundClosed && (
<button type="button" onClick={lockAnswer} disabled={selected === null || busy} className="w-full py-3.5 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold shadow-[0_4px_24px_rgba(255,107,0,0.45)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:shadow-none">
<span className="material-symbols-outlined text-[20px]">lock</span>
<span>{busy ? 'Gönderiliyor...' : selected === null ? 'Bir şık seç' : `${LETTERS[selected]} Şıkkını Kilitle`}</span>
</button>
)}
{(locked || roundClosed) && (
<div className="w-full bg-surface-container-high/95 rounded-xl p-space-md shadow-xl flex flex-col gap-space-xs">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>{locked ? 'check_circle' : 'schedule'}</span>
<span className="text-label-md font-label-md font-bold">{locked ? 'Cevabın Kilitlendi 🔒' : 'Süre doldu'}</span>
</div>
<p className="text-body-sm font-body-sm text-on-surface-variant">
{locked ? 'Seçimin kaydedildi. Sonuçlar son 10 kişi kalana kadar gizli kalacak; bir sonraki soruyu bekle.' : 'Bu soruya cevap vermedin. Bir sonraki soruyu bekle.'}
</p>
</div>
)}
</>
)}
</div>
</main>
  </div>
  );
};

export default LiveQuizScreen;
