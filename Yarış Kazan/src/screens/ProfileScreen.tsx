// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/11._profil/code.html
import { Task, UserData } from '../App';
import BottomNav, { NavTab } from './BottomNav';
import ScreenHeader from './ScreenHeader';

interface ProfileScreenProps {
  user: UserData;
  tasks: Task[];
  onLogout?: () => void;
  onHostPanel?: () => void; // yalnızca sunucu olarak bağlanmış hesaplarda
  onNavigate?: (tab: NavTab) => void;
}

const STATUS: Record<Task['approvalStatus'], { label: string; icon: string; className: string }> = {
  approved: { label: 'ONAYLANDI', icon: 'check', className: 'bg-tertiary-container/20 text-tertiary' },
  pending: { label: 'BEKLEMEDE', icon: 'sync', className: 'bg-secondary-container/20 text-secondary' },
  rejected: { label: 'REDDEDİLDİ', icon: 'close', className: 'bg-error-container/40 text-error' },
};

const ProfileScreen = ({ user, tasks, onLogout, onNavigate, onHostPanel }: ProfileScreenProps) => {
  const myTasks = tasks.filter(t => t.isCompleted || t.approvalStatus !== 'pending');

  return (
  <div className="bg-surface text-on-surface flex flex-col min-h-screen">
<ScreenHeader eyebrow="Hesabım" title="Profil" userName={user.name} />
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-3xl lg:max-w-5xl mx-auto pt-20 pb-24 bg-surface"><div className="grid grid-cols-1 md:grid-cols-2 w-full px-margin-mobile pb-space-xl gap-space-md items-start">
{/* Profil Kartı */}
<div className="md:row-span-2 relative w-full rounded-xl bg-surface-container-high p-5 shadow-xl overflow-hidden flex flex-col items-center text-center gap-2">
<div className="absolute -top-16 left-1/2 -translate-x-1/2 w-56 h-56 bg-primary-container/15 rounded-full blur-3xl pointer-events-none"></div>
<div className="relative p-1 rounded-full bg-gradient-to-tr from-primary-container to-secondary">
<div className="w-20 h-20 rounded-full bg-surface-container-highest flex items-center justify-center text-headline-xl font-headline-xl">{user.name.charAt(0).toUpperCase()}</div>
</div>
<h2 className="relative text-headline-md font-headline-md">{user.name}</h2>
<p className="relative text-body-sm font-body-sm text-on-surface-variant">{user.email}</p>
{user.city && (
<p className="relative text-body-sm font-body-sm text-on-surface-variant flex items-center gap-1"><span className="material-symbols-outlined text-sm">location_on</span>{user.city}</p>
)}
<div className={`relative flex items-center gap-1.5 px-3 py-1 rounded-full ${user.isPhoneVerified ? 'bg-tertiary-container/20 text-tertiary' : 'bg-secondary-container/20 text-secondary'}`}>
<span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{user.isPhoneVerified ? 'check_circle' : 'error'}</span>
<span className="text-label-sm font-label-sm font-bold">{user.isPhoneVerified ? 'Telefon Doğrulandı' : 'Telefon Doğrulanmadı'}</span>
</div>
</div>
{/* İstatistikler */}
<div className="grid grid-cols-2 gap-space-sm">
<div className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-1">
<span className="material-symbols-outlined text-primary">videogame_asset</span>
<span className="text-label-timer font-label-timer text-2xl">{user.joinedContests.length}</span>
<span className="text-body-sm font-body-sm text-on-surface-variant">Katıldığı Yarışma</span>
</div>
<div className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-1">
<span className="material-symbols-outlined text-secondary">group_add</span>
<span className="text-label-timer font-label-timer text-2xl">{user.referralCount}</span>
<span className="text-body-sm font-body-sm text-on-surface-variant">Davet Edilen Arkadaş</span>
</div>
</div>
<div className="flex items-center justify-between rounded-xl bg-surface-container-low p-4">
<span className="text-body-md font-body-md text-on-surface-variant">Davet Kodun</span>
<span className="text-label-currency font-label-currency text-secondary tracking-wider">{user.referralCode}</span>
</div>
{/* Sosyal Görev Geçmişi */}
<div className="md:col-span-2 w-full rounded-xl bg-surface-container-high p-4 flex flex-col gap-3">
<div className="flex items-center justify-between">
<span className="text-headline-sm font-headline-sm flex items-center gap-2"><span className="material-symbols-outlined text-tertiary">task_alt</span>Sosyal Görev Geçmişi</span>
<span className="text-label-sm font-label-sm text-on-surface-variant">{myTasks.length} Görev</span>
</div>
{myTasks.length === 0 ? (
<p className="text-body-sm font-body-sm text-on-surface-variant">Henüz tamamladığın bir görev yok.</p>
) : (
myTasks.map(task => {
  const s = STATUS[task.approvalStatus];
  return (
<div key={task.id} className="flex items-center justify-between gap-2 rounded-lg bg-surface-container p-3">
<div className="flex flex-col min-w-0">
<span className="text-body-md font-body-md font-semibold truncate">{task.title}</span>
{task.organization && <span className="text-body-sm font-body-sm text-on-surface-variant truncate">{task.organization}</span>}
</div>
<span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-label-sm font-label-sm font-bold shrink-0 ${s.className}`}>
<span className="material-symbols-outlined text-xs">{s.icon}</span>{s.label}
</span>
</div>
  );
})
)}
</div>
{/* Sunucu moduna geçiş */}
{onHostPanel && (
<button className="md:col-span-2 w-full py-3.5 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 shadow-[0_4px_24px_rgba(255,107,0,0.45)] active:scale-[0.98] transition-all" type="button" onClick={onHostPanel}>
<span className="material-symbols-outlined">mic</span>
<span>Sunucu Paneline Geç</span>
</button>
)}
{/* Çıkış */}
<button className="md:col-span-2 w-full py-3.5 rounded-xl bg-surface-container-high text-error font-label-md text-label-md font-bold flex items-center justify-center gap-2 hover:bg-surface-container-highest transition-colors" type="button" onClick={onLogout}>
<span className="material-symbols-outlined text-[20px]">logout</span>
<span>Hesaptan Çıkış Yap</span>
</button>
</div>
</main>
<BottomNav active="profile" onNavigate={onNavigate} />
  </div>
  );
};

export default ProfileScreen;
