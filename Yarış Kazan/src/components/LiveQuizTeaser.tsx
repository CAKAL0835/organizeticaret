import React from 'react';
import { Play, Users, Trophy, Clock } from 'lucide-react';

interface LiveQuizTeaserProps {
  isLive: boolean;
  streamUrl?: string;
  onJoinQuiz: () => void;
}

const LiveQuizTeaser: React.FC<LiveQuizTeaserProps> = ({ isLive, onJoinQuiz }) => {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 overflow-hidden">
      {isLive ? (
        <div className="relative">
          {/* Live Stream Preview */}
          <div className="w-full bg-black relative rounded-t-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
            {isLive ? (
              <iframe
                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1"
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center">
                <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                <div className="relative text-center text-white p-4">
                  <div className="text-4xl sm:text-6xl font-bold mb-2 sm:mb-4 animate-pulse">30</div>
                  <div className="text-lg sm:text-xl font-semibold">Yarışma Başlıyor...</div>
                  <div className="text-sm sm:text-base opacity-80 mt-1 sm:mt-2">Hazır olun!</div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-2 bg-white bg-opacity-30">
                  <div 
                    className="h-full bg-white transition-all duration-1000"
                    style={{ width: '50%' }}
                  ></div>
                </div>
              </div>
            )}
            {isLive && (
              <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-2 rounded-full text-sm font-medium flex items-center">
                <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                CANLI YAYINDA
              </div>
            )}
            {isLive && (
              <div className="absolute top-4 right-4 bg-black/50 text-white px-2 py-2 rounded-lg text-xs">
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4" />
                  <span>1,247 katılımcı</span>
                </div>
              </div>
            )}
          </div>
          
          {/* Join Button */}
          <div className="p-3">
            <button
              onClick={onJoinQuiz}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-lg font-bold text-lg transition-colors flex items-center justify-center space-x-2 animate-pulse-glow"
            >
              <Play className="w-6 h-6" />
              <span>YARIŞMAYA KATIL</span>
            </button>
            <p className="text-white/70 text-center text-sm mt-2">
              Canlı yayın devam ediyor! Hemen katıl ve büyük ödülleri kazan!
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 text-center">
          <div className="w-16 h-16 bg-gray-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Yarışma Başlamadı</h3>
          <p className="text-white/70 mb-4 text-base">
            Canlı yarışma henüz başlamadı. Başladığında buradan katılabilirsiniz.
          </p>
          <div className="flex items-center justify-center space-x-4 text-white/60">
            <div className="flex items-center">
              <Trophy className="w-4 h-4 mr-1" />
              <span>Büyük Ödüller</span>
            </div>
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-1" />
              <span>Binlerce Katılımcı</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveQuizTeaser;