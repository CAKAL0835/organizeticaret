import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';
import ForgotPasswordModal from './ForgotPasswordModal';

export default function ProfilePanel() {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const [showChangePassword, setShowChangePassword] = useState(false);

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20 md:pb-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.profile}</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <p className="text-lg font-semibold text-gray-900">{profile?.full_name}</p>
        <p className="text-sm text-gray-500">{profile?.email}</p>
      </div>

      {/* Account Security */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t.prf25}</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">{t.prf26}</p>
              <p className="text-sm text-gray-500">{t.prf27}</p>
            </div>
            <button
              onClick={() => setShowChangePassword(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              {t.prf28}
            </button>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <ForgotPasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        userType="user"
      />

    </div>
  );
}
