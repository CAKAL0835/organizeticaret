import { useCallback, useEffect, useState } from 'react';
import type { AuthError, Session } from '@supabase/supabase-js';
import LoginScreen from './screens/LoginScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import RegisterScreen, { RegistrationData } from './screens/RegisterScreen';
import EmailVerifyScreen from './screens/EmailVerifyScreen';
import HomeScreen from './screens/HomeScreen';
import TaskDetailScreen from './screens/TaskDetailScreen';
import PaymentScreen from './screens/PaymentScreen';
import LiveQuizScreen from './screens/LiveQuizScreen';
import EliminatedScreen from './screens/EliminatedScreen';
import FinalistScreen from './screens/FinalistScreen';
import WinnerScreen from './screens/WinnerScreen';
import ProfileScreen from './screens/ProfileScreen';
import EmbedWaitingScreen from './screens/EmbedWaitingScreen';
import HostScreen from './screens/HostScreen';
import NewPasswordScreen from './screens/NewPasswordScreen';
import { RECOVERY_EVENT, authRedirect, recovery } from './lib/googleAuth';
import type { NavTab } from './screens/BottomNav';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import { passwordCheckClient, supabase } from './lib/supabase';
import {
  Announcement,
  Contest,
  LiveQuestion,
  ParticipantStatus,
  Payout,
  SubmissionMethod,
  fetchActiveContest,
  fetchActiveHostNames,
  fetchIsHost,
  fetchAnnouncements,
  fetchMyAnswer,
  fetchMyOpenPayout,
  fetchMyParticipant,
  fetchPrizeEligible,
  fetchMySubmissions,
  fetchQuestionState,
  fetchScheduledContest,
  fetchTodayTask,
  isEmbedMode,
  joinContest,
  openExternal,
  submitAnswer,
  submitIban,
  submitTask,
} from './lib/data';

export interface UserData {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  age: number;
  gender: 'male' | 'female' | 'unspecified';
  isVerified: boolean;
  verificationCode?: string;
  isPhoneVerified: boolean;
  referralCode: string;
  referralCount: number;
  isAdmin: boolean;
  isBanned?: boolean;
  isHost?: boolean; // yönetici bu hesabı sunucu olarak bağladıysa Sunucu Paneli açılır
  referredBy?: string;
  joinedContests: string[];
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  timeLimit: number;
  isPublished: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  type: 'in-app' | 'external';
  deadline: string;
  isCompleted: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  reviewNote?: string; // Yönetici ret nedeni
  contestDate?: string; // Görevin geçerli olduğu yarışma günü (YYYY-MM-DD)
  organization?: string; // Bağış yapılacak kurum
  amount?: number; // Bağış tutarı (TL)
}

export interface Host {
  id: string;
  name: string;
  username: string;
  password: string;
  isActive: boolean;
  isOnline: boolean;
  canPublishQuestions: boolean;
}

export interface AdminSettings {
  contestPassword: string;
  inviteMessage: string;
  tomorrowPrize: string;
  tomorrowHosts: { name: string; link: string }[];
  questionPublishingEnabled: boolean;
  liveStreamCountdown: number;
  liveShowTime: string; // Günlük canlı yayın saati, örn. '20:30'
  prizeAmount: number; // Yarışma ödülü (TL), yönetim ayarlarından
  requiredProductId?: string; // Ödül için gerekli ürün ID'si
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  isActive: boolean;
  stock: number;
  category: string;
}

export interface Order {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  totalPrice: number;
  customerInfo: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
  };
  paymentMethod: 'card' | 'google' | 'apple';
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
}

// Supabase Auth hata mesajlarını Türkçeleştir
const authErrorMessage = (error: AuthError) => {
  const msg = error.message.toLowerCase();
  if (msg.includes('invalid login credentials')) return 'E-posta veya şifre hatalı.';
  if (msg.includes('already registered')) return 'Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.';
  if (msg.includes('token has expired') || msg.includes('invalid')) return 'Kod hatalı veya süresi dolmuş. Yeni kod isteyebilirsin.';
  if (msg.includes('rate limit') || error.status === 429) return 'Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar dene.';
  if (msg.includes('password')) return 'Şifre en az 6 karakter olmalı.';
  return error.message;
};

const isEmailNotConfirmed = (error: AuthError) => error.code === 'email_not_confirmed' || /not confirmed/i.test(error.message);

interface ProfileRow {
  name: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  age: number | null;
  gender: UserData['gender'] | null;
  referral_code: string;
  referred_by: string | null;
  is_phone_verified: boolean;
  is_admin: boolean;
  is_banned: boolean;
}

// Supabase profilini uygulamanın kullanıcı modeline çevirir
const loadUser = async (session: Session): Promise<UserData> => {
  const authUser = session.user;
  const meta = authUser.user_metadata ?? {};
  const [{ data: profile }, { data: contests }, { data: referralCount }, isHost] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle<ProfileRow>(),
    supabase.from('participants').select('contest_id').eq('user_id', authUser.id),
    supabase.rpc('my_referral_count'),
    fetchIsHost(authUser.id).catch(() => false),
  ]);
  return {
    id: authUser.id,
    name: profile?.name || meta.name || meta.full_name || authUser.email || '',
    email: profile?.email ?? authUser.email ?? '',
    phone: profile?.phone ?? meta.phone ?? '',
    city: profile?.city ?? meta.city ?? '',
    age: profile?.age ?? 0,
    gender: profile?.gender ?? 'unspecified',
    isVerified: Boolean(authUser.email_confirmed_at),
    isPhoneVerified: profile?.is_phone_verified ?? false,
    referralCode: profile?.referral_code ?? '',
    referralCount: typeof referralCount === 'number' ? referralCount : 0,
    isAdmin: profile?.is_admin ?? false,
    isBanned: profile?.is_banned ?? false,
    isHost,
    referredBy: profile?.referred_by ?? undefined,
    joinedContests: (contests ?? []).map(c => c.contest_id as string),
  };
};

// Sponsor sayfasına gömülü cevap butonu olarak mı açıldı (?embed=1)
const EMBED = isEmbedMode();

// Tanıtım ekranları yalnızca ilk açılışta gösterilir
const ONBOARDED_KEY = 'yariskazan-onboarding-done';
const readOnboarded = () => {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === '1';
  } catch {
    return false;
  }
};

