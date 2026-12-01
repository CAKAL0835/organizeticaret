// Stitch ekranlarındaki ortak alt menü (Ana Sayfa, Görevler, Canlı, Profil)
import { CONTENT_WIDTH } from './ScreenHeader';
export type NavTab = 'home' | 'tasks' | 'live' | 'profile';

interface BottomNavProps {
  active: NavTab;
  onNavigate?: (tab: NavTab) => void;
}

const ITEMS: { tab: Exclude<NavTab, 'live'>; icon: string; label: string }[] = [
  { tab: 'home', icon: 'home', label: 'Ana Sayfa' },
  { tab: 'tasks', icon: 'military_tech', label: 'Görevler' },
  { tab: 'profile', icon: 'person', label: 'Profil' },
];

const BottomNav = ({ active, onNavigate }: BottomNavProps) => {
  const item = ({ tab, icon, label }: (typeof ITEMS)[number]) => (
    <button
      key={tab}
      type="button"
      aria-current={active === tab ? 'page' : undefined}
      onClick={() => onNavigate?.(tab)}
      className={`flex flex-col items-center justify-center gap-1 w-16 h-12 transition-all ${
        active === tab ? 'text-primary-container font-bold' : 'text-on-surface-variant hover:text-on-surface'
      }`}
    >
      <span className="material-symbols-outlined text-2xl">{icon}</span>
      <span className="text-label-sm font-label-sm">{label}</span>
    </button>
  );

  return (
    <nav className="fixed bottom-0 w-full z-50 pb-safe bg-surface-container-lowest/85 backdrop-blur-xl shadow-[0_-1px_12px_rgba(0,0,0,0.4)]">
      <div className={`flex justify-around items-center h-16 px-space-sm mx-auto ${CONTENT_WIDTH}`}>
        {item(ITEMS[0])}
        {item(ITEMS[1])}
        <button type="button" onClick={() => onNavigate?.('live')} className="relative flex flex-col items-center justify-center -top-3 w-16 h-14 group">
          <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary flex items-center justify-center shadow-[0_0_16px_rgba(255,107,0,0.5)] transition-transform group-active:scale-95">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>live_tv</span>
          </div>
          <span className="text-label-sm font-label-sm text-primary-container font-bold mt-1">Canlı</span>
        </button>
        {item(ITEMS[2])}
      </div>
    </nav>
  );
};

export default BottomNav;
