import { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff,   
  MessageCircle, 
  AlertTriangle,
  CheckCircle,
  Settings,
  RotateCcw
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface VoiceAIProps {
  onNavigate?: (tab: string) => void;
  onTextInput?: (text: string) => void;
  mode?: 'navigation' | 'writing';
  isWritingMode?: boolean;
}

interface VoiceCommand {
  command: string;
  action: string;
  description: string;
}

export default function VoiceAI({ 
  onNavigate, 
  onTextInput, 
  mode = 'navigation' 
}: VoiceAIProps) {
  const { language } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [showCommands, setShowCommands] = useState(false);
  const [lastCommand, setLastCommand] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<any>(null);

  // Voice commands for navigation
  const navigationCommands: VoiceCommand[] = [
    { command: 'ana sayfa', action: 'dashboard', description: 'Ana sayfaya git' },
    { command: 'dashboard', action: 'dashboard', description: 'Dashboard\'a git' },
    { command: 'aile', action: 'family', description: 'Aile paneline git' },
    { command: 'arkadaş', action: 'friends', description: 'Arkadaşlar paneline git' },
    { command: 'mektup', action: 'messages', description: 'Mektuplar paneline git' },
    { command: 'video', action: 'videos', description: 'Videolar paneline git' },
    { command: 'günlük', action: 'diary', description: 'Günlük paneline git' },
    { command: 'zamanlama', action: 'scheduled', description: 'Zamanlanmış mesajlar paneline git' },
    { command: 'profil', action: 'profile', description: 'Profil paneline git' },
    { command: 'abonelik', action: 'subscription', description: 'Abonelik paneline git' },
    { command: 'fırsat', action: 'opportunities', description: 'Fırsatlar paneline git' },
    { command: 'ayarlar', action: 'settings', description: 'Ayarlar paneline git' },
    { command: 'iletişim', action: 'contact', description: 'İletişim paneline git' }
  ];

  useEffect(() => {
    // Check if speech recognition is supported
    const w = window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any };
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    const SpeechSynthesis = window.speechSynthesis;
    
    if (SpeechRecognition && SpeechSynthesis) {
      setIsSupported(true);
      
      // Initialize speech recognition
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = mode === 'writing';
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = language === 'tr' ? 'tr-TR' : 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          const confidence = event.results[i][0].confidence;
          
          setConfidence(confidence);
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        setTranscript(finalTranscript || interimTranscript);

        if (finalTranscript) {
          if (mode === 'navigation') {
            handleVoiceCommand(finalTranscript.toLowerCase().trim());
          } else if (mode === 'writing' && onTextInput) {
            onTextInput(finalTranscript);
          }
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        speak('Ses tanıma hatası oluştu. Lütfen tekrar deneyin.');
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      // Initialize speech synthesis
      synthRef.current = SpeechSynthesis;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, [language, mode]);

  const speak = (text: string) => {
    if (!synthRef.current) return;
    
    synthRef.current.cancel();
    setIsSpeaking(true);
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'tr' ? 'tr-TR' : 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    
    synthRef.current.speak(utterance);
  };

  const startListening = () => {
    if (!recognitionRef.current || isListening) return;
    
    setIsListening(true);
    setTranscript('');
    recognitionRef.current.start();
    
    if (mode === 'navigation') {
      speak('Hangi sayfaya gitmek istiyorsunuz?');
    } else {
      speak('Yazmaya başlayabilirsiniz.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const handleVoiceCommand = (command: string) => {
    const matchedCommand = navigationCommands.find(cmd => 
      command.includes(cmd.command) || 
      cmd.command.includes(command)
    );

    if (matchedCommand && onNavigate) {
      setLastCommand(matchedCommand.description);
      speak(`${matchedCommand.description} sayfasına yönlendiriliyor.`);
      setTimeout(() => {
        onNavigate(matchedCommand.action);
      }, 1000);
    } else {
      speak('Komut anlaşılamadı. Lütfen tekrar deneyin veya komut listesini kontrol edin.');
    }
  };

  const showSaveWarning = () => {
    setShowWarning(true);
  };

  const handleSaveWithWarning = (onConfirm: () => void) => {
    setShowWarning(false);
    onConfirm();
  };

  if (!isSupported) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg">
            <MessageCircle className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">🤖 Sesli Asistan</h3>
            <p className="text-sm text-gray-600">
              {mode === 'navigation' ? 'Sesli komutlarla navigasyon yapın' : 'Sesli olarak yazın'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowCommands(!showCommands)}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          title="Komut Listesi"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Voice Control Interface */}
      <div className="space-y-4">
        {/* Status Display */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Durum:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              isListening ? 'bg-red-100 text-red-700' :
              isSpeaking ? 'bg-blue-100 text-blue-700' :
              'bg-green-100 text-green-700'
            }`}>
              {isListening ? '🎤 Dinliyor' : isSpeaking ? '🔊 Konuşuyor' : '⏸️ Hazır'}
            </span>
          </div>
          
          {transcript && (
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <p className="text-sm text-gray-900">{transcript}</p>
              {confidence > 0 && (
                <div className="mt-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500">Güven:</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-1">
                      <div 
                        className={`h-1 rounded-full ${
                          confidence > 0.8 ? 'bg-green-500' :
                          confidence > 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${confidence * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">{Math.round(confidence * 100)}%</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {lastCommand && (
            <div className="mt-2 bg-blue-50 border border-blue-200 rounded-lg p-2">
              <p className="text-sm text-blue-800">✅ {lastCommand}</p>
            </div>
          )}
        </div>

        {/* Control Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={isListening ? stopListening : startListening}
            disabled={isSpeaking}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-lg font-medium transition-all ${
              isListening
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-gradient-to-r from-purple-500 to-blue-600 text-white hover:from-purple-600 hover:to-blue-700'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isListening ? (
              <>
                <MicOff className="w-5 h-5" />
                <span>Durdur</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                <span>Sesli Komut</span>
              </>
            )}
          </button>

          {mode === 'writing' && (
            <button
              onClick={showSaveWarning}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Kaydet</span>
            </button>
          )}

          <button
            onClick={() => {
              setTranscript('');
              setLastCommand('');
              if (synthRef.current) {
                synthRef.current.cancel();
                setIsSpeaking(false);
              }
            }}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            title="Temizle"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Voice Commands Help */}
        {showCommands && mode === 'navigation' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-3">📢 Sesli Komutlar</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {navigationCommands.map((cmd, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-blue-800 font-medium">"{cmd.command}"</span>
                  <span className="text-blue-600">{cmd.description}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 p-3 bg-white rounded-lg border border-blue-200">
              <h5 className="font-medium text-blue-900 mb-2">💡 Kullanım İpuçları:</h5>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Net ve yavaş konuşun</li>
                <li>• Gürültülü ortamlardan kaçının</li>
                <li>• Mikrofon izni verin</li>
                <li>• Türkçe komutları kullanın</li>
              </ul>
            </div>
          </div>
        )}

        {/* Writing Mode Help */}
        {showCommands && mode === 'writing' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-900 mb-3">✍️ Sesli Yazma Modu</h4>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-3 border border-green-200">
                <h5 className="font-medium text-green-900 mb-2">Sesli Komutlar:</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <span className="text-green-800">"nokta" → .</span>
                  <span className="text-green-800">"virgül" → ,</span>
                  <span className="text-green-800">"soru işareti" → ?</span>
                  <span className="text-green-800">"ünlem" → !</span>
                  <span className="text-green-800">"yeni satır" → Enter</span>
                  <span className="text-green-800">"paragraf" → Double Enter</span>
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <h5 className="font-medium text-yellow-900 mb-2">⚠️ Önemli Uyarı:</h5>
                <p className="text-sm text-yellow-800">
                  Sesli yazım sonrası metni kontrol edin. Kaydettiğinizde tüm sorumluluk size aittir.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Save Warning Modal */}
      {showWarning && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">⚠️ Önemli Uyarı</h3>
              <p className="text-gray-600">Sesli yazım ile oluşturulan içerik</p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-red-900 mb-2">Dikkat Edilmesi Gerekenler:</h4>
              <ul className="text-sm text-red-800 space-y-1">
                <li>• Sesli yazımda hatalar olabilir</li>
                <li>• Noktalama işaretlerini kontrol edin</li>
                <li>• Yazım hatalarını gözden geçirin</li>
                <li>• Anlam bütünlüğünü doğrulayın</li>
                <li>• <strong>Kaydettiğinizde tüm sorumluluk size aittir</strong></li>
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-blue-900 mb-2">📝 Son Kontrol:</h4>
              <p className="text-sm text-blue-800">
                Lütfen içeriğinizi kaydetmeden önce dikkatlice okuyun ve gerekli düzeltmeleri yapın.
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowWarning(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Geri Dön ve Kontrol Et
              </button>
              <button
                onClick={() => handleSaveWithWarning(() => {
                  // This would trigger the actual save function
                  alert('İçerik kaydedildi! Sorumluluk size aittir.');
                })}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Sorumluluğu Kabul Et ve Kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}