function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [authScreen, setAuthScreen] = useState<'welcome' | 'login' | 'register'>('welcome');
  const [onboarded, setOnboarded] = useState(() => EMBED || readOnboarded());
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);
  const [verifyMode, setVerifyMode] = useState<'signup' | 'login'>('signup');
  const [currentView, setCurrentView] = useState<
    'login' | 'user' | 'quiz' | 'tasks' | 'payment' | 'profile' | 'eliminated' | 'finalist' | 'winner' | 'host'
  >('login');
  const [isLiveActive, setIsLiveActive] = useState(false);

  // Supabase'den gelen görev, yarışma ve ödül verileri
  const [todayTask, setTodayTask] = useState<Task | undefined>(undefined);
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [hostNames, setHostNames] = useState('');
  const [contest, setContest] = useState<Contest | null>(null);
  const [scheduledContest, setScheduledContest] = useState<Contest | null>(null);
  const [liveQuestion, setLiveQuestion] = useState<LiveQuestion | null>(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [myAnswer, setMyAnswer] = useState<number | null>(null);
  const [myStatus, setMyStatus] = useState<ParticipantStatus | null>(null);
  const [payout, setPayout] = useState<Payout | null>(null);
  const [prizeEligible, setPrizeEligible] = useState<boolean | null>(null); // gösterilen yarışmanın ödülüne hakkı var mı

  const [adminSettings, setAdminSettings] = useState<AdminSettings>({
    contestPassword: '',
    inviteMessage: '',
    tomorrowPrize: '',
    tomorrowHosts: [],
    questionPublishingEnabled: true,
    liveStreamCountdown: 0,
    liveShowTime: '20:30',
    prizeAmount: 0,
    requiredProductId: undefined
  });

  // Oturum: Supabase Auth (e-posta/şifre ve Google)
  const [recovering, setRecovering] = useState(recovery.pending);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
    });
    const onRecovery = () => setRecovering(true);
    window.addEventListener(RECOVERY_EVENT, onRecovery);
    return () => {
      listener.subscription.unsubscribe();
      window.removeEventListener(RECOVERY_EVENT, onRecovery);
    };
  }, []);

  useEffect(() => {
    if (session === undefined) return;
    if (!session) {
      setCurrentUser(null);
      setCurrentView('login');
      setAuthScreen('welcome');
      return;
    }
    let cancelled = false;
    loadUser(session).then(user => {
      if (cancelled) return;
      setCurrentUser(user);
      setVerifyEmail(null);
      setAuthScreen('welcome');
      setCurrentView(view => (view === 'login' ? 'user' : view));
    });
    return () => {
      cancelled = true;
    };
  }, [session]);

  // Yönetim uygulamasındaki ayarlar ve sunucular (yayın saati, yayın açık/kapalı, yarının sunucuları)
  const loadSettings = useCallback(async () => {
    const [{ data: settings }, { data: tomorrowHosts }] = await Promise.all([
      supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('hosts').select('name, link').eq('is_tomorrow', true).order('sort_order'),
    ]);
    if (settings) {
      setIsLiveActive(settings.is_live);
      setAdminSettings(prev => ({
        ...prev,
        liveShowTime: settings.live_show_time,
        prizeAmount: Number(settings.prize_amount) || 0,
        tomorrowPrize: settings.tomorrow_prize,
        inviteMessage: settings.invite_message,
        tomorrowHosts: (tomorrowHosts ?? []).map(h => ({ name: h.name as string, link: (h.link as string | null) ?? '' })),
      }));
    }
  }, []);

  useEffect(() => {
    loadSettings();
    const channel = supabase
      .channel('settings-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => loadSettings())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hosts' }, () => loadSettings())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadSettings]);

  const userId = currentUser?.id;

  // Günün görevi, görev geçmişi, duyurular, sunucular ve kazanılmış ödül
  const loadUserData = useCallback(async () => {
    if (!userId) return;
    try {
      const [task, history, news, openPayout, names] = await Promise.all([
        fetchTodayTask(userId),
        fetchMySubmissions(userId),
        fetchAnnouncements(),
        fetchMyOpenPayout(userId),
        fetchActiveHostNames(),
      ]);
      setTodayTask(task);
      setMyTasks(history);
      setAnnouncements(news);
      setPayout(openPayout);
      setHostNames(names);
      // Kazanan IBAN'ını girene kadar ödül ekranına yönlendirilir
      if (openPayout?.status === 'awaiting_iban') setCurrentView('winner');
    } catch (e) {
      console.error('Kullanıcı verileri yüklenemedi', e);
    }
  }, [userId]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  // Canlı yarışma: aktif yarışma, yayındaki soru, kendi cevabı ve katılım durumu
  const loadContest = useCallback(async () => {
    if (!userId) return;
    try {
      const active = await fetchActiveContest();
      setContest(active);
      // Canlı yarışma yoksa yöneticinin planladığı en yakın yarışma ana sayfada gösterilir
      const scheduled = active ? null : await fetchScheduledContest();
      setScheduledContest(scheduled);
      const shown = active ?? scheduled;
      setPrizeEligible(shown ? await fetchPrizeEligible(shown.id, userId) : null);
      if (!active) {
        setLiveQuestion(null);
        setQuestionNumber(0);
        setMyStatus(null);
        return;
      }
      const [{ question, asked }, status] = await Promise.all([fetchQuestionState(active.id), fetchMyParticipant(active.id, userId)]);
      setLiveQuestion(question);
      setQuestionNumber(asked);
      setMyStatus(status);
      setMyAnswer(question ? await fetchMyAnswer(question.id, userId) : null);
    } catch (e) {
      console.error('Yarışma durumu yüklenemedi', e);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    loadContest();
    const channel = supabase
      .channel('contest-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contests' }, () => loadContest())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'questions' }, () => loadContest())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'participants', filter: `user_id=eq.${userId}` }, () => loadContest())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payouts', filter: `user_id=eq.${userId}` }, () => loadUserData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'task_submissions', filter: `user_id=eq.${userId}` }, () => loadUserData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => loadUserData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => loadUserData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hosts' }, () => loadUserData())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, loadContest, loadUserData]);

  // Gömülü cevap butonunda yarışma başlayınca soru ekranı kendiliğinden açılır
  const contestId = contest?.id;
  useEffect(() => {
    if (!EMBED || !currentUser || !contestId || !isLiveActive) return;
    if (myStatus === null || myStatus === 'playing') joinLiveQuiz(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id, contestId, isLiveActive]);

  // Katılım durumu yalnızca yönetici finalistleri/kazananı belirleyince değişir
  useEffect(() => {
    if (myStatus === 'finalist') setCurrentView('finalist');
    if (myStatus === 'eliminated') setCurrentView(view => (view === 'quiz' || view === 'finalist' ? 'eliminated' : view));
  }, [myStatus]);

  // Giriş iki adımlı: önce şifre kontrolü, sonra e-postaya gönderilen kodla oturum açma
  const sendLoginCode = (email: string) => supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: authRedirect() } });

  const handleLogin = async (rawEmail: string, password: string) => {
    const email = rawEmail.trim();
    const { error } = await passwordCheckClient.auth.signInWithPassword({ email, password });
    if (error) {
      if (isEmailNotConfirmed(error)) {
        await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: authRedirect() } });
        setVerifyMode('signup');
        setVerifyEmail(email);
        alert('E-posta adresin henüz doğrulanmamış. Yeni bir doğrulama kodu gönderdik.');
        return;
      }
      alert(authErrorMessage(error));
      return;
    }
    // Şifre kontrolü için açılan geçici oturum kapatılır; asıl oturum kodla açılacak
    await passwordCheckClient.auth.signOut({ scope: 'local' });
    const { error: codeError } = await sendLoginCode(email);
    if (codeError) {
      alert(authErrorMessage(codeError));
      return;
    }
    setVerifyMode('login');
    setVerifyEmail(email);
  };

  const handleRegister = async (data: RegistrationData, password: string) => {
    const { data: result, error } = await supabase.auth.signUp({
      email: data.email,
      password,
      options: {
        emailRedirectTo: authRedirect(),
        data: {
          name: data.name,
          phone: data.phone,
          city: data.city,
          age: data.age,
          gender: data.gender,
          referred_by: data.referredBy?.toUpperCase(),
        },
      },
    });
    if (error) {
      alert(authErrorMessage(error));
      return;
    }
    // Aynı e-posta zaten kayıtlıysa Supabase boş kimlik listesi döner
    if (result.user && result.user.identities?.length === 0) {
      alert('Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.');
      setAuthScreen('login');
      return;
    }
    // E-posta doğrulaması kapalıysa oturum hemen açılır; açıksa kod ekranına geçilir
    if (!result.session) {
      setVerifyMode('signup');
      setVerifyEmail(data.email);
    }
    setAuthScreen('login');
  };

  const handleVerifyEmail = async (code: string) => {
    if (!verifyEmail) return 'E-posta bulunamadı.';
    const { error } = await supabase.auth.verifyOtp({ email: verifyEmail, token: code, type: 'email' });
    return error ? authErrorMessage(error) : null;
  };

  const handleResendCode = async () => {
    if (!verifyEmail) return 'E-posta bulunamadı.';
    const { error } = verifyMode === 'login' ? await sendLoginCode(verifyEmail) : await supabase.auth.resend({ type: 'signup', email: verifyEmail, options: { emailRedirectTo: authRedirect() } });
    return error ? authErrorMessage(error) : null;
  };

  const handleLogout = () => {
    supabase.auth.signOut();
  };

  const joinLiveQuiz = async (silent = false) => {
    if (!currentUser?.isVerified) {
      alert('Yarışmaya katılmak için e-posta adresini doğrulamalısın.');
    } else if (currentUser.isBanned) {
      alert('Hesabın yarışmaya katılıma kapatılmış. Destek için bizimle iletişime geç.');
    } else if (!isLiveActive || !contest) {
      if (!silent) alert(scheduledContest ? 'Yarışma henüz başlamadı. Başladığında Yarışmaya Katıl butonu açılacak.' : 'Şu an aktif bir yarışma yok. Yeni yarışma duyurulduğunda ana sayfada göreceksin.');
    } else if (myStatus === 'finalist') {
      setCurrentView('finalist');
    } else if (myStatus === 'eliminated') {
      setCurrentView('eliminated');
    } else {
      try {
        await joinContest(contest.id);
        loadContest();
        // Cevaplar yönetimin atadığı sponsor platformda (uygulama / Instagram / web sitesi) verilir
        if (contest.answer_url && !EMBED) {
          openExternal(contest.answer_url);
          return;
        }
        setCurrentView('quiz');
      } catch (e) {
        alert('Yarışmaya katılınamadı: ' + (e as Error).message);
      }
    }
  };

  const handleNavigate = (tab: NavTab) => {
    if (tab === 'home') setCurrentView('user');
    if (tab === 'tasks') setCurrentView('tasks');
    if (tab === 'profile') setCurrentView('profile');
    if (tab === 'live') joinLiveQuiz();
  };

  const goHome = () => setCurrentView('user');

  const completeTodayTask = async (method: SubmissionMethod, receipt: File | null) => {
    if (!todayTask || !currentUser) return 'Görev bulunamadı.';
    try {
      await submitTask(currentUser.id, todayTask, method, receipt);
    } catch (e) {
      return (e as Error).message;
    }
    await loadUserData();
    alert('Görevin onaya gönderildi. Onaylandığında ana sayfada göreceksin.');
    goHome();
    return null;
  };

  const handleAnswer = async (answer: number) => {
    if (!liveQuestion) return 'Soru bulunamadı.';
    try {
      await submitAnswer(liveQuestion.id, answer);
      setMyAnswer(answer);
      return null;
    } catch (e) {
      const message = (e as Error).message;
      return /row-level|policy|duplicate/i.test(message) ? 'Süre doldu, cevap kaydedilemedi.' : message;
    }
  };

  const handleIban = async (iban: string) => {
    if (!payout) return 'Ödül kaydı bulunamadı.';
    try {
      await submitIban(payout.id, iban);
      await loadUserData();
      return null;
    } catch (e) {
      const message = (e as Error).message;
      return message.includes('Geçersiz IBAN') ? 'IBAN geçersiz. TR ile başlayan 26 karakterlik IBAN gir.' : message;
    }
  };

  if (session === undefined) {
    return <div className="min-h-screen bg-surface" />;
  }

  // Şifre sıfırlama bağlantısından gelindi: yeni şifre belirlenene kadar uygulamanın geri kalanı gösterilmez
  if (recovering) {
    return session ? (
      <NewPasswordScreen onDone={() => { recovery.pending = false; setRecovering(false); }} />
    ) : (
      <div className="min-h-screen bg-surface" />
    );
  }

  if (verifyEmail && !currentUser) {
    return (
      <EmailVerifyScreen
        email={verifyEmail}
        mode={verifyMode}
        onVerify={handleVerifyEmail}
        onResend={handleResendCode}
        onBack={() => setVerifyEmail(null)}
      />
    );
  }

  if (currentUser && currentView === 'quiz') {
    return (
      <LiveQuizScreen
        user={currentUser}
        hostNames={hostNames}
        question={liveQuestion}
        questionNumber={questionNumber}
        myAnswer={myAnswer}
        onSubmit={handleAnswer}
        onExit={goHome}
      />
    );
  }

  // Gömülü modda yalnızca cevap akışı vardır (ana sayfa, görev ve profil yok)
  if (currentUser && EMBED && !['quiz', 'finalist', 'eliminated', 'winner'].includes(currentView)) {
    return (
      <EmbedWaitingScreen
        user={currentUser}
        contest={contest ?? scheduledContest}
        liveShowTime={adminSettings.liveShowTime}
        onJoin={() => joinLiveQuiz()}
        onLogout={handleLogout}
      />
    );
  }

  if (currentUser) {
    switch (currentView) {
      case 'tasks':
        return <TaskDetailScreen user={currentUser} task={todayTask} onBack={goHome} onPay={() => setCurrentView('payment')} onNavigate={handleNavigate} />;
      case 'payment':
        return <PaymentScreen user={currentUser} task={todayTask} onBack={() => setCurrentView('tasks')} onComplete={completeTodayTask} />;
      case 'profile':
        return (
          <ProfileScreen
            user={currentUser}
            tasks={myTasks}
            onLogout={handleLogout}
            onNavigate={handleNavigate}
            onHostPanel={currentUser.isHost ? () => setCurrentView('host') : undefined}
          />
        );
      case 'host':
        return <HostScreen user={currentUser} contest={contest ?? scheduledContest} onExit={() => setCurrentView('profile')} />;
      case 'eliminated':
        return <EliminatedScreen liveShowTime={adminSettings.liveShowTime} onHome={goHome} onOpenTask={() => setCurrentView('tasks')} />;
      case 'finalist':
        return <FinalistScreen user={currentUser} onExit={goHome} />;
      case 'winner':
        return <WinnerScreen user={currentUser} payout={payout} onHome={goHome} onConfirmIban={handleIban} />;
      default:
        return (
          <HomeScreen
            user={currentUser}
            todayTask={todayTask}
            adminSettings={adminSettings}
            contest={contest ?? scheduledContest}
            prizeEligible={prizeEligible}
            announcements={announcements}
            onNavigate={handleNavigate}
            onJoin={() => joinLiveQuiz()}
            onOpenTask={() => setCurrentView('tasks')}
          />
        );
    }
  }

  const finishOnboarding = () => {
    try {
      localStorage.setItem(ONBOARDED_KEY, '1');
    } catch {
      // Depolama kapalıysa tanıtım bir sonraki açılışta tekrar gösterilir
    }
    setOnboarded(true);
    setAuthScreen('welcome');
  };

  if (!onboarded) {
    return <OnboardingScreen onFinish={finishOnboarding} />;
  }

  if (authScreen === 'welcome') {
    return (
      <>
        <WelcomeScreen
          onRegister={() => setAuthScreen('register')}
          onLogin={() => setAuthScreen('login')}
        />
        <PWAInstallPrompt />
      </>
    );
  }

  if (authScreen === 'register') {
    return (
      <RegisterScreen
        onRegister={handleRegister}
        onBack={() => setAuthScreen('welcome')}
        onGoLogin={() => setAuthScreen('login')}
      />
    );
  }

  return (
    <>
      <LoginScreen
        onLogin={handleLogin}
        onRegister={() => setAuthScreen('register')}
        onBack={() => setAuthScreen('welcome')}
      />
    </>
  );
}

export default App;
