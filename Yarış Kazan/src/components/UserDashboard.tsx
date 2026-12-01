import React, { useState, useEffect } from 'react';
import { Trophy, Users, Gift, Share2, Copy, User, Settings, Home, Bell, Calendar, Award, Target, CheckCircle } from 'lucide-react';
import PromoSlider from './PromoSlider';
import LiveQuizTeaser from './LiveQuizTeaser';
import UserProfile from './UserProfile';
import MarketModal from './MarketModal';
import { UserData, Task, Product, Order } from '../App';

interface AdminSettings {
  inviteMessage: string;
  tomorrowPrize: string;
  tomorrowHosts: string[];
  liveStreamUrl: string;
  isLiveActive: boolean;
}

interface UserDashboardProps {
  user: UserData;
  tasks: Task[];
  products: Product[];
  orders: Order[];
  onCreateOrder: (order: Order) => void;
  adminSettings: AdminSettings;
  onAdminAccess: () => void;
  onLogout: () => void;
  onJoinQuiz: () => void;
  isLiveActive: boolean;
  adminAuthenticated: boolean;
}

const UserDashboard: React.FC<UserDashboardProps> = ({
  user,
  tasks,
  products,
  orders,
  onCreateOrder,
  adminSettings,
  onAdminAccess,
  onLogout,
  onJoinQuiz,
  isLiveActive,
  adminAuthenticated
}) => {
  const [showProfile, setShowProfile] = useState(false);
  const [showMarket, setShowMarket] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(user.referralCode);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Kopyalama başarısız:', err);
    }
  };

  const handleShare = async () => {
    const shareText = `${adminSettings.inviteMessage}\n\nDavet Kodum: ${user.referralCode}\n\nHemen katıl: https://yariskazan.com/ref/${user.referralCode}`;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Yarış Kazan\'a Katıl!',
          text: shareText,
          url: `https://yariskazan.com/ref/${user.referralCode}`
        });
      } else {
        // Fallback to WhatsApp
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
        window.open(whatsappUrl, '_blank');
      }
    } catch (error) {
      // If sharing fails, open WhatsApp as fallback
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
      window.open(whatsappUrl, '_blank');
    }
  };

  if (showProfile) {
    return (
      <UserProfile
        user={user}
        onBack={() => setShowProfile(false)}
        tasks={tasks}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 w-full">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20 px-2 sm:px-4 py-3 sm:py-4">
        <div className="w-full max-w-none">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-white">Yarış Kazan</h1>
                <p className="text-blue-200 text-xs sm:text-sm">Hoş geldin, {user.name}!</p>
              </div>
            </div>
            <div className="flex items-center space-x-1 sm:space-x-2 flex-wrap">
              <button
                onClick={() => setShowProfile(true)}
                className="flex items-center space-x-1 sm:space-x-2 bg-white/20 hover:bg-white/30 text-white px-2 sm:px-4 py-2 rounded-lg transition-colors text-xs sm:text-sm"
              >
                <User className="w-4 h-4" />
                <span>Profil</span>
              </button>
              <button
                onClick={() => setShowMarket(true)}
                className="flex items-center space-x-1 sm:space-x-2 bg-green-500 hover:bg-green-600 text-white px-2 sm:px-4 py-2 rounded-lg transition-colors text-xs sm:text-sm"
              >
                <Gift className="w-4 h-4" />
                <span>Market</span>
              </button>
              {adminAuthenticated && (
                <button
                  onClick={onAdminAccess}
                  className="flex items-center space-x-1 sm:space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-2 sm:px-4 py-2 rounded-lg transition-colors text-xs sm:text-sm"
                >
                  <Settings className="w-4 h-4" />
                  <span>Admin Panel</span>
                </button>
              )}
              <button
                onClick={onLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-2 sm:px-4 py-2 rounded-lg transition-colors text-xs sm:text-sm"
              >
                Çıkış
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tomorrow's Info Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-2 sm:px-4 py-2 sm:py-3">
        <div className="w-full px-2 sm:px-4 py-2 sm:py-3">
          {/* Hosts Section */}
          <div className="mb-2 sm:mb-3">
            <div className="text-center">
              <span className="font-semibold text-lg sm:text-xl">Yarınki Sunucular:</span>
              <div className="grid grid-cols-2 gap-1 sm:gap-2 mt-1 sm:mt-2">
                {adminSettings.tomorrowHosts.slice(0, 4).map((host, index) => (
                  <a 
                    key={index} 
                    href={host.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-white/20 px-2 py-1 rounded text-sm sm:text-base text-center font-medium hover:bg-white/30 transition-colors cursor-pointer"
                  >
                    {host.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
          {/* Prize Section */}
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2">
              <Gift className="w-5 h-5" />
              <span className="font-bold text-lg sm:text-xl">Yarınki Ödül: {adminSettings.tomorrowPrize}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-2 sm:px-4 py-4 sm:py-6 max-w-none">
        {/* Live Quiz Section */}
        <div className="mb-3 sm:mb-4">
          <LiveQuizTeaser
            isLive={isLiveActive}
            streamUrl={adminSettings.liveStreamUrl}
            onJoinQuiz={onJoinQuiz}
          />
        </div>

        {/* Promo Slider */}
        <div className="mb-3 sm:mb-4">
          <PromoSlider />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-white/70 text-sm">Tamamlanan Görevler</p>
                <p className="text-2xl font-bold text-white">{tasks.filter(t => t.isCompleted).length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-white/70 text-sm">Toplam Kazanç</p>
                <p className="text-2xl font-bold text-white">₺0</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-white/70 text-sm">Katıldığı Yarışmalar</p>
                <p className="text-2xl font-bold text-white">{user.joinedContests.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Referral Section */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/20 mb-4">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <Share2 className="w-5 h-5 mr-2" />
            Arkadaşlarını Davet Et
          </h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="flex-1 bg-white/20 rounded-lg p-3">
                <p className="text-white/70 text-sm mb-1">Davet Kodun:</p>
                <p className="text-white font-mono text-base sm:text-lg">{user.referralCode}</p>
              </div>
              <button
                onClick={handleCopyCode}
                className={`px-4 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                  copySuccess 
                    ? 'bg-green-500 text-white' 
                    : 'bg-orange-500 hover:bg-orange-600 text-white'
                }`}
              >
                <Copy className="w-4 h-4 sm:mr-2" />
                <span>{copySuccess ? 'Kopyalandı!' : 'Kopyala'}</span>
              </button>
            </div>
            <button
              onClick={handleShare}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
            >
              <Share2 className="w-5 h-5" />
              <span>Arkadaşlarına Gönder</span>
            </button>
          </div>
        </div>

        {/* Active Tasks */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/20">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Aktif Görevler
          </h3>
          <div className="space-y-3">
            {tasks.filter(task => !task.isCompleted).map(task => (
              <div key={task.id} className="bg-white/10 rounded-lg p-4 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-white">{task.title}</h4>
                  <span className="bg-orange-500 text-white px-2 py-1 rounded text-sm">
                    ₺25
                  </span>
                </div>
                <p className="text-white/70 text-sm mb-2">{task.description}</p>
                <p className="text-white/50 text-xs">Son tarih: {task.deadline}</p>
              </div>
            ))}
            {tasks.filter(task => !task.isCompleted).length === 0 && (
              <p className="text-white/70 text-center py-4">Şu anda aktif görev bulunmuyor.</p>
            )}
          </div>
        </div>
      </div>

      {/* Market Modal */}
      {showMarket && (
        <MarketModal
          products={products.filter(p => p.isActive)}
          user={user}
          onClose={() => setShowMarket(false)}
          onCreateOrder={onCreateOrder}
        />
      )}
    </div>
  );
};

export default UserDashboard;