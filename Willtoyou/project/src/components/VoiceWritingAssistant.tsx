import { useEffect, useRef, useState } from 'react';
import { Mic, AlertTriangle, Save } from 'lucide-react';
import VoiceAI from './VoiceAI';
import { useLanguage } from '../i18n/LanguageContext';
import { dictate, isNative, startDictation, type Dictation } from '../lib/native';

const DICTATE_LABEL: Record<string, string> = { tr: 'Konuşarak yaz', en: 'Dictate', de: 'Diktieren', fr: 'Dicter', ru: 'Диктовать', zh: '语音输入', ar: 'إملاء صوتي' };
const DICTATE_STOP: Record<string, string> = { tr: 'Bitir', en: 'Done', de: 'Fertig', fr: 'Terminer', ru: 'Готово', zh: '完成', ar: 'إنهاء' };
const DICTATE_LISTENING: Record<string, string> = {
  tr: 'Dinleniyor… istediğiniz kadar düşünerek konuşun, bitince "Bitir"e basın.',
  en: 'Listening… take your time, and press "Done" when you finish.',
  de: 'Hört zu … nehmen Sie sich Zeit und drücken Sie am Ende „Fertig“.',
  fr: 'Écoute en cours… prenez votre temps, puis appuyez sur « Terminer ».',
  ru: 'Слушаю… говорите не торопясь, в конце нажмите «Готово».',
  zh: '正在聆听…请慢慢说，说完后点按“完成”。',
  ar: 'جارٍ الاستماع… خذ وقتك واضغط «إنهاء» عند الانتهاء.'
};
const DICTATE_DENIED: Record<string, string> = {
  tr: 'Mikrofon izni verilmedi. Telefon ayarlarından WillToYou için mikrofona izin verebilirsiniz.',
  en: 'Microphone permission was not granted. You can allow it for WillToYou in your phone settings.',
  de: 'Mikrofonzugriff wurde nicht erlaubt. Sie können ihn in den Telefoneinstellungen erlauben.',
  fr: 'Accès au micro refusé. Vous pouvez l’autoriser dans les réglages du téléphone.',
  ru: 'Нет доступа к микрофону. Разрешите его в настройках телефона.',
  zh: '未授予麦克风权限。可在手机设置中允许。',
  ar: 'لم يتم منح إذن الميكروفون. يمكنك السماح به من إعدادات الهاتف.'
};
const DICTATE_HINT: Record<string, string> = {
  tr: 'Konuşmak için mikrofon düğmesine basın, sonra söyleyin; yazıya dönüşür.',
  en: 'Press the microphone button, then speak; your words are typed for you.',
  de: 'Mikrofontaste drücken und sprechen; der Text wird eingefügt.',
  fr: 'Appuyez sur le micro puis parlez ; le texte s’écrit tout seul.',
  ru: 'Нажмите кнопку микрофона и говорите — текст появится сам.',
  zh: '点按麦克风按钮后开始说话，文字会自动输入。',
  ar: 'اضغط زر الميكروفون ثم تحدّث؛ سيُكتب كلامك تلقائيًا.'
};
const DICTATE_FAIL: Record<string, string> = {
  tr: 'Ses tanıma açılamadı. Klavyedeki mikrofon düğmesini de kullanabilirsiniz.',
  en: 'Speech input could not be opened. You can also use the microphone key on your keyboard.',
  de: 'Spracheingabe konnte nicht geöffnet werden. Sie können auch die Mikrofontaste der Tastatur nutzen.',
  fr: 'Impossible d’ouvrir la dictée. Vous pouvez aussi utiliser le micro du clavier.',
  ru: 'Не удалось открыть голосовой ввод. Можно использовать микрофон на клавиатуре.',
  zh: '无法打开语音输入。您也可以使用键盘上的麦克风键。',
  ar: 'تعذر فتح الإدخال الصوتي. يمكنك استخدام زر الميكروفون في لوحة المفاتيح.'
};

interface VoiceWritingAssistantProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSave?: () => void;
  showSaveButton?: boolean;
}

