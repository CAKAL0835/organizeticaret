import React, { useState } from 'react';
import { User, Users, MessageSquare, Settings, Trophy, Gift, Plus, CreditCard as Edit, Trash2, Eye, EyeOff, Play, Square, CheckCircle, Clock, X, Save, ArrowLeft, Home, Bell, Calendar, Award, Target, ShoppingCart, Package, CreditCard, Shield, CheckSquare, Menu, LogOut, ExternalLink, Volume2, VolumeX, Video, VideoOff, Pause } from 'lucide-react';
import { UserData, Question, Task } from '../App';

interface AdminPanelProps {
  users: UserData[];
  questions: Question[];
  tasks: Task[];
  user: UserData;
  hosts: any[];
  adminSettings: any;
  onLogout: () => void;
  onBackToUser: () => void;
  onUpdateQuestions: (questions: Question[]) => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onUpdateUsers: (users: UserData[]) => void;
  onUpdateHosts: (hosts: any[]) => void;
  onUpdateSettings: (settings: any) => void;
  onToggleLive: () => void;
  isLiveActive: boolean;
  adminAuthenticated: boolean;
}

const AdminPanel: React.FC<AdminPanelProps> = ({
  users,
  questions,
  tasks,
  user,
  hosts,
  adminSettings,
  onLogout,
  onBackToUser,
  onUpdateQuestions,
  onUpdateTasks,
  onUpdateUsers,
  onUpdateHosts,
  onUpdateSettings,
  onToggleLive,
  isLiveActive,
  adminAuthenticated
}) => {
  const [activeTab, setActiveTab] = useState('Genel Bakış');
  const [showAddHost, setShowAddHost] = useState(false);
  const [notificationForm, setNotificationForm] = useState({
    targetType: 'all' as 'all' | 'city' | 'age' | 'gender' | 'individual',
    selectedCity: '',
    selectedAgeGroup: '',
    selectedGender: '',
    searchTerm: '',
    selectedUsers: [] as string[],
    title: '',
    message: ''
  });
  const [newHost, setNewHost] = useState({
    userId: '',
    name: '',
    username: '',
    password: '',
    canPublishQuestions: true,
    socialLinks: { instagram: '', youtube: '', twitter: '', website: '' }
  });
  const [buttonSettings, setButtonSettings] = useState({
    buttons: {
      'primary': { bg: '#f97316', text: '#ffffff', size: 'medium', bold: true, name: 'Ana Butonlar' },
      'secondary': { bg: '#e5e7eb', text: '#374151', size: 'medium', bold: false, name: 'İkincil Butonlar' },
      'join-quiz': { bg: '#f97316', text: '#ffffff', size: 'large', bold: true, name: 'Yarışmaya Katıl' },
      'share': { bg: '#10b981', text: '#ffffff', size: 'medium', bold: true, name: 'Paylaş Butonları' },
      'copy': { bg: '#f97316', text: '#ffffff', size: 'medium', bold: true, name: 'Kopyala Butonu' },
      'promo': { bg: '#f97316', text: '#ffffff', size: 'large', bold: true, name: 'Fırsatları Gör' },
      'admin': { bg: '#f97316', text: '#ffffff', size: 'medium', bold: true, name: 'Admin Panel' },
      'profile': { bg: 'rgba(255,255,255,0.2)', text: '#ffffff', size: 'medium', bold: false, name: 'Profil Butonu' }
    },
    selectedButton: 'primary'
  });

  const [liveStreamState, setLiveStreamState] = useState({
    isCountingDown: false,
    countdown: 30,
    isLive: isLiveActive,
    hosts: [
      { id: '1', name: 'Ahmet Sunucu', audioEnabled: true, videoEnabled: true },
      { id: '2', name: 'Fatma Presenter', audioEnabled: true, videoEnabled: true },
      { id: '3', name: 'Mehmet Host', audioEnabled: true, videoEnabled: true },
      { id: '4', name: 'Ayşe Moderator', audioEnabled: true, videoEnabled: true }
    ]
  });

  const [currentSection, setCurrentSection] = useState('dashboard');
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSendNotification = (title: string, message: string) => {
    // Simulate sending notification
    console.log('Sending notification:', { title, message, selectedUsers });
    setShowNotificationModal(false);
    setSelectedUsers([]);
  };

  const tabs = [
    'Genel Bakış',
    'Kullanıcılar',
    'Sorular',
    'Soru Kontrolü',
    'Sunucular',
    'Görevler',
    'Canlı Yayın',
    'Bildirimler',
    'Buton Düzenlemeleri',
    'Ayarlar'
  ];

  const menuItems = [
    { id: 'Genel Bakış', label: 'Genel Bakış', icon: Home },
    { id: 'Kullanıcılar', label: 'Kullanıcılar', icon: Users },
    { id: 'Sorular', label: 'Sorular', icon: MessageSquare },
    { id: 'Soru Kontrolü', label: 'Soru Kontrolü', icon: CheckSquare },
    { id: 'Sunucular', label: 'Sunucular', icon: User },
    { id: 'Görevler', label: 'Görevler', icon: Target },
    { id: 'Canlı Yayın', label: 'Canlı Yayın', icon: Play },
    { id: 'Bildirimler', label: 'Bildirimler', icon: Bell },
    { id: 'Buton Düzenlemeleri', label: 'Buton Düzenlemeleri', icon: Edit },
    { id: 'Ayarlar', label: 'Ayarlar', icon: Settings }
  ];

  // Paneldeki yayın durumu uygulamanın genel yayın durumuna aktarılır (kullanıcılar yarışmaya buna göre girer)
  React.useEffect(() => {
    if (liveStreamState.isLive !== isLiveActive) onToggleLive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveStreamState.isLive]);

  // Countdown effect
  React.useEffect(() => {
    if (liveStreamState.isCountingDown && liveStreamState.countdown > 0) {
      const timer = setTimeout(() => {
        setLiveStreamState(prev => ({ ...prev, countdown: prev.countdown - 1 }));
      }, 1000);
      return () => clearTimeout(timer);
    } else if (liveStreamState.countdown === 0 && liveStreamState.isCountingDown) {
      setLiveStreamState(prev => ({ ...prev, isCountingDown: false, isLive: true }));
    }
  }, [liveStreamState.countdown, liveStreamState.isCountingDown]);

  const handleAddHost = () => {
    if (newHost.userId && newHost.password) {
      const host = {
        id: Math.random().toString(36).substr(2, 9),
        ...newHost,
        isActive: true,
        isOnline: false
      };
      onUpdateHosts([...hosts, host]);
      setNewHost({
        userId: '',
        name: '',
        username: '',
        password: '',
        canPublishQuestions: true,
        socialLinks: { instagram: '', youtube: '', twitter: '', website: '' }
      });
      setShowAddHost(false);
    }
  };

  const handleSendNotificationForm = () => {
    // Bildirim gönderme işlemi
    alert(`Bildirim gönderildi: ${notificationForm.title}`);
    setNotificationForm({
      targetType: 'all',
      selectedCity: '',
      selectedAgeGroup: '',
      selectedGender: '',
      searchTerm: '',
      selectedUsers: [],
      title: '',
      message: ''
    });
  };

  const stopLiveStream = () => {
    setLiveStreamState(prev => ({ ...prev, isLive: false, isCountingDown: false, countdown: 30 }));
  };

  const handleStartLiveStream = () => {
    setLiveStreamState(prev => ({ ...prev, isCountingDown: true, countdown: 30 }));
    
    // Tüm kullanıcılara bildirim gönder
    const notification = {
      title: 'Yarışma Başlıyor!',
      message: 'Canlı yarışma 30 saniye sonra başlayacak. Hazır olun!',
      timestamp: new Date().toISOString()
    };
    
    // Countdown timer
    const timer = setInterval(() => {
      setLiveStreamState(prev => {
        if (prev.countdown <= 1) {
          clearInterval(timer);
          return { ...prev, isCountingDown: false, isLive: true, countdown: 0 };
        }
        return { ...prev, countdown: prev.countdown - 1 };
      });
    }, 1000);
  };

  const toggleHostAudio = (hostId: string) => {
    setLiveStreamState(prev => ({
      ...prev,
      hosts: prev.hosts.map(host => 
        host.id === hostId ? { ...host, audioEnabled: !host.audioEnabled } : host
      )
    }));
  };

  const toggleHostVideo = (hostId: string) => {
    setLiveStreamState(prev => ({
      ...prev,
      hosts: prev.hosts.map(host => 
        host.id === hostId ? { ...host, videoEnabled: !host.videoEnabled } : host
      )
    }));
  };

  const renderContent = () => {
    switch (currentSection) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Toplam Kullanıcı</p>
                    <p className="text-2xl font-bold text-gray-900">{users.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Aktif Kullanıcı</p>
                    <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.isVerified).length}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Toplam Soru</p>
                    <p className="text-2xl font-bold text-gray-900">{questions.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Aktif Görev</p>
                    <p className="text-2xl font-bold text-gray-900">{tasks.length}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Son Kayıt Olan Kullanıcılar</h3>
                <div className="space-y-3">
                  {users.slice(-5).reverse().map(user => (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-800">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        user.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {user.isVerified ? 'Aktif' : 'Beklemede'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Sistem Durumu</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Canlı Yayın</span>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      isLiveActive ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {isLiveActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Soru Yayınlama</span>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      adminSettings.questionPublishingEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {adminSettings.questionPublishingEnabled ? 'Açık' : 'Kapalı'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Aktif Sunucu</span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {hosts.filter(h => h.isActive).length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'users':
        return (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-800">Kullanıcı Yönetimi</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad Soyad</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">E-posta</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Şehir</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Davet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{user.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {user.city}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          user.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {user.isVerified ? 'Aktif' : 'Beklemede'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {user.referralCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      
      case 'questions':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">Soru Kontrolü</h3>
                <button className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600">
                  Yeni Soru Ekle
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Soru</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doğru Cevap</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Süre</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {questions.map(question => (
                      <tr key={question.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{question.text}</div>
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {question.options[question.correctAnswer]}
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {question.timeLimit}s
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            question.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {question.isPublished ? 'Yayınlandı' : 'Beklemede'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button className="text-orange-600 hover:text-orange-800 mr-2">
                            Düzenle
                          </button>
                          <button className="text-red-600 hover:text-red-800">
                            Sil
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      
      case 'tasks':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">Görev Yönetimi</h3>
                <button className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600">
                  Yeni Görev Ekle
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Görev</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tür</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Son Tarih</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {tasks.map(task => (
                      <tr key={task.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{task.title}</div>
                          <div className="text-sm text-gray-500">{task.description}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            task.type === 'external' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {task.type === 'external' ? 'Dış Görev' : 'Uygulama İçi'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {task.deadline}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            task.approvalStatus === 'approved' ? 'bg-green-100 text-green-800' :
                            task.approvalStatus === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {task.approvalStatus === 'approved' ? 'Onaylandı' :
                             task.approvalStatus === 'rejected' ? 'Reddedildi' : 'Beklemede'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button className="text-orange-600 hover:text-orange-800 mr-2">
                            Düzenle
                          </button>
                          <button className="text-red-600 hover:text-red-800">
                            Sil
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      
      case 'hosts':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">Sunucu Yönetimi</h3>
                <button className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600">
                  Yeni Sunucu Ekle
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kullanıcı Adı</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Yetki</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {hosts.map(host => (
                      <tr key={host.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{host.name}</div>
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {host.username}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            host.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {host.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            host.canPublishQuestions ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {host.canPublishQuestions ? 'Soru Yayınlayabilir' : 'Sadece Sunucu'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button className="text-orange-600 hover:text-orange-800 mr-2">
                            Düzenle
                          </button>
                          <button className="text-red-600 hover:text-red-800">
                            Sil
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      
      case 'live':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Canlı Yayın Kontrolü</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-medium text-gray-700">Yayın Durumu</span>
                    <button
                      onClick={onToggleLive}
                      className={`px-4 py-2 rounded-lg font-medium ${
                        isLiveActive 
                          ? 'bg-red-500 text-white hover:bg-red-600' 
                          : 'bg-green-500 text-white hover:bg-green-600'
                      }`}
                    >
                      {isLiveActive ? 'Yayını Durdur' : 'Yayını Başlat'}
                    </button>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <div className="flex items-center mb-2">
                      <div className={`w-3 h-3 rounded-full mr-2 ${
                        isLiveActive ? 'bg-red-500 animate-pulse' : 'bg-gray-400'
                      }`}></div>
                      <span className="font-medium">
                        {isLiveActive ? 'CANLI YAYINDA' : 'YAYIN KAPALI'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {isLiveActive 
                        ? 'Kullanıcılar yarışmaya katılabilir' 
                        : 'Yayın başlatıldığında kullanıcılar katılabilecek'
                      }
                    </p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Yayın İstatistikleri</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Aktif İzleyici:</span>
                      <span className="font-medium">{isLiveActive ? '1,247' : '0'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Katılımcı:</span>
                      <span className="font-medium">{isLiveActive ? '856' : '0'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Yayın Süresi:</span>
                      <span className="font-medium">{isLiveActive ? '15:32' : '00:00'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'notifications':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">Bildirim Gönder</h3>
                <button
                  onClick={() => setShowNotificationModal(true)}
                  className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
                >
                  Yeni Bildirim
                </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-700 mb-3">Hızlı Bildirimler</h4>
                  <div className="space-y-2">
                    <button className="w-full text-left p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                      <div className="font-medium text-blue-800">Yarışma Başlıyor</div>
                      <div className="text-sm text-blue-600">5 dakika sonra canlı yayın başlayacak</div>
                    </button>
                    <button className="w-full text-left p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                      <div className="font-medium text-green-800">Yeni Görev</div>
                      <div className="text-sm text-green-600">Sosyal sorumluluk görevi eklendi</div>
                    </button>
                    <button className="w-full text-left p-3 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
                      <div className="font-medium text-orange-800">Büyük Ödül</div>
                      <div className="text-sm text-orange-600">Yarınki ödül 100.000 TL!</div>
                    </button>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-3">Son Gönderilen Bildirimler</h4>
                  <div className="space-y-2">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-medium text-gray-800">Yarışma Hatırlatması</div>
                      <div className="text-sm text-gray-600">2 saat önce • 1,234 kullanıcı</div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-medium text-gray-800">Yeni Özellik</div>
                      <div className="text-sm text-gray-600">1 gün önce • 2,456 kullanıcı</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'settings':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Sistem Ayarları</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Yarışma Şifresi
                  </label>
                  <input
                    type="text"
                    value={adminSettings.contestPassword}
                    onChange={(e) => onUpdateSettings({...adminSettings, contestPassword: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Yarınki Ödül
                  </label>
                  <input
                    type="text"
                    value={adminSettings.tomorrowPrize}
                    onChange={(e) => onUpdateSettings({...adminSettings, tomorrowPrize: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Davet Mesajı Şablonu
                  </label>
                  <textarea
                    value={adminSettings.inviteMessage}
                    onChange={(e) => onUpdateSettings({...adminSettings, inviteMessage: e.target.value})}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {'{REFERRAL_CODE}'} otomatik olarak kullanıcının davet kodu ile değiştirilir
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Yarınki Sunucular
                  </label>
                  <div className="space-y-2">
                    {adminSettings.tomorrowHosts.map((host, index) => (
                      <div key={index} className="flex space-x-2">
                        <input
                          type="text"
                          value={host.name}
                          onChange={(e) => {
                            const newHosts = [...adminSettings.tomorrowHosts];
                            newHosts[index] = {...host, name: e.target.value};
                            onUpdateSettings({...adminSettings, tomorrowHosts: newHosts});
                          }}
                          placeholder="Sunucu Adı"
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                        />
                        <input
                          type="url"
                          value={host.link}
                          onChange={(e) => {
                            const newHosts = [...adminSettings.tomorrowHosts];
                            newHosts[index] = {...host, link: e.target.value};
                            onUpdateSettings({...adminSettings, tomorrowHosts: newHosts});
                          }}
                          placeholder="Sosyal Medya Linki"
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Soru Yayınlama
                    </label>
                    <p className="text-xs text-gray-500">Sunucuların soru yayınlamasına izin ver</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({
                      ...adminSettings, 
                      questionPublishingEnabled: !adminSettings.questionPublishingEnabled
                    })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      adminSettings.questionPublishingEnabled ? 'bg-orange-500' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        adminSettings.questionPublishingEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                <div className="pt-4 border-t border-gray-200">
                  <button className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
                    Ayarları Kaydet
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="text-center py-12">
            <div className="text-gray-500">İçerik bulunamadı</div>
          </div>
        );
    }
  };

  const renderOriginalContent = () => {
    switch (activeTab) {
      case 'Genel Bakış':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Genel Bakış</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-700">Toplam Kullanıcı</h3>
                  <Users className="w-6 h-6 text-blue-500" />
                </div>
                <div className="text-3xl font-bold text-gray-800">{users.length}</div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-700">Aktif Görevler</h3>
                  <CheckSquare className="w-6 h-6 text-green-500" />
                </div>
                <div className="text-3xl font-bold text-gray-800">{tasks.length}</div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-700">Aktif Sunucular</h3>
                  <Users className="w-6 h-6 text-purple-500" />
                </div>
                <div className="text-3xl font-bold text-gray-800">{hosts.filter(h => h.isActive).length}</div>
                <div className="text-sm text-gray-500">Online: {hosts.filter(h => h.isOnline).length}</div>
              </div>
            </div>
          </div>
        );

      case 'Kullanıcılar':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Kullanıcı Yönetimi</h2>
            
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">İsim</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Şehir</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map(user => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{user.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{user.email}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{user.city}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {user.isVerified ? 'Doğrulanmış' : 'Beklemede'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'Sorular':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Soru Yönetimi</h2>
              <button className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors">
                Yeni Soru Ekle
              </button>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Soru</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doğru Cevap</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Süre</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {questions.map(question => (
                      <tr key={question.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{question.text}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{question.options[question.correctAnswer]}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{question.timeLimit}s</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            question.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {question.isPublished ? 'Yayında' : 'Taslak'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'Soru Kontrolü':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Canlı Soru Kontrolü</h2>
            
            {/* Question Publishing Control */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Soru Yayınlama Kontrolü</h3>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={adminSettings.questionPublishingEnabled}
                      onChange={(e) => onUpdateSettings({...adminSettings, questionPublishingEnabled: e.target.checked})}
                      className="mr-2"
                    />
                    Soru Yayınlamaya İzin Ver
                  </label>
                  <p className="text-sm text-gray-500 mt-1">
                    Bu seçenek kapalıyken sunucular soru yayınlayamaz
                  </p>
                </div>
              </div>
            </div>

            {/* Live Question Queue */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Canlı Soru Kuyruğu</h3>
              <div className="space-y-4">
                {questions.filter(q => !q.isPublished).map(question => (
                  <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-medium text-gray-800">{question.text}</h4>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            const updatedQuestions = questions.map(q => 
                              q.id === question.id ? {...q, isPublished: true} : q
                            );
                            onUpdateQuestions(updatedQuestions);
                          }}
                          className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                        >
                          Yayınla
                        </button>
                        <button className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">
                          Reddet
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      {question.options.map((option, index) => (
                        <div key={index} className={`p-2 rounded text-sm ${
                          index === question.correctAnswer ? 'bg-green-100 text-green-800' : 'bg-gray-100'
                        }`}>
                          {String.fromCharCode(65 + index)}. {option}
                        </div>
                      ))}
                    </div>
                    <div className="text-xs text-gray-500">
                      Süre: {question.timeLimit} saniye | Doğru cevap: {String.fromCharCode(65 + question.correctAnswer)}
                    </div>
                  </div>
                ))}
                {questions.filter(q => !q.isPublished).length === 0 && (
                  <p className="text-gray-500 text-center py-4">Bekleyen soru bulunmuyor</p>
                )}
              </div>
            </div>

            {/* Published Questions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Yayınlanan Sorular</h3>
              <div className="space-y-3">
                {questions.filter(q => q.isPublished).map(question => (
                  <div key={question.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-gray-800">{question.text}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Doğru cevap: {question.options[question.correctAnswer]}
                        </p>
                      </div>
                      <span className="bg-green-500 text-white px-2 py-1 rounded text-xs">
                        Yayında
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'Sunucular':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Sunucu Yönetimi</h2>
              <button
                onClick={() => setShowAddHost(true)}
                className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
              >
                Yeni Sunucu Ekle
              </button>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">İsim</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kullanıcı Adı</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sosyal Medya</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Yetki</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {hosts.map(host => (
                      <tr key={host.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{host.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{host.username}</td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex space-x-2">
                            {host.socialLinks?.instagram && (
                              <a href={host.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-500 hover:text-pink-600">
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                            {host.socialLinks?.youtube && (
                              <a href={host.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="text-red-500 hover:text-red-600">
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            host.canPublishQuestions ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {host.canPublishQuestions ? 'Soru Yayınlayabilir' : 'Sadece Sunucu'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            host.isOnline ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {host.isOnline ? 'Online' : 'Offline'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex space-x-2">
                            <button className="text-blue-500 hover:text-blue-600">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button className="text-red-500 hover:text-red-600">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Add Host Modal */}
            {showAddHost && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl p-6 w-full max-w-md">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Yeni Sunucu Ekle</h3>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Kullanıcı ID"
                      value={newHost.userId}
                      onChange={(e) => setNewHost({...newHost, userId: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="İsim"
                      value={newHost.name}
                      onChange={(e) => setNewHost({...newHost, name: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Kullanıcı Adı"
                      value={newHost.username}
                      onChange={(e) => setNewHost({...newHost, username: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                    <input
                      type="password"
                      placeholder="Şifre"
                      value={newHost.password}
                      onChange={(e) => setNewHost({...newHost, password: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={newHost.canPublishQuestions}
                        onChange={(e) => setNewHost({...newHost, canPublishQuestions: e.target.checked})}
                        className="mr-2"
                      />
                      Soru yayınlayabilir
                    </label>
                    <div className="flex space-x-2">
                      <button
                        onClick={handleAddHost}
                        className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600"
                      >
                        Ekle
                      </button>
                      <button
                        onClick={() => setShowAddHost(false)}
                        className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                      >
                        İptal
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'Görevler':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Görev Yönetimi</h2>
              <button className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors">
                Yeni Görev Ekle
              </button>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Görev</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ödül</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tamamlayan</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {tasks.map(task => (
                      <tr key={task.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{task.title}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{task.reward} puan</td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {users.filter(u => u.completedTasks?.includes(task.id)).length} kişi
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            task.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {task.isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'Canlı Yayın':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Canlı Yayın Kontrolü</h2>
            
            {/* Live Stream Status */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">Yayın Durumu</h3>
                  <p className="text-sm text-gray-600">
                    {liveStreamState.isLive ? 'Canlı yayın aktif' : 
                     liveStreamState.isCountingDown ? `Yayın ${liveStreamState.countdown} saniye sonra başlayacak` : 
                     'Yayın kapalı'}
                  </p>
                </div>
                <div className="flex space-x-3">
                  {!liveStreamState.isLive && !liveStreamState.isCountingDown && (
                    <button
                      onClick={handleStartLiveStream}
                      className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 flex items-center space-x-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>Yayını Başlat</span>
                    </button>
                  )}
                  {(liveStreamState.isLive || liveStreamState.isCountingDown) && (
                    <button
                      onClick={stopLiveStream}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 flex items-center space-x-2"
                    >
                      <Pause className="w-4 h-4" />
                      <span>Yayını Durdur</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Countdown Display */}
              {liveStreamState.isCountingDown && (
                <div className="text-center py-8">
                  <div className="text-6xl font-bold text-orange-500 mb-4">
                    {liveStreamState.countdown}
                  </div>
                  <p className="text-lg text-gray-600">Yayın başlıyor...</p>
                </div>
              )}

              {/* Live Indicator */}
              {liveStreamState.isLive && (
                <div className="text-center py-4">
                  <div className="inline-flex items-center space-x-2 bg-red-500 text-white px-4 py-2 rounded-full">
                    <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                    <span className="font-bold">CANLI</span>
                  </div>
                </div>
              )}
            </div>

            {/* Host Controls */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Sunucu Kontrolleri</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {liveStreamState.hosts.map(host => (
                  <div key={host.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-800">{host.name}</h4>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => toggleHostAudio(host.id)}
                          className={`p-2 rounded-lg ${
                            host.audioEnabled ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                          }`}
                        >
                          {host.audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => toggleHostVideo(host.id)}
                          className={`p-2 rounded-lg ${
                            host.videoEnabled ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                          }`}
                        >
                          {host.videoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      Ses: {host.audioEnabled ? 'Açık' : 'Kapalı'} | 
                      Video: {host.videoEnabled ? 'Açık' : 'Kapalı'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stream Settings */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Yayın Ayarları</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Yayın Kalitesi
                  </label>
                  <select className="w-full p-3 border border-gray-300 rounded-lg">
                    <option>1080p (Yüksek)</option>
                    <option>720p (Orta)</option>
                    <option>480p (Düşük)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maksimum İzleyici
                  </label>
                  <input
                    type="number"
                    defaultValue="1000"
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'Bildirimler':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Bildirim Yönetimi</h2>
            
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Yeni Bildirim Gönder</h3>
              
              <div className="space-y-4">
                {/* Target Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hedef Kitle
                  </label>
                  <select
                    value={notificationForm.targetType}
                    onChange={(e) => setNotificationForm({...notificationForm, targetType: e.target.value as any})}
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  >
                    <option value="all">Tüm Kullanıcılar</option>
                    <option value="city">Şehir Bazında</option>
                    <option value="age">Yaş Grubu</option>
                    <option value="gender">Cinsiyet</option>
                    <option value="individual">Bireysel</option>
                  </select>
                </div>

                {/* Conditional Filters */}
                {notificationForm.targetType === 'city' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Şehir Seçin
                    </label>
                    <select
                      value={notificationForm.selectedCity}
                      onChange={(e) => setNotificationForm({...notificationForm, selectedCity: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    >
                      <option value="">Şehir seçin...</option>
                      {Array.from(new Set(users.map(u => u.city))).map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                )}

                {notificationForm.targetType === 'individual' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kullanıcı Ara
                    </label>
                    <input
                      type="text"
                      placeholder="İsim veya email ile ara..."
                      value={notificationForm.searchTerm}
                      onChange={(e) => setNotificationForm({...notificationForm, searchTerm: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                    {notificationForm.searchTerm && (
                      <div className="mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg">
                        {users
                          .filter(u => 
                            u.name.toLowerCase().includes(notificationForm.searchTerm.toLowerCase()) ||
                            u.email.toLowerCase().includes(notificationForm.searchTerm.toLowerCase())
                          )
                          .map(user => (
                            <div
                              key={user.id}
                              onClick={() => {
                                const isSelected = notificationForm.selectedUsers.includes(user.id);
                                setNotificationForm({
                                  ...notificationForm,
                                  selectedUsers: isSelected
                                    ? notificationForm.selectedUsers.filter(id => id !== user.id)
                                    : [...notificationForm.selectedUsers, user.id]
                                });
                              }}
                              className={`p-3 cursor-pointer hover:bg-gray-50 ${
                                notificationForm.selectedUsers.includes(user.id) ? 'bg-blue-50' : ''
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="font-medium">{user.name}</div>
                                  <div className="text-sm text-gray-500">{user.email}</div>
                                </div>
                                {notificationForm.selectedUsers.includes(user.id) && (
                                  <CheckCircle className="w-5 h-5 text-blue-500" />
                                )}
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Notification Content */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Başlık
                  </label>
                  <input
                    type="text"
                    value={notificationForm.title}
                    onChange={(e) => setNotificationForm({...notificationForm, title: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg"
                    placeholder="Bildirim başlığı..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mesaj
                  </label>
                  <textarea
                    value={notificationForm.message}
                    onChange={(e) => setNotificationForm({...notificationForm, message: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg h-32"
                    placeholder="Bildirim mesajı..."
                  />
                </div>

                <button
                  onClick={handleSendNotificationForm}
                  disabled={!notificationForm.title || !notificationForm.message}
                  className="w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Bildirim Gönder
                </button>
              </div>
            </div>

            {/* Notification History */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Bildirim Geçmişi</h3>
              <div className="space-y-3">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-800">Yarışma Başlıyor!</h4>
                    <span className="text-xs text-gray-500">2 saat önce</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Canlı yarışma 30 saniye sonra başlayacak. Hazır olun!
                  </p>
                  <div className="text-xs text-gray-500">
                    Gönderildi: Tüm kullanıcılar (1,234 kişi)
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'Buton Düzenlemeleri':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Buton Düzenlemeleri</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Button Selection */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Buton Seçimi</h3>
                <div className="space-y-2">
                  {Object.entries(buttonSettings.buttons).map(([key, button]) => (
                    <button
                      key={key}
                      onClick={() => setButtonSettings({...buttonSettings, selectedButton: key})}
                      className={`w-full text-left p-3 rounded-lg border ${
                        buttonSettings.selectedButton === key
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {button.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Button Customization */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">
                  {buttonSettings.buttons[buttonSettings.selectedButton].name} Düzenle
                </h3>
                
                <div className="space-y-4">
                  {/* Background Color */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Arka Plan Rengi
                    </label>
                    <input
                      type="color"
                      value={buttonSettings.buttons[buttonSettings.selectedButton].bg}
                      onChange={(e) => setButtonSettings({
                        ...buttonSettings,
                        buttons: {
                          ...buttonSettings.buttons,
                          [buttonSettings.selectedButton]: {
                            ...buttonSettings.buttons[buttonSettings.selectedButton],
                            bg: e.target.value
                          }
                        }
                      })}
                      className="w-full h-12 rounded-lg border border-gray-300"
                    />
                  </div>

                  {/* Text Color */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Metin Rengi
                    </label>
                    <input
                      type="color"
                      value={buttonSettings.buttons[buttonSettings.selectedButton].text}
                      onChange={(e) => setButtonSettings({
                        ...buttonSettings,
                        buttons: {
                          ...buttonSettings.buttons,
                          [buttonSettings.selectedButton]: {
                            ...buttonSettings.buttons[buttonSettings.selectedButton],
                            text: e.target.value
                          }
                        }
                      })}
                      className="w-full h-12 rounded-lg border border-gray-300"
                    />
                  </div>

                  {/* Size */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Boyut
                    </label>
                    <select
                      value={buttonSettings.buttons[buttonSettings.selectedButton].size}
                      onChange={(e) => setButtonSettings({
                        ...buttonSettings,
                        buttons: {
                          ...buttonSettings.buttons,
                          [buttonSettings.selectedButton]: {
                            ...buttonSettings.buttons[buttonSettings.selectedButton],
                            size: e.target.value
                          }
                        }
                      })}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    >
                      <option value="small">Küçük</option>
                      <option value="medium">Orta</option>
                      <option value="large">Büyük</option>
                    </select>
                  </div>

                  {/* Bold */}
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={buttonSettings.buttons[buttonSettings.selectedButton].bold}
                        onChange={(e) => setButtonSettings({
                          ...buttonSettings,
                          buttons: {
                            ...buttonSettings.buttons,
                            [buttonSettings.selectedButton]: {
                              ...buttonSettings.buttons[buttonSettings.selectedButton],
                              bold: e.target.checked
                            }
                          }
                        })}
                        className="mr-2"
                      />
                      Kalın Yazı
                    </label>
                  </div>

                  {/* Preview */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Önizleme
                    </label>
                    <button
                      style={{
                        backgroundColor: buttonSettings.buttons[buttonSettings.selectedButton].bg,
                        color: buttonSettings.buttons[buttonSettings.selectedButton].text,
                        fontWeight: buttonSettings.buttons[buttonSettings.selectedButton].bold ? 'bold' : 'normal',
                        padding: buttonSettings.buttons[buttonSettings.selectedButton].size === 'large' ? '12px 24px' :
                                buttonSettings.buttons[buttonSettings.selectedButton].size === 'medium' ? '8px 16px' : '6px 12px',
                        fontSize: buttonSettings.buttons[buttonSettings.selectedButton].size === 'large' ? '18px' :
                                buttonSettings.buttons[buttonSettings.selectedButton].size === 'medium' ? '16px' : '14px'
                      }}
                      className="rounded-lg transition-all duration-200"
                    >
                      {buttonSettings.buttons[buttonSettings.selectedButton].name}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                onClick={() => {
                  onUpdateSettings({...adminSettings, buttonSettings});
                  alert('Buton ayarları kaydedildi!');
                }}
                className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600"
              >
                Değişiklikleri Kaydet
              </button>
            </div>
          </div>
        );

      case 'Ayarlar':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Sistem Ayarları</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* General Settings */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Genel Ayarlar</h3>
                <div className="space-y-4">
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={adminSettings.registrationEnabled}
                        onChange={(e) => onUpdateSettings({...adminSettings, registrationEnabled: e.target.checked})}
                        className="mr-2"
                      />
                      Yeni kayıtlara izin ver
                    </label>
                  </div>
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={adminSettings.maintenanceMode}
                        onChange={(e) => onUpdateSettings({...adminSettings, maintenanceMode: e.target.checked})}
                        className="mr-2"
                      />
                      Bakım modu
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Maksimum kullanıcı sayısı
                    </label>
                    <input
                      type="number"
                      value={adminSettings.maxUsers || 10000}
                      onChange={(e) => onUpdateSettings({...adminSettings, maxUsers: parseInt(e.target.value)})}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Quiz Settings */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Yarışma Ayarları</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Varsayılan soru süresi (saniye)
                    </label>
                    <input
                      type="number"
                      value={adminSettings.defaultQuestionTime || 30}
                      onChange={(e) => onUpdateSettings({...adminSettings, defaultQuestionTime: parseInt(e.target.value)})}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Maksimum katılımcı sayısı
                    </label>
                    <input
                      type="number"
                      value={adminSettings.maxParticipants || 1000}
                      onChange={(e) => onUpdateSettings({...adminSettings, maxParticipants: parseInt(e.target.value)})}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={adminSettings.autoStartQuiz}
                        onChange={(e) => onUpdateSettings({...adminSettings, autoStartQuiz: e.target.checked})}
                        className="mr-2"
                      />
                      Otomatik yarışma başlatma
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Güvenlik Ayarları</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Admin şifresi değiştir
                  </label>
                  <input
                    type="password"
                    placeholder="Yeni şifre"
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Şifreyi onayla
                  </label>
                  <input
                    type="password"
                    placeholder="Şifreyi tekrar girin"
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
              <button className="mt-4 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
                Şifreyi Güncelle
              </button>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                onClick={() => alert('Ayarlar kaydedildi!')}
                className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600"
              >
                Tüm Ayarları Kaydet
              </button>
            </div>
          </div>
        );

      default:
        return <div>Sayfa bulunamadı</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex w-full">
      <div className="flex flex-col lg:flex-row h-screen bg-gray-100">
        {/* Sidebar */}
        <div className={`bg-blue-800 text-white transition-all duration-300 ${
          isMobileMenuOpen 
            ? 'fixed inset-0 z-50 w-full h-full lg:relative lg:w-64 lg:h-auto' 
            : 'hidden lg:block lg:w-64'
        }`}>
          {/* Mobile Close Button */}
          <div className="lg:hidden flex justify-end p-4">
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-white hover:text-orange-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="p-4">
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Admin Panel</h1>
                <p className="text-blue-200 text-sm">{user.name}</p>
              </div>
            </div>
            
            <nav className="space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false); // Close mobile menu when item selected
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    activeTab === item.id
                      ? 'bg-orange-500 text-white'
                      : 'text-blue-200 hover:bg-blue-700 hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
          
          {/* Logout Button */}
          <div className="mt-auto p-4">
            <div className="flex space-x-2">
              <button
                onClick={onBackToUser}
                className="flex-1 bg-blue-700 hover:bg-blue-600 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kullanıcı</span>
              </button>
              <button
                onClick={onLogout}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2 text-sm"
              >
                <LogOut className="w-4 h-4" />
                <span>Çıkış</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
          {/* Header */}
          <div className="bg-white shadow-sm border-b px-4 lg:px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {/* Mobile Menu Button */}
                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="lg:hidden text-gray-600 hover:text-gray-800"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-bold text-gray-800">
                  {menuItems.find(item => item.id === activeTab)?.label}
                </h2>
              </div>
              <div className="flex items-center space-x-4">
                <div className={`px-3 py-1 rounded-full text-sm ${
                  isLiveActive ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {isLiveActive ? 'CANLI' : 'KAPALI'}
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-auto p-4 lg:p-6">
            {renderOriginalContent()}
          </div>
        </div>
        
        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </div>
    </div>
  );
};

export default AdminPanel;