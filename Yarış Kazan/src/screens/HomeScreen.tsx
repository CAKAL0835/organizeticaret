// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/4._ana_sayfa/code.html
import { useEffect, useState } from 'react';
import { AdminSettings, Task, UserData } from '../App';
import BottomNav, { NavTab } from './BottomNav';
import { LOGO_URL } from './brand';
import { CONTENT_WIDTH } from './ScreenHeader';
import type { Announcement, Contest } from '../lib/data';

interface HomeScreenProps {
  user: UserData;
  todayTask?: Task;
  adminSettings: AdminSettings;
  contest: Contest | null; // yöneticinin tanımladığı yaklaşan / canlı yarışma
  prizeEligible?: boolean | null; // bu yarışmanın görevi onaylandı mı (ödül hakkı)
  announcements?: Announcement[];
  onNavigate?: (tab: NavTab) => void;
  onJoin?: () => void;
  onOpenTask?: () => void;
}

// Yarışma gününe ve yayın saatine kalan süre; süre geçtiyse null
const timeUntil = (date: string, showTime: string) => {
  const [h, m] = showTime.split(':').map(Number);
  const target = new Date(`${date}T00:00:00`);
  target.setHours(h || 0, m || 0, 0, 0);
  const total = Math.floor((target.getTime() - Date.now()) / 1000);
  if (total <= 0) return null;
  const days = Math.floor(total / 86400);
  const rest = total % 86400;
  return { days, parts: [Math.floor(rest / 3600), Math.floor((rest % 3600) / 60), rest % 60].map(n => String(n).padStart(2, '0')) };
};