export default function VoiceWritingAssistant({ 
  value, 
  onChange, 
  placeholder = "Yazmaya başlayın...",
  onSave,
  showSaveButton = false
}: VoiceWritingAssistantProps) {
  const { language } = useLanguage();
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [dictError, setDictError] = useState('');
  const native = isNative();
  const [showWarning, setShowWarning] = useState(false);
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const session = useRef<Dictation | null>(null);
  const latest = useRef(value);
  latest.current = value;

  // Ekrandan çıkılırsa dinleme durur
  useEffect(() => () => void session.current?.stop(), []);

  const handleVoiceInput = (voiceText: string) => {
    // Process voice text for punctuation
    let processedText = voiceText
      .replace(/nokta/gi, '.')
      .replace(/virgül/gi, ',')
      .replace(/soru işareti/gi, '?')
      .replace(/ünlem/gi, '!')
      .replace(/yeni satır/gi, '\n')
      .replace(/paragraf/gi, '\n\n');

    // Append to existing text
    const current = latest.current;
    const newValue = current + (current && !/\s$/.test(current) ? ' ' : '') + processedText;
    latest.current = newValue;
    onChange(newValue);
  };

  // Telefonda: "Bitir"e basılana kadar sürekli dinler; her cümle metne eklenir
  const toggleDictation = async () => {
    setDictError('');
    if (listening) {
      await session.current?.stop();
      return;
    }
    try {
      setPartial('');
      session.current = await startDictation(
        language,
        (text, final) => {
          if (final) {
            setPartial('');
            handleVoiceInput(text);
          } else setPartial(text);
        },
        (error) => {
          setListening(false);
          setPartial('');
          session.current = null;
          if (error === 'denied') setDictError(DICTATE_DENIED[language] ?? DICTATE_DENIED.en);
          else if (error) setDictError(DICTATE_FAIL[language] ?? DICTATE_FAIL.en);
        }
      );
      setListening(true);
    } catch (e) {
      if ((e as Error).message === 'denied') return setDictError(DICTATE_DENIED[language] ?? DICTATE_DENIED.en);
      // Cihazda sürekli dinleme yoksa eski yönteme (sistemin sesle yazma penceresi) dön
      const text = await dictate(language);
      if (text) handleVoiceInput(text);
      else setDictError(DICTATE_FAIL[language] ?? DICTATE_FAIL.en);
    }
  };

  const handleSaveWithWarning = () => {
    setShowWarning(true);
  };

  const confirmSave = () => {
    setShowWarning(false);
    if (onSave) {
      onSave();
    }
  };

  return (
    <div className="space-y-4">
      {/* Voice Mode Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => (native ? toggleDictation() : setIsVoiceMode(!isVoiceMode))}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
              isVoiceMode || listening
                ? listening ? 'bg-red-600 text-white' : 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>{native ? (listening ? (DICTATE_STOP[language] ?? DICTATE_STOP.en) : (DICTATE_LABEL[language] ?? DICTATE_LABEL.en)) : 'Sesli Yazım'}</span>
          </button>
          {isVoiceMode && (
            <span className="text-sm text-purple-600 font-medium">
              🎤 Sesli yazım modu aktif
            </span>
          )}
        </div>
        
        {showSaveButton && (
          <button
            onClick={handleSaveWithWarning}
            disabled={!value.trim()}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Kaydet</span>
          </button>
        )}
      </div>

      {/* Text Area */}
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={8}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
        />
        
        {isVoiceMode && (
          <div className="absolute top-2 right-2">
            <div className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-medium">
              🎤 Sesli Mod
            </div>
          </div>
        )}
      </div>

      {native && (
        <p className={`text-xs ${listening ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
          {listening ? (DICTATE_LISTENING[language] ?? DICTATE_LISTENING.en) : (DICTATE_HINT[language] ?? DICTATE_HINT.en)}
        </p>
      )}
      {listening && partial && <p className="text-sm text-gray-500 italic">… {partial}</p>}

      {/* Voice AI Component */}
      {dictError && <p className="text-sm text-red-600">{dictError}</p>}

      {isVoiceMode && !native && (
        <VoiceAI
          mode="writing"
          onTextInput={handleVoiceInput}
          isWritingMode={true}
        />
      )}

      {/* Character Count */}
      <div className="flex justify-between items-center text-sm text-gray-500">
        <span>{value.length} karakter</span>
        {isVoiceMode && (
          <span className="text-purple-600">
            Sesli yazım aktif - "nokta", "virgül" gibi komutları kullanabilirsiniz
          </span>
        )}
      </div>

      {/* Save Warning Modal */}
      {showWarning && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">⚠️ Sesli Yazım Uyarısı</h3>
              <p className="text-gray-600">İçeriğinizi kaydetmeden önce kontrol edin</p>
            </div>

            <div className="space-y-4 mb-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-semibold text-red-900 mb-2">🚨 Hatalara Karşı Doğruluğu Kontrol Edin</h4>
                <ul className="text-sm text-red-800 space-y-1">
                  <li>• Sesli yazımda anlam hataları olabilir</li>
                  <li>• Noktalama işaretleri eksik olabilir</li>
                  <li>• Yanlış kelimeler yazılmış olabilir</li>
                  <li>• Cümle yapıları bozuk olabilir</li>
                  <li>• <strong>Kaydettiğinizde tüm sorumluluk size aittir</strong></li>
                </ul>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-900 mb-2">📋 Kontrol Listesi:</h4>
                <ul className="text-sm text-yellow-800 space-y-1">
                  <li>✓ Metni baştan sona okudum</li>
                  <li>✓ Noktalama işaretlerini kontrol ettim</li>
                  <li>✓ Yazım hatalarını düzelttim</li>
                  <li>✓ Anlam bütünlüğünü sağladım</li>
                  <li>✓ İçeriğin doğruluğunu onaylıyorum</li>
                </ul>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Önemli:</strong> Bu içerik sevdiklerinize ulaşacak. 
                  Lütfen son bir kez gözden geçirin ve gerekli düzeltmeleri yapın.
                </p>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowWarning(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Geri Dön ve Düzenle
              </button>
              <button
                onClick={confirmSave}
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