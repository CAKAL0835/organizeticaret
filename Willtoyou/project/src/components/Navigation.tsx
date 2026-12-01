import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Video,
  Mail,
  Settings,
  CreditCard,
  Shield,
  ShieldCheck,
  User,
  BookOpen,
  MessageCircle,
  FileText,
  ClipboardList,
  ShoppingBag,
  MoreHorizontal,
  X,
  type LucideIcon
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { assignStrings } from '../i18n/assign';
import { marketStrings } from '../i18n/market';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

interface Item {
  id: string;
  label: string;
  icon: LucideIcon;
}

export default function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const { t, language } = useLanguage();
  const [moreOpen, setMoreOpen] = useState(false);

  const main: Item[] = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'family', label: t.family, icon: Users },
    { id: 'friends', label: t.friends, icon: UserPlus },
    { id: 'messages', label: t.messages, icon: Mail },
    { id: 'videos', label: t.videos, icon: Video },
    { id: 'diary', label: t.diary, icon: BookOpen },
    { id: 'assign', label: (assignStrings[language] ?? assignStrings.en).nav, icon: ClipboardList },
    { id: 'market', label: (marketStrings[language] ?? marketStrings.en).nav, icon: ShoppingBag }
  ];
  const account: Item[] = [
    { id: 'profile', label: t.profile, icon: User },
    { id: 'subscription', label: t.subscription, icon: CreditCard },
    { id: 'security', label: t.security, icon: ShieldCheck },
    { id: 'settings', label: t.settings, icon: Settings }
  ];
  const info: Item[] = [
    { id: 'terms', label: t.nav01, icon: FileText },
    { id: 'privacy', label: t.nav02, icon: Shield },
    { id: 'contact', label: t.nav03, icon: MessageCircle }
  ];

  const mobilePrimary = ['dashboard', 'family', 'messages', 'videos'];
  const all = [...main, ...account, ...info];
  const primaryItems = mobilePrimary.map((id) => all.find((i) => i.id === id)!);
  const moreItems = all.filter((i) => !mobilePrimary.includes(i.id));
  const moreActive = moreItems.some((i) => i.id === activeTab);

  const select = (id: string) => {
    onTabChange(id);
    setMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const Section = ({ title, items }: { title?: string; items: Item[] }) => (
    <div>
      {title && <p className="px-4 pb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">{title}</p>}
      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => select(item.id)}
              className={`group relative w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-left text-sm font-medium ${
                isActive ? 'bg-white text-ink-800 shadow-sm ring-1 ring-gray-200' : 'text-gray-600 hover:bg-white/70 hover:text-gray-900'
              }`}
            >
              {isActive && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-primary-500 animate-scale-in" />}
              <span
                className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                  isActive ? 'bg-primary-500 text-white shadow-md shadow-primary-500/30' : 'bg-gray-100 text-gray-500 group-hover:bg-primary-50 group-hover:text-primary-600'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Masaüstü */}
      <nav className="hidden md:block w-64 shrink-0 border-r border-gray-200 bg-gray-100/60 min-h-screen">
        <div className="sticky top-[73px] p-5 space-y-6 max-h-[calc(100vh-73px)] overflow-y-auto">
          <Section items={main} />
          <Section title={t.nav04} items={account} />
          <Section title={t.nav05} items={info} />
        </div>
      </nav>

      {/* Mobil alt çubuk */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0f4a49] pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 gap-1 p-1.5">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => select(item.id)}
                className={`relative flex flex-col items-center gap-1 py-2 rounded-xl ${isActive ? 'text-[#f6a56b]' : 'text-white/75'}`}
              >
                {isActive && <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#f6a56b] animate-scale-in" />}
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} strokeWidth={isActive ? 2.1 : 1.7} />
                <span className="text-[11px] font-medium truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => setMoreOpen(true)}
            className={`flex flex-col items-center gap-1 py-2 rounded-xl ${moreActive ? 'text-[#f6a56b]' : 'text-white/75'}`}
          >
            <MoreHorizontal className="w-5 h-5" strokeWidth={1.7} />
            <span className="text-[11px] font-medium">{t.nav06}</span>
          </button>
        </div>
      </nav>

      {/* Mobil "Daha fazla" sayfası */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={() => setMoreOpen(false)}>
          <div
            className="absolute bottom-0 inset-x-0 bg-gray-50 rounded-t-3xl p-5 pb-8"
            style={{ animation: 'sheet-up .35s cubic-bezier(.2,.8,.2,1) both' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold text-ink-800">{t.nav07}</h2>
              <button onClick={() => setMoreOpen(false)} className="p-2 rounded-full bg-white shadow-sm text-gray-500" aria-label={t.nav08}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {moreItems.map((item, i) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => select(item.id)}
                    style={{ animation: `fade-up .4s ${0.04 * i}s cubic-bezier(.2,.7,.2,1) both` }}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl ${
                      isActive ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' : 'bg-white text-gray-700 shadow-sm'
                    }`}
                  >
                    <Icon className="w-6 h-6" strokeWidth={1.7} />
                    <span className="text-xs font-medium text-center leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
