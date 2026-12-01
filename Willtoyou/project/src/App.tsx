import { MARKET_OPEN } from './lib/marketText';
import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { CurrencyProvider } from './i18n/CurrencyContext';
import { AuthProvider, useAuth } from './lib/auth';
import { countAll } from './lib/data';
import type { Contact } from './lib/data';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import FamilyPanel from './components/FamilyPanel';
import FriendsPanel from './components/FriendsPanel';
import MessagesPanel from './components/MessagesPanel';
import VideosPanel from './components/VideosPanel';
import ProfilePanel from './components/ProfilePanel';
import SubscriptionPanel from './components/SubscriptionPanel';
import DiaryPanel from './components/DiaryPanel';
import ContactForm from './components/ContactForm';
import PrivacyNotice from './components/PrivacyNotice';
import TermsOfService from './components/TermsOfService';
import PrivacyPolicy from './components/PrivacyPolicy';
import SetupScreen from './components/SetupScreen';
import { setSecureScreen } from './lib/native';
import SettingsPanel from './components/SettingsPanel';
import AssignmentsPanel from './components/AssignmentsPanel';
import MarketPanel from './components/MarketPanel';
import UserLogin from './components/UserLogin';
import UserRegistration from './components/UserRegistration';
import Logo from './components/Logo';
import Onboarding from './components/Onboarding';
import SecurityPanel from './components/SecurityPanel';
import DeliveryViewer from './components/DeliveryViewer';
import DeathCheckPage from './components/DeathCheckPage';
import { supabase } from './lib/supabase';

function ResetPasswordScreen() {
  const { updatePassword } = useAuth();
  const { t } = useLanguage();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError(t.errPwMin8);
    if (password !== confirm) return setError(t.errPwMismatch);
    setBusy(true);
    const message = await updatePassword(password);
    setBusy(false);
    if (message) setError(message);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <form onSubmit={submit} className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md space-y-4">
        <div className="flex justify-center mb-2">
          <Logo size="large" />
        </div>
        <h1 className="text-xl font-bold text-gray-900 text-center">{t.resetTitle}</h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.resetNewPw}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        />
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder={t.obConfirmNew}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        />
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-secondary-600 text-white py-3 rounded-lg hover:bg-secondary-700 disabled:opacity-50 transition-colors font-medium"
        >
          {busy ? t.cSaving : t.resetSave}
        </button>
      </form>
    </div>
  );
}

