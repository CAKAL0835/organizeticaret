import { useLanguage } from '../i18n/LanguageContext';
import { Shield, Lock, Eye, EyeOff } from 'lucide-react';

interface PrivacyNoticeProps {
  isVisible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export default function PrivacyNotice({ isVisible, onAccept, onDecline }: PrivacyNoticeProps) {
  const { t } = useLanguage();
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-blue-100 rounded-lg">
            <Shield className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{t.pvn01}</h2>
            <p className="text-sm text-gray-600">{t.pvn02}</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Privacy Guarantee */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Lock className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-900">{t.pvn03}</h3>
            </div>
            <div className="space-y-2 text-sm text-green-800">
              <p>{t.pvn04}</p>
              <p>{t.pvn05}</p>
              <p>{t.pvn06}</p>
              <p>{t.pvn07}</p>
              <p>{t.pvn08}</p>
            </div>
          </div>

          {/* What We See */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Eye className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">{t.pvn09}</h3>
            </div>
            <div className="space-y-2 text-sm text-blue-800">
              <p>{t.pvn10}</p>
              <p>{t.pvn11}</p>
              <p>{t.pvn12}</p>
              <p>{t.pvn13}</p>
            </div>
          </div>

          {/* What We Don't See */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <EyeOff className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">{t.pvn14}</h3>
            </div>
            <div className="space-y-2 text-sm text-gray-700">
              <p>{t.pvn15}</p>
              <p>{t.pvn16}</p>
              <p>{t.pvn17}</p>
              <p>{t.pvn18}</p>
            </div>
          </div>

          {/* Legal Terms */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-900 mb-3">{t.pvn19}</h3>
            <div className="space-y-2 text-sm text-yellow-800">
              <p>{t.pvn20}</p>
              <p>{t.pvn21}</p>
              <p>{t.pvn22}</p>
              <p>{t.pvn23}</p>
              <p>{t.pvn24}</p>
            </div>
          </div>

          {/* Death Verification Process */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="font-semibold text-red-900 mb-3">{t.pvn25}</h3>
            <div className="space-y-2 text-sm text-red-800">
              <p>{t.pvn26}</p>
              <p>{t.pvn27}</p>
              <p>{t.pvn28}</p>
              <p>{t.pvn29}</p>
            </div>
          </div>
        </div>

        <div className="flex space-x-3 mt-8">
          <button
            onClick={onDecline}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {t.pvn30}
          </button>
          <button
            onClick={onAccept}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg hover:from-blue-700 hover:to-green-700 transition-all font-medium"
          >
            {t.pvn31}
          </button>
        </div>

        <p className="text-xs text-gray-500 text-center mt-4">
          {t.pvn32}
        </p>
      </div>
    </div>
  );
}