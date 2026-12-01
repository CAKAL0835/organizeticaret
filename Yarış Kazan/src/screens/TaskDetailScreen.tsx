// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/5._g_rev_detay/code.html
import { Task, UserData } from '../App';
import BottomNav, { NavTab } from './BottomNav';
import ScreenHeader from './ScreenHeader';

interface TaskDetailScreenProps {
  user: UserData;
  task?: Task;
  onBack?: () => void;
  onPay?: () => void;
  onNavigate?: (tab: NavTab) => void;
}

const STEPS = [
  { icon: 'volunteer_activism', label: 'Bağış Yapıldı' },
  { icon: 'hourglass_top', label: 'Onay Bekleniyor' },
  { icon: 'military_tech', label: 'Ödül Hakkı Tanımlandı' },
];

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
};

const TaskDetailScreen = ({ user, task, onBack, onPay, onNavigate }: TaskDetailScreenProps) => {
  // 0: bağış bekleniyor, 1: bağış yapıldı/onay bekliyor, 3: onaylandı
  const doneSteps = !task ? 0 : task.approvalStatus === 'approved' ? 3 : task.isCompleted ? 1 : 0;
  const rejected = task?.approvalStatus === 'rejected';

  return (
  <div className="bg-surface text-on-surface flex flex-col min-h-screen">
<ScreenHeader eyebrow="Sosyal Görev" title="Görevler" onBack={onBack} userName={user.name} onProfile={() => onNavigate?.('profile')} />
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-3xl lg:max-w-5xl mx-auto pt-20 pb-24 bg-surface"><div className="grid grid-cols-1 md:grid-cols-2 w-full px-margin-mobile pb-space-xl gap-space-md items-start">
{!task ? (
<div className="md:col-span-2 w-full rounded-xl bg-surface-container-high p-6 text-center flex flex-col items-center gap-3">
<span className="material-symbols-outlined text-secondary text-5xl">event_upcoming</span>
<h2 className="text-headline-md font-headline-md">Henüz görev yok</h2>
<p className="text-body-md font-body-md text-on-surface-variant">Bugünün sosyal sorumluluk görevi açıklandığında burada göreceksin. Görevler yayından 1–2 gün önce duyurulur.</p>
</div>
) : (
<>
{/* Görev Kartı */}
<div className="md:row-span-3 relative w-full rounded-xl bg-surface-container-high p-5 shadow-xl overflow-hidden">
<div className="absolute -top-12 -right-12 w-40 h-40 bg-tertiary-container/20 rounded-full blur-3xl pointer-events-none"></div>
<div className="relative z-10 flex flex-col gap-3">
<div className="flex items-center gap-1.5 text-tertiary">
<span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
<span className="text-label-sm font-label-sm uppercase tracking-wider font-bold">Günün Görevi</span>
</div>
<h2 className="text-headline-md font-headline-md text-on-surface">{task.title}</h2>
{task.organization && <p className="text-body-md font-body-md text-secondary font-semibold">{task.organization}</p>}
<p className="text-body-md font-body-md text-on-surface-variant leading-relaxed">{task.description}</p>
<div className="flex items-center justify-between gap-2 pt-2">
{task.amount !== undefined && (
<div className="flex items-baseline gap-1">
<span className="text-label-timer font-label-timer text-primary-container">{task.amount}</span>
<span className="text-headline-sm font-headline-sm text-primary">TL</span>
</div>
)}
<span className="text-body-sm font-body-sm text-on-surface-variant flex items-center gap-1">
<span className="material-symbols-outlined text-sm">event</span>Son gün: {formatDate(task.deadline)}
</span>
</div>
</div>
</div>
{/* Kural Bilgisi */}
<div className="flex items-start gap-2.5 bg-secondary-container/15 p-3 rounded-lg">
<span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">info</span>
<p className="font-body-sm text-body-sm text-secondary-fixed leading-snug">Herkes yarışabilir; ancak günün ödülünü yalnızca bu görevi tamamlayan ve onayı alınan yarışmacılar alabilir.</p>
</div>
{/* Doğrulama Akışı */}
<div className="w-full rounded-xl bg-surface-container-low p-4 flex flex-col gap-3">
<span className="text-label-md font-label-md text-on-surface font-semibold">Doğrulama Akışı</span>
{rejected ? (
<div className="flex items-start gap-2 text-error">
<span className="material-symbols-outlined">cancel</span>
<p className="text-body-sm font-body-sm">Bağışın onaylanmadı{task.reviewNote ? `: ${task.reviewNote}` : ""}. Lütfen görevi tekrar tamamla.</p>
</div>
) : (
<div className="grid grid-cols-3 gap-2">
{STEPS.map((step, i) => {
  const done = i < doneSteps;
  const active = i === doneSteps;
  return (
<div key={step.label} className={`flex flex-col items-center text-center p-2 rounded-lg ${done ? 'bg-tertiary-container/20' : 'bg-surface-container'}`}>
<div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${done ? 'bg-tertiary text-on-tertiary' : active ? 'bg-secondary text-on-secondary' : 'bg-surface-variant text-on-surface-variant'}`}>
<span className="material-symbols-outlined text-[18px]">{done ? 'check' : step.icon}</span>
</div>
<span className={`text-label-sm font-label-sm leading-tight ${done ? 'text-tertiary' : 'text-on-surface'}`}>{step.label}</span>
</div>
  );
})}
</div>
)}
</div>
{/* Ana Aksiyon */}
{(!task.isCompleted || rejected) && (
<button className="w-full py-4 px-6 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 shadow-[0_8px_32px_-4px_rgba(255,107,0,0.45)] hover:brightness-110 active:scale-[0.98] transition-all" type="button" onClick={onPay}>
<span className="material-symbols-outlined text-[22px]">volunteer_activism</span>
<span>{task.amount !== undefined ? `${task.amount} TL Bağışla` : 'Görevi Tamamla'}</span>
</button>
)}
</>
)}
</div>
</main>
<BottomNav active="tasks" onNavigate={onNavigate} />
  </div>
  );
};

export default TaskDetailScreen;
