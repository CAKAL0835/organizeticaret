import React from 'react';
import { Crown, LogOut } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import Logo from './Logo';

interface HeaderProps {
  currentUser: string;
  subscriptionStatus: 'active' | 'expired' | 'trial';
  userPlan?: 'free' | 'silver' | 'platinum' | 'gold';
  onLogout?: () => void;
  children?: React.ReactNode;
}

export default function Header({ currentUser, subscriptionStatus, userPlan = 'free', onLogout, children }: HeaderProps) {
  const { t } = useLanguage();

  const getSubscriptionBadge = () => {
    if (userPlan === 'free') {
      return (
        <div className="flex items-center space-x-1 bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-medium">
          <span>{t.hdr01}</span>
        </div>
      );
    }
    const planNames = {
      silver: 'Gümüş',
      platinum: 'Platin', 
      gold: 'Altın'
    };
    
    switch (subscriptionStatus) {
      case 'active':
        return (
          <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
            userPlan === 'gold' ? 'bg-yellow-100 text-yellow-700' :
            userPlan === 'platinum' ? 'bg-purple-100 text-purple-700' :
            'bg-gray-100 text-gray-700'
          }`}>
            <Crown className="w-3 h-3" />
            <span>{planNames[userPlan]} {t.premium}</span>
          </div>
        );
      case 'trial':
        return (
          <div className="flex items-center space-x-1 bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-medium">
            <span>{t.trial}</span>
          </div>
        );
      case 'expired':
        return (
          <div className="flex items-center space-x-1 bg-danger-100 text-danger-700 px-2 py-1 rounded-full text-xs font-medium">
            <span>{t.expired}</span>
          </div>
        );
    }
  };

  return (
    <header className="bg-[#0f4a49] px-4 md:px-6 py-2.5 sticky top-0 z-40 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Logo size="small" showText={true} variant="white" />
        </div>
        
        <div className="flex items-center space-x-2 md:space-x-4">
          {children}
          <div className="flex items-center space-x-3 pl-2 md:pl-4 border-l border-white/20">
            <div className="flex items-center justify-center w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 text-white rounded-full text-sm font-semibold shadow-sm">
              {(currentUser || '?').trim().charAt(0).toUpperCase()}
            </div>
            <div className="text-sm hidden md:block">
              <p className="font-medium text-white">{currentUser}</p>
              <div className="flex items-center space-x-2">
                {getSubscriptionBadge()}
              </div>
            </div>
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              aria-label={t.hdr02}
              title={t.hdr03}
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}