const formatDay = (date: string) => {
  const d = new Date(`${date}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Bugün';
  if (diff === 1) return 'Yarın';
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
};

const TASK_STATUS: Record<Task['approvalStatus'], { label: string; icon: string; className: string }> = {
  approved: { label: 'ONAYLANDI - Ödül Hakkın Var!', icon: 'check_circle', className: 'bg-tertiary-container/20 text-tertiary shadow-[0_0_12px_rgba(78,222,163,0.3)]' },
  pending: { label: 'Onay Bekliyor', icon: 'hourglass_top', className: 'bg-secondary-container/20 text-secondary' },
  rejected: { label: 'Reddedildi', icon: 'cancel', className: 'bg-error-container/40 text-error' },
};

const card = 'w-full rounded-xl bg-surface-container-high p-4 shadow-md flex flex-col gap-3';

const HomeScreen = ({ user, todayTask, adminSettings, contest, prizeEligible, announcements = [], onNavigate, onJoin, onOpenTask }: HomeScreenProps) => {
  const showTime = adminSettings.liveShowTime;
  const [countdown, setCountdown] = useState(() => (contest ? timeUntil(contest.contest_date, showTime) : null));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!contest || contest.status !== 'scheduled') {
      setCountdown(null);
      return;
    }
    const tick = () => setCountdown(timeUntil(contest.contest_date, showTime));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [contest, showTime]);

  const copyReferral = async () => {
    try {
      await navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Kopyalama başarısız: ' + user.referralCode);
    }
  };

  const taskStarted = todayTask && (todayTask.isCompleted || todayTask.approvalStatus !== 'pending');
  const status = todayTask && taskStarted ? TASK_STATUS[todayTask.approvalStatus] : undefined;
  const progress = !todayTask ? 0 : todayTask.approvalStatus === 'approved' ? 100 : todayTask.isCompleted ? 66 : 0;
  const isLive = contest?.status === 'live' || contest?.status === 'final';
  // Ödül yarışmaya göre değişir (para ya da ürün); girilmediyse ayarlardaki günlük ödül
  const prizeText = contest?.prize_label || `₺${adminSettings.prizeAmount.toLocaleString('tr-TR')}`;
  const sponsor = contest?.answer_url ? contest.sponsor_name || 'sponsor platform' : null;

  return (
  <div className="bg-surface text-on-surface flex flex-col min-h-screen">
<header className="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.3)]"><div className={`h-16 px-margin-mobile flex items-center justify-between mx-auto ${CONTENT_WIDTH}`}><div className="flex items-center gap-space-sm"><img alt="Yarış Kazan Logo" className="h-9 w-9 rounded-lg object-contain" src={LOGO_URL} /><div className="flex flex-col"><span className="text-label-sm font-label-sm uppercase tracking-wider text-primary">Hoş geldin</span><span className="text-headline-sm font-headline-sm text-on-surface leading-tight truncate max-w-[200px]">{user.name.split(' ')[0]}</span></div></div><button type="button" aria-label="Profil" onClick={() => onNavigate?.('profile')} className="flex items-center"><div className="p-0.5 rounded-full bg-gradient-to-tr from-primary-container to-secondary"><div className="w-9 h-9 rounded-full bg-surface-container-highest flex items-center justify-center font-headline-sm text-label-md text-on-surface">{user.name.charAt(0).toUpperCase()}</div></div></button></div></header>
<main className={`flex-1 flex flex-col relative w-full mx-auto pt-20 pb-24 bg-surface ${CONTENT_WIDTH}`}><div className="grid grid-cols-1 md:grid-cols-2 w-full px-margin-mobile pb-space-xl gap-space-lg items-start">
{/* YARIŞMA KARTI: yalnızca yöneticinin tanımladığı yarışma gösterilir */}
<div className="md:col-span-2 relative w-full rounded-xl bg-gradient-to-b from-surface-container-high to-surface-container p-5 md:p-8 shadow-xl overflow-hidden text-center">
<div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary-container/20 rounded-full blur-3xl pointer-events-none"></div>
{!contest ? (
<div className="relative z-10 flex flex-col items-center gap-2 py-4">
<span className="material-symbols-outlined text-5xl text-on-surface-variant">event_busy</span>
<h2 className="text-headline-md font-headline-md">Şu an planlanmış bir yarışma yok</h2>
<p className="text-body-md font-body-md text-on-surface-variant max-w-md">Yeni yarışma duyurulduğunda tarihi, saati ve ödülü burada görünecek. Bildirimleri takipte kal.</p>
</div>
) : (
<div className="relative z-10 flex flex-col items-center">
<div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-2 ${isLive ? 'bg-error-container text-on-error-container' : 'bg-secondary-container/20 text-secondary'}`}>
<span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{isLive ? 'sensors' : 'event'}</span>
<span className="text-label-sm font-label-sm uppercase tracking-wider font-bold">{isLive ? 'Yarışma şu an canlı' : `${formatDay(contest.contest_date)} · ${showTime}`}</span>
</div>
<h2 className="text-headline-md font-headline-md mb-1">{contest.title}</h2>
<span className="text-label-sm font-label-sm uppercase tracking-wider text-on-surface-variant">Büyük Ödül</span>
<span className="text-label-timer font-label-timer text-secondary mb-3">{prizeText}</span>
{prizeEligible != null && (
<div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-4 ${prizeEligible ? 'bg-tertiary-container/20 text-tertiary' : 'bg-surface-container-highest text-on-surface-variant'}`}>
<span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{prizeEligible ? 'verified' : 'info'}</span>
<span className="text-label-sm font-label-sm font-bold">{prizeEligible ? 'Ödül hakkın var' : 'Yarışabilirsin; ödül için günün görevini tamamla'}</span>
</div>
)}
{contest.status === 'scheduled' && (
<div className="w-full max-w-md bg-surface-container-lowest/80 rounded-lg p-3 backdrop-blur-md mb-5">
{countdown ? (
<>
<span className="text-label-sm font-label-sm uppercase tracking-wider text-outline text-[10px] block mb-2 font-bold">Yarışmaya Kalan Süre</span>
<div className="flex items-center justify-center gap-2">
{countdown.days > 0 && (
<div className="flex flex-col items-center mr-1">
<div className="w-14 h-12 bg-surface-variant/70 rounded-md flex items-center justify-center shadow-inner"><span className="text-label-timer font-label-timer font-bold text-xl">{countdown.days}</span></div>
<span className="text-[9px] font-label-sm text-outline mt-1 font-bold">GÜN</span>
</div>
)}
{countdown.parts.map((value, i) => (
<div key={i} className="flex items-center gap-2">
{i > 0 && <span className="text-secondary text-xl font-bold -mt-3">:</span>}
<div className="flex flex-col items-center">
<div className="w-14 h-12 bg-surface-variant/70 rounded-md flex items-center justify-center shadow-inner">
<span className={`text-label-timer font-label-timer font-bold text-xl ${i === 2 ? 'text-primary' : 'text-on-surface'}`}>{value}</span>
</div>
<span className="text-[9px] font-label-sm text-outline mt-1 font-bold">{['SAAT', 'DAKİKA', 'SANİYE'][i]}</span>
</div>
</div>
))}
</div>
</>
) : (
<span className="text-body-md font-body-md text-secondary">Yarışma birazdan başlıyor, yayını bekle!</span>
)}
</div>
)}
<button className="w-full max-w-md group relative overflow-hidden rounded-xl bg-gradient-to-r from-primary-container via-secondary-container to-primary-container bg-[length:200%_auto] py-3.5 px-6 font-headline-sm text-headline-sm text-on-primary-fixed font-bold shadow-[0_0_24px_rgba(255,107,0,0.45)] transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-40 disabled:shadow-none" id="join-queue-btn" type="button" onClick={onJoin} disabled={!isLive}>
<span className="material-symbols-outlined text-2xl transition-transform group-hover:rotate-12" style={{ fontVariationSettings: "'FILL' 1" }}>play_circle</span>
<span>{isLive ? (sponsor ? `${sponsor} üzerinden Katıl` : 'Yarışmaya Katıl') : 'Başlayınca açılacak'}</span>
{isLive && sponsor && <span className="material-symbols-outlined text-xl">open_in_new</span>}
</button>
{sponsor && (
<p className="text-body-sm font-body-sm text-on-surface-variant mt-3 max-w-md">Bu yarışmada cevaplar <strong className="text-on-surface">{sponsor}</strong> üzerinden verilir. Katıl butonu seni oraya yönlendirir.</p>
)}
</div>
)}
</div>
{/* DUYURULAR (yönetim uygulamasından) */}
{announcements.length > 0 && (
<div className={`${card} md:col-span-2`}>
<span className="text-label-sm font-label-sm uppercase tracking-wider text-outline font-bold flex items-center gap-1.5"><span className="material-symbols-outlined text-base text-primary">campaign</span>Duyurular</span>
{announcements.map(a => (
<div key={a.id} className="flex flex-col gap-0.5">
<span className="text-body-md font-body-md font-bold text-on-surface">{a.title}</span>
<span className="text-body-sm font-body-sm text-on-surface-variant">{a.message}</span>
</div>
))}
</div>
)}
{/* GÜNÜN SOSYAL GÖREVİ */}
<div className="relative w-full rounded-xl bg-surface-container-high/95 p-4 shadow-lg overflow-hidden">
<div className="absolute -top-10 -right-10 w-28 h-28 bg-tertiary-container/20 rounded-full blur-2xl pointer-events-none"></div>
<div className="relative z-10 flex flex-col gap-3">
<div className="flex items-center justify-between gap-2">
<span className="text-label-sm font-label-sm uppercase tracking-wider text-outline font-bold">{todayTask?.contestDate ? `Sosyal Görev · ${formatDay(todayTask.contestDate)} yarışması` : 'Sosyal Görev'}</span>
{status && (
<div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${status.className}`}>
<span className="material-symbols-outlined text-sm font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>{status.icon}</span>
<span className="text-label-sm font-label-sm font-bold tracking-tight">{status.label}</span>
</div>
)}
</div>
{todayTask ? (
<>
<div className="flex items-start gap-3">
<div className="w-10 h-10 rounded-lg bg-tertiary/15 text-tertiary flex items-center justify-center flex-shrink-0 mt-0.5">
<span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
</div>
<div className="flex flex-col min-w-0">
<h3 className="text-headline-sm font-headline-sm text-on-surface font-bold leading-snug">{todayTask.title}</h3>
<p className="text-body-sm font-body-sm text-on-surface-variant mt-1 leading-relaxed">{todayTask.description}</p>
</div>
</div>
<div className="w-full bg-surface-container-lowest rounded-full h-1.5 overflow-hidden">
<div className="bg-gradient-to-r from-tertiary-container to-tertiary h-full rounded-full transition-all" style={{ width: `${progress}%` }}></div>
</div>
<div className="flex items-center justify-between pt-1 gap-2">
<span className="text-[11px] font-label-sm text-on-surface-variant">Ödül için görev şart</span>
<button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant text-on-surface hover:text-tertiary text-label-md font-label-md transition-colors" type="button" onClick={onOpenTask}>
<span>{taskStarted ? 'Görev Durumu' : 'Görevi Yap'}</span>
<span className="material-symbols-outlined text-base">arrow_forward</span>
</button>
</div>
</>
) : (
<p className="text-body-md font-body-md text-on-surface-variant">Henüz görev açıklanmadı. Görevler yarışmadan birkaç gün önce duyurulur.</p>
)}
</div>
</div>
{/* YARININ SUNUCULARI */}
<div className={card}>
<div className="flex items-center justify-between">
<span className="text-label-sm font-label-sm uppercase tracking-wider text-outline font-bold">Yarının Sunucuları</span>
</div>
{adminSettings.tomorrowHosts.length > 0 ? (
<div className="flex flex-col gap-2">
{adminSettings.tomorrowHosts.map(host => (
<div key={host.name} className="flex items-center justify-between gap-2">
<div className="flex items-center gap-2 min-w-0">
<div className="w-9 h-9 rounded-full bg-surface-container-highest flex items-center justify-center font-label-md text-label-md shrink-0">{host.name.charAt(0).toUpperCase()}</div>
<span className="text-body-lg font-body-lg font-bold text-on-surface truncate">{host.name}</span>
</div>
{host.link && (
<a className="flex items-center gap-1 px-2.5 py-1 rounded bg-surface-variant text-on-surface text-xs font-label-sm hover:text-primary transition-colors shrink-0" href={host.link} target="_blank" rel="noopener noreferrer">
<span className="material-symbols-outlined text-sm">open_in_new</span>Profil
</a>
)}
</div>
))}
</div>
) : (
<p className="text-body-sm font-body-sm text-on-surface-variant">Yarının sunucuları henüz açıklanmadı.</p>
)}
</div>
{/* SPONSOR ALANI: yarışmanın cevap platformu (yönetimden atanır) */}
{sponsor && contest?.answer_url && (
<div className="relative w-full rounded-xl bg-gradient-to-r from-error-container/40 via-surface-container-high to-surface-container p-4 overflow-hidden shadow-md">
<div className="flex items-start gap-3">
<div className="w-10 h-10 rounded-lg bg-error-container text-on-error-container flex items-center justify-center flex-shrink-0 shadow-inner">
<span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>campaign</span>
</div>
<div className="flex flex-col flex-1 min-w-0">
<span className="px-2 py-0.5 rounded text-[9px] font-bold bg-error text-on-error uppercase self-start">Sponsor</span>
<h4 className="text-headline-sm font-headline-sm text-on-surface font-bold mt-1">{sponsor}</h4>
<p className="text-body-sm font-body-sm text-on-surface-variant mt-1 leading-relaxed">Yarışma sırasında sorulara {sponsor} üzerinden cevap vereceksin. Yayından önce hazır ol.</p>
<a href={contest.answer_url} target="_blank" rel="noopener noreferrer" className="self-start mt-2 flex items-center gap-1 px-2.5 py-1 rounded bg-surface-variant text-on-surface text-xs font-label-sm hover:text-primary transition-colors">
<span className="material-symbols-outlined text-sm">open_in_new</span>Aç
</a>
</div>
</div>
</div>
)}
{/* ARKADAŞINI DAVET ET */}
<div className={`${card} relative overflow-hidden`}>
<div className="flex items-center gap-2">
<div className="w-8 h-8 rounded-lg bg-secondary-container/20 text-secondary flex items-center justify-center">
<span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>card_giftcard</span>
</div>
<span className="text-headline-sm font-headline-sm text-on-surface font-bold">Arkadaşını Davet Et</span>
</div>
<p className="text-body-sm font-body-sm text-on-surface-variant">Davet kodunu paylaş, arkadaşların da canlı yarışmalara katılsın.</p>
<div className="flex items-center gap-2 bg-surface-container-lowest p-2 rounded-lg">
<div className="flex-1 px-3">
<span className="text-[10px] font-label-sm uppercase tracking-wider text-outline block font-bold">Davet Kodun</span>
<span className="text-label-currency font-label-currency text-secondary text-base font-bold tracking-wider" id="referral-code">{user.referralCode}</span>
</div>
<button className="px-3.5 py-2 rounded-md bg-primary-container text-on-primary font-label-md text-label-md font-bold flex items-center gap-1 transition-transform active:scale-95 shadow-sm" id="copy-code-btn" type="button" onClick={copyReferral}>
<span className="material-symbols-outlined text-sm">content_copy</span>
<span>{copied ? 'Kopyalandı!' : 'Kopyala'}</span>
</button>
</div>
</div>
</div>
</main>
<BottomNav active="home" onNavigate={onNavigate} />
  </div>
  );
};

export default HomeScreen;
