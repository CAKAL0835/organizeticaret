import { useEffect, useState } from 'react';
import { Users, Video, Mail, Calendar, Shield, Crown, AlertTriangle, Instagram, ClipboardList, ShoppingBag } from 'lucide-react';
import { useLanguage, fmt } from '../i18n/LanguageContext';
import { homeStrings } from '../i18n/home';
import { marketStrings } from '../i18n/market';
import { useAuth } from '../lib/auth';
import { MARKET_OPEN } from '../lib/marketText';
import SponsorSlider from './SponsorSlider';
import VoiceAI from './VoiceAI';

interface DashboardProps {
  familyCount: number;
  messagesCount: number;
  videosCount: number;
  subscriptionDaysLeft: number | null;
  lastLogin: string | null;
  onNavigate: (tab: string, add?: boolean) => void;
}

export default function Dashboard({ familyCount, messagesCount, videosCount, subscriptionDaysLeft, lastLogin, onNavigate }: DashboardProps) {
  const { t, language } = useLanguage();
  const { profile } = useAuth();
  const h = homeStrings[language] ?? homeStrings.en;
  const mk = marketStrings[language] ?? marketStrings.en;
  const handleVoiceNavigation = (tab: string) => onNavigate(tab);

  // "Tekrar hoş geldiniz" yalnızca şifreyle giriş yapıldığında, kısa süre gösterilir
  const [welcome, setWelcome] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem('wty-welcome')) {
        sessionStorage.removeItem('wty-welcome');
        setWelcome(true);
        const timer = setTimeout(() => setWelcome(false), 6000);
        return () => clearTimeout(timer);
      }
    } catch {
      /* depolama kapalıysa karşılama gösterilmez */
    }
  }, []);
  const firstName = (profile?.full_name || '').trim().split(' ')[0];

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6 pb-20 md:pb-6 overflow-x-hidden">
      {welcome && (
        <div className="bg-[#0f4a49] text-white rounded-xl px-4 py-3 text-sm font-medium animate-fade-in">{fmt(h.welcome, [firstName])}</div>
      )}

      {/* Reklam / mesaj kaydırıcısı */}
      <SponsorSlider />

      <p className="text-sm md:text-base text-gray-600 text-center">{h.tagline}</p>

      {/* Voice AI Assistant */}
      {language === 'tr' && <VoiceAI mode="navigation" onNavigate={handleVoiceNavigation} />}

      {/* Subscription Alert - Only show when 30 days or less remaining */}
      {subscriptionDaysLeft !== null && subscriptionDaysLeft <= 30 && (
        <div className="bg-gradient-to-r from-orange-50 to-red-50 border-2 border-danger-300 rounded-xl p-4 md:p-6">
          <div className="flex flex-col md:flex-row md:items-start space-y-4 md:space-y-0 md:space-x-4">
            <div className="p-3 bg-danger-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-danger-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-danger-900 mb-2">{t.dsh01}</h3>
              <div className="space-y-2 text-danger-800">
                <p className="font-medium">
                  {t.dsh02} <span className="font-bold">{fmt(t.dsh03, [subscriptionDaysLeft])}</span> {t.dsh04}
                </p>
                <div className="bg-white bg-opacity-50 rounded-lg p-3 text-sm">
                  <p className="font-medium mb-2">{t.dsh05}</p>
                  <ul className="space-y-1">
                    <li>{t.dsh06} <strong>{t.dsh07}</strong> {t.dsh08}</li>
                    <li>{t.dsh09} <strong>{t.dsh10}</strong></li>
                    <li>{t.dsh11}</li>
                    <li>{t.dsh12}</li>
                  </ul>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mt-4">
                  <button className="flex-1 bg-danger-600 text-white px-4 py-3 rounded-lg hover:bg-danger-700 transition-colors font-medium text-sm">
                    {t.dsh13}
                  </button>
                  <button className="flex-1 bg-white text-danger-600 border-2 border-danger-300 px-4 py-3 rounded-lg hover:bg-danger-50 transition-colors text-sm">
                    {t.dsh14}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 md:gap-6">
        <button
          onClick={() => onNavigate('family', true)}
          className="bg-secondary-500 text-white p-3.5 md:p-6 rounded-xl text-left hover:bg-secondary-600 transition-all shadow-lg"
        >
          <div className="flex items-start justify-between">
            <Users className="w-6 h-6 md:w-8 md:h-8 mb-1.5 md:mb-3" />
            <span className="min-w-[1.75rem] text-center px-2 py-0.5 rounded-full bg-white/25 text-sm md:text-base font-bold">{familyCount}</span>
          </div>
          <h3 className="font-semibold text-sm md:text-base mb-0.5 md:mb-2">{t.addFamilyMember}</h3>
          <p className="text-xs md:text-sm opacity-90">{familyCount} {t.familyMembersRegistered}</p>
        </button>
        <button
          onClick={() => onNavigate('videos', true)}
          className="bg-primary-500 text-white p-3.5 md:p-6 rounded-xl text-left hover:bg-primary-600 transition-all shadow-lg"
        >
          <div className="flex items-start justify-between">
            <Video className="w-6 h-6 md:w-8 md:h-8 mb-1.5 md:mb-3" />
            <span className="min-w-[1.75rem] text-center px-2 py-0.5 rounded-full bg-white/25 text-sm md:text-base font-bold">{videosCount}</span>
          </div>
          <h3 className="font-semibold text-sm md:text-base mb-0.5 md:mb-2">{t.recordVideo}</h3>
          <p className="text-xs md:text-sm opacity-90">{t.leaveSpecialMessages}</p>
        </button>
        <button
          onClick={() => onNavigate('messages', true)}
          className="bg-green-500 text-white p-3.5 md:p-6 rounded-xl text-left hover:bg-green-600 transition-all shadow-lg"
        >
          <div className="flex items-start justify-between">
            <Mail className="w-6 h-6 md:w-8 md:h-8 mb-1.5 md:mb-3" />
            <span className="min-w-[1.75rem] text-center px-2 py-0.5 rounded-full bg-white/25 text-sm md:text-base font-bold">{messagesCount}</span>
          </div>
          <h3 className="font-semibold text-sm md:text-base mb-0.5 md:mb-2">{t.writeMessage}</h3>
          <p className="text-xs md:text-sm opacity-90">{t.leaveSpecialMessages}</p>
        </button>
      </div>

      {/* Atama: kime, neyi, ne zaman */}
      <button
        onClick={() => onNavigate('assign')}
        className="w-full flex items-center gap-3 bg-[#0f4a49] text-white p-3.5 md:p-5 rounded-xl text-left hover:bg-[#0c3c3b] transition-colors shadow-lg"
      >
        <ClipboardList className="w-6 h-6 md:w-8 md:h-8 shrink-0" />
        <span className="min-w-0">
          <span className="block font-semibold text-sm md:text-base">{h.assignTitle}</span>
          <span className="block text-xs md:text-sm opacity-90">{h.assignSub}</span>
        </span>
      </button>

      {/* Hediye marketi */}
      <button
        onClick={() => onNavigate('market')}
        className="w-full flex items-center gap-3 bg-white border-2 border-[#f6a56b] text-[#0f4a49] p-3.5 md:p-5 rounded-xl text-left hover:bg-[#fff6ee] transition-colors shadow-sm"
      >
        <ShoppingBag className="w-6 h-6 md:w-8 md:h-8 shrink-0 text-[#e8833f]" />
        <span className="min-w-0">
          <span className="block font-semibold text-sm md:text-base">{mk.dashTitle}</span>
          <span className="block text-xs md:text-sm text-gray-600">
            {!MARKET_OPEN && <span className="inline-block mr-1.5 px-2 py-0.5 rounded-full bg-[#fff1e3] text-[#b45f1d] text-xs font-semibold">{mk.soonBadge}</span>}
            {mk.dashBody}
          </span>
        </span>
      </button>

      {/* Instagram */}
      <a
        href="https://instagram.com/willtoyouapp"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 bg-white border border-pink-200 rounded-lg px-3 py-1.5 text-sm"
      >
        <span className="p-1.5 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 rounded-md">
          <Instagram className="w-3.5 h-3.5 text-white" />
        </span>
        <span className="font-medium text-gray-900 min-w-0 truncate">{t.dsh15}</span>
        <span className="ml-auto text-pink-600 font-medium">@willtoyouapp</span>
      </a>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 md:p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">{t.recentActivity}</h3>
        </div>
        <div className="p-4 md:p-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-secondary-100 rounded-lg">
                <Calendar className="w-4 h-4 text-secondary-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{t.lastLogin}</p>
                <p className="text-sm text-gray-500">{lastLogin ? new Date(lastLogin).toLocaleDateString() : '-'}</p>
              </div>
            </div>
            {subscriptionDaysLeft !== null && (
            <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Crown className="w-4 h-4 text-primary-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{t.premiumMembership}</p>
                <p className="text-sm text-gray-500">{subscriptionDaysLeft} {t.daysRemaining}</p>
              </div>
            </div>
            )}
            <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-green-100 rounded-lg">
                <Shield className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{t.securityStatus}</p>
                <p className="text-sm text-green-600">{t.activeAndSecure}</p>
              </div>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
}
