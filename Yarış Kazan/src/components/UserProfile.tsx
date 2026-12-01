import React from 'react';
import { ArrowLeft, User, Mail, Phone, MapPin, Users, CheckCircle, Clock, Trophy } from 'lucide-react';
import { UserData, Task } from '../App';

interface UserProfileProps {
  user: UserData;
  tasks: Task[];
  onBack: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, tasks, onBack }) => {
  const completedTasks = tasks.filter(task => task.isCompleted);
  const pendingTasks = tasks.filter(task => !task.isCompleted);
  
  // Mock referral data
  const referrals = [
    { 
      id: '1', 
      name: 'Ahmet Yılmaz', 
      joinDate: '2025-01-10', 
      isVerified: true,
      completedTasks: 3,
      joinedContests: ['Yarışma #1', 'Yarışma #3'],
      taskReports: [
        { title: 'Çevre Temizliği', completedDate: '2025-01-11', status: 'approved' },
        { title: 'Yaşlı Yardımı', completedDate: '2025-01-13', status: 'approved' }
      ]
    },
    { 
      id: '2', 
      name: 'Fatma Kaya', 
      joinDate: '2025-01-12', 
      isVerified: true,
      completedTasks: 1,
      joinedContests: ['Yarışma #2'],
      taskReports: [
        { title: 'Kitap Bağışı', completedDate: '2025-01-14', status: 'pending' }
      ]
    },
    { 
      id: '3', 
      name: 'Mehmet Demir', 
      joinDate: '2025-01-14', 
      isVerified: false,
      completedTasks: 0,
      joinedContests: [],
      taskReports: []
    }
  ];

  const userContests = [
    { id: '1', name: 'Yarışma #1', date: '2025-01-10', result: 'Elendi - 50. sıra', prize: '500 TL' },
    { id: '2', name: 'Yarışma #2', date: '2025-01-12', result: 'Finale kaldı', prize: 'Beklemede' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 w-full">
      {/* Header */}
      <div className="bg-blue-800/50 backdrop-blur-sm border-b border-blue-700 p-4">
        <div className="flex items-center">
          <button
            onClick={onBack}
            className="text-white hover:text-orange-300 transition-colors mr-4"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-white">Profil</h1>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* User Info */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center mb-6">
            <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mr-4">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">{user.name}</h2>
              <div className="flex items-center">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  user.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {user.isVerified ? 'Doğrulanmış' : 'Doğrulama Bekliyor'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-center text-gray-600">
              <Mail className="w-5 h-5 mr-3" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <Phone className="w-5 h-5 mr-3" />
              <span>{user.phone}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <MapPin className="w-5 h-5 mr-3" />
              <span>{user.city}</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-4 text-center shadow-lg">
            <div className="text-2xl font-bold text-orange-500">{user.referralCount}</div>
            <div className="text-gray-600 text-sm">Davet</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-lg">
            <div className="text-2xl font-bold text-green-500">{completedTasks.length}</div>
            <div className="text-gray-600 text-sm">Görev</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-lg">
            <div className="text-2xl font-bold text-blue-500">0</div>
            <div className="text-gray-600 text-sm">Kazanım</div>
          </div>
        </div>

        {/* Referral Code */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Davet Kodunuz</h3>
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <code className="text-xl font-mono font-bold text-orange-500">{user.referralCode}</code>
          </div>
        </div>

        {/* Invited Friends */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2 text-orange-500" />
            Davet Ettiklerim ({referrals.length})
          </h3>
          <div className="space-y-3">
            {referrals.map(referral => (
              <div key={referral.id} className="p-4 bg-gray-50 rounded-lg">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-medium text-gray-800">{referral.name}</div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      referral.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {referral.isVerified ? 'Aktif' : 'Beklemede'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500 mb-2">Katılım: {referral.joinDate}</div>
                  <div className="text-xs text-gray-600 space-y-1">
                    <div>Tamamlanan Görev: {referral.completedTasks}</div>
                    <div>Katıldığı Yarışma: {referral.joinedContests.length}</div>
                    {referral.joinedContests.length > 0 && (
                      <div className="text-blue-600">
                        {referral.joinedContests.join(', ')}
                      </div>
                    )}
                  </div>
                  {referral.taskReports.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <div className="text-xs font-medium text-gray-700 mb-1">Görev Raporları:</div>
                      {referral.taskReports.map((report, index) => (
                        <div key={index} className="text-xs text-gray-600 flex justify-between">
                          <span>{report.title}</span>
                          <span className={`${
                            report.status === 'approved' ? 'text-green-600' : 
                            report.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'
                          }`}>
                            {report.status === 'approved' ? 'Onaylandı' : 
                             report.status === 'rejected' ? 'Reddedildi' : 'Beklemede'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contest History */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Trophy className="w-5 h-5 mr-2 text-orange-500" />
            Katıldığım Yarışmalar ({userContests.length})
          </h3>
          <div className="space-y-3">
            {userContests.map(contest => (
              <div key={contest.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div className="font-medium text-gray-800">{contest.name}</div>
                  <div className="text-xs text-gray-500">{contest.date}</div>
                </div>
                <div className="text-sm text-gray-600 mb-1">{contest.result}</div>
                <div className="text-xs text-orange-600 font-medium">Ödül: {contest.prize}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Task Reports */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Trophy className="w-5 h-5 mr-2 text-orange-500" />
            Görev Raporlarım
          </h3>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Tamamlanan Görevler</h4>
              {completedTasks.length > 0 ? (
                <div className="space-y-2">
                  {completedTasks.map(task => (
                    <div key={task.id} className="flex items-center p-3 bg-green-50 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      <div className="flex-1">
                        <div className="font-medium text-gray-800">{task.title}</div>
                        <div className="text-sm text-gray-500">Tamamlandı: {task.deadline}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Henüz tamamlanmış görev yok</p>
              )}
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2">Bekleyen Görevler</h4>
              {pendingTasks.length > 0 ? (
                <div className="space-y-2">
                  {pendingTasks.map(task => (
                    <div key={task.id} className="flex items-center p-3 bg-yellow-50 rounded-lg">
                      <Clock className="w-5 h-5 text-yellow-500 mr-3" />
                      <div className="flex-1">
                        <div className="font-medium text-gray-800">{task.title}</div>
                        <div className="text-sm text-gray-500">Son tarih: {task.deadline}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Bekleyen görev yok</p>
              )}
            </div>
          </div>
        </div>

        {/* Legal Documents */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Yasal Belgeler</h3>
          <div className="space-y-2">
            <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="font-medium text-gray-800">Kullanım Koşulları</div>
              <div className="text-sm text-gray-500">Kabul edildi: Kayıt sırasında</div>
            </button>
            <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="font-medium text-gray-800">Gizlilik Politikası</div>
              <div className="text-sm text-gray-500">Kabul edildi: Kayıt sırasında</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;