function AppContent() {
  const { session, profile, loading, recovering, signOut } = useAuth();
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [addOnOpen, setAddOnOpen] = useState(false);
  const [presetContact, setPresetContact] = useState<Contact | null>(null);
  const goTo = (tab: string, add = false, contact: Contact | null = null) => {
    setAddOnOpen(add);
    setPresetContact(contact);
    setActiveTab(tab);
  };
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return !localStorage.getItem('willtoyou-onboarding-done');
    } catch {
      return false;
    }
  });
  const [counts, setCounts] = useState({ family: 0, friends: 0, messages: 0, videos: 0 });

  // Modal states
  const [showPrivacyNotice, setShowPrivacyNotice] = useState(false);

  // Kayıtlı ekran görüntüsü koruması tercihi uygulama açılınca uygulanır
  useEffect(() => {
    try {
      if (localStorage.getItem('wty-secure') === '1') setSecureScreen(true);
    } catch {
      /* depolama kapalıysa varsayılan (kapalı) */
    }
  }, []);

  // Show privacy notice for new users
  useEffect(() => {
    const hasSeenPrivacyNotice = localStorage.getItem('willtoyou-privacy-accepted');
    if (!hasSeenPrivacyNotice) {
      setShowPrivacyNotice(true);
    }
  }, []);

  // Seçili dili profile yaz (e-postalar bu dilde gider)
  const profileId = profile?.id;
  const profileLanguage = profile?.language;
  useEffect(() => {
    if (!profileId || profileLanguage === language) return;
    supabase.from('profiles').update({ language }).eq('id', profileId).then(() => undefined);
  }, [language, profileId, profileLanguage]);

  // Dashboard sayıları gerçek veriden
  useEffect(() => {
    if (!session || activeTab !== 'dashboard') return;
    countAll().then(setCounts).catch(() => undefined);
  }, [session, activeTab]);

  const handlePrivacyAccept = () => {
    localStorage.setItem('willtoyou-privacy-accepted', 'true');
    setShowPrivacyNotice(false);
  };

  const handlePrivacyDecline = () => {
    setShowPrivacyNotice(false);
    alert(t.errPrivacyDecline);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">{t.cLoading}</p>
      </div>
    );
  }

  if (recovering) {
    return <ResetPasswordScreen />;
  }

  // #intro adresi tanıtımı (oturum açıkken bile) test için gösterir
  const forceIntro = window.location.hash === '#intro';
  if (forceIntro || !session) {
    if (showIntro || forceIntro) {
      return (
        <Onboarding
          onFinish={() => {
            try {
              localStorage.setItem('willtoyou-onboarding-done', 'true');
            } catch {
              /* depolama kapalıysa tanıtım her açılışta görünür */
            }
            setShowIntro(false);
            if (forceIntro) window.location.hash = '';
          }}
        />
      );
    }
    return authView === 'login' ? (
      <UserLogin onRegister={() => setAuthView('register')} />
    ) : (
      <UserRegistration onLogin={() => setAuthView('login')} />
    );
  }

  // Giriş sonrası ilk kurulum (dil, uyarı süresi, onay); eski kayıtlarda alan yoksa atlanır
  if (profile && profile.setup_done === false) return <SetupScreen />;

  const plan = profile?.plan ?? 'free';
  const subscriptionEnd = profile?.subscription_end ? new Date(profile.subscription_end) : null;
  const subscriptionDaysLeft =
    plan !== 'free' && subscriptionEnd
      ? Math.max(0, Math.ceil((subscriptionEnd.getTime() - Date.now()) / 86_400_000))
      : null;
  const subscriptionStatus: 'active' | 'expired' | 'trial' =
    plan === 'free' ? 'trial' : subscriptionDaysLeft === 0 ? 'expired' : 'active';
  const displayName = profile?.full_name || session.user.email || '';

  const dashboard = (
    <Dashboard
      familyCount={counts.family}
      messagesCount={counts.messages}
      videosCount={counts.videos}
      subscriptionDaysLeft={subscriptionDaysLeft}
      lastLogin={profile?.last_seen_at ?? null}
      onNavigate={goTo}
    />
  );

  const renderActivePanel = () => {
    switch (activeTab) {
      case 'dashboard':
        return dashboard;
      case 'family':
        return <FamilyPanel startAdding={addOnOpen} onCompose={(tab, c) => goTo(tab, true, c)} />;
      case 'friends':
        return <FriendsPanel onCompose={(tab, c) => goTo(tab, true, c)} />;
      case 'messages':
        return <MessagesPanel startAdding={addOnOpen} presetContact={presetContact} />;
      case 'videos':
        return <VideosPanel startAdding={addOnOpen} presetContact={presetContact} />;
      case 'profile':
        return <ProfilePanel />;
      case 'subscription':
        return <SubscriptionPanel />;
      case 'diary':
        return <DiaryPanel />;
      case 'terms':
        return (
          <div className="p-4 md:p-6 pb-20 md:pb-6">
            {language !== 'tr' && <p className="mb-4 text-sm text-gray-500 bg-gray-100 rounded-lg px-4 py-3">{t.legalNote}</p>}
            <TermsOfService />
          </div>
        );
      case 'privacy':
        return (
          <div className="p-4 md:p-6 pb-20 md:pb-6">
            {language !== 'tr' && <p className="mb-4 text-sm text-gray-500 bg-gray-100 rounded-lg px-4 py-3">{t.legalNote}</p>}
            <PrivacyPolicy />
          </div>
        );
      case 'contact':
        return (
          <div className="p-4 md:p-6 pb-20 md:pb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.appContactTitle}</h2>
            <ContactForm />
          </div>
        );
      case 'assign':
        return <AssignmentsPanel onOpenMarket={MARKET_OPEN ? (c) => goTo('market', false, c) : undefined} />;
      case 'market':
        return <MarketPanel presetContact={presetContact} />;
      case 'security':
        return <SecurityPanel />;
      case 'settings':
        return <SettingsPanel />;
      default:
        return dashboard;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentUser={displayName} subscriptionStatus={subscriptionStatus} userPlan={plan} onLogout={signOut} />
      <div className="flex">
        <Navigation activeTab={activeTab} onTabChange={(tab) => goTo(tab)} />
        <main className="flex-1 min-h-screen min-w-0">
          <div key={activeTab} className="page-enter">
            {renderActivePanel()}
          </div>
        </main>
      </div>

      <PrivacyNotice
        isVisible={showPrivacyNotice}
        onAccept={handlePrivacyAccept}
        onDecline={handlePrivacyDecline}
      />

    </div>
  );
}

function App() {
  // E-postadaki özel bağlantılar oturum gerektirmez; kimlik doğrulama bağlamı bilerek dışarıda tutulur
  // (alıcının sayfayı açması hiçbir hesabın "son görülme" zamanını etkilemesin).
  const params = new URLSearchParams(window.location.search);
  const viewToken = params.get('view');
  const checkToken = params.get('check');
  if (viewToken) {
    return (
      <LanguageProvider>
        <DeliveryViewer token={viewToken} />
      </LanguageProvider>
    );
  }
  if (checkToken) {
    const action = params.get('action');
    return (
      <LanguageProvider>
        <DeathCheckPage token={checkToken} initialAction={action === 'alive' || action === 'confirm' ? action : null} />
      </LanguageProvider>
    );
  }
  return (
    <LanguageProvider>
      <AuthProvider>
        <CurrencyProvider>
          <AppContent />
        </CurrencyProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
