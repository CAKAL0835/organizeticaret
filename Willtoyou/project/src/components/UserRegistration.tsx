import PhoneField from './PhoneField';
import { withDial } from '../lib/dialCodes';
import { useLanguage, fmt } from '../i18n/LanguageContext';
import React, { useState } from 'react';
import { Mail } from 'lucide-react';
import ForgotPasswordModal from './ForgotPasswordModal';
import AuthShell from './AuthShell';
import GoogleButton from './GoogleButton';
import { useAuth } from '../lib/auth';

interface UserRegistrationProps {
  onLogin: () => void;
}

export default function UserRegistration({ onLogin }: UserRegistrationProps) {
  const { t } = useLanguage();
  const { signUp } = useAuth();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    countryCode: 'TR',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!formData.acceptTerms) {
      setError(t.errTermsRequired);
      return;
    }
    if (formData.password.length < 8) {
      setError(t.errPwMin8);
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError(t.errPwMismatch);
      return;
    }
    setSubmitting(true);
    const result = await signUp(
      formData.email.trim(),
      formData.password,
      formData.name.trim(),
      withDial(formData.countryCode, formData.phone)
    );
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    // E-posta onayı kapalıysa oturum zaten açılır ve uygulama otomatik yönlenir.
    if (result.needsConfirmation) setShowConfirmation(true);
  };


  if (showConfirmation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">{t.reg01}</h2>
          <p className="text-gray-600 mb-4">
            {fmt(t.reg02, [formData.email])}
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
            <p className="text-yellow-800 text-sm">
              <strong>{t.reg03}</strong> {t.reg04}
            </p>
          </div>
          <button
            onClick={onLogin}
            className="w-full bg-secondary-600 text-white py-3 rounded-lg hover:bg-secondary-700 transition-colors"
          >
            {t.reg05}
          </button>
        </div>
      </div>
    );
  }

  return (
    <AuthShell>
        <div className="mb-8">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink-800 break-words">{t.reg06}</h1>
          <p className="text-gray-500 mt-1">{t.reg07}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.reg08}</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-400/60 focus:border-primary-400"
              placeholder={t.reg09}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.reg10}</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-400/60 focus:border-primary-400"
              placeholder="ornek@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.reg11}</label>
            <PhoneField iso={formData.countryCode} onIso={(c) => setFormData({ ...formData, countryCode: c })} value={formData.phone} onValue={(v) => setFormData({ ...formData, phone: v })} required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.reg12}</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-400/60 focus:border-primary-400"
              placeholder={t.reg13}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.reg14}</label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-400/60 focus:border-primary-400"
              placeholder={t.reg15}
            />
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <label className="flex items-start space-x-3">
              <input
                type="checkbox"
                checked={formData.acceptTerms}
                onChange={(e) => setFormData({...formData, acceptTerms: e.target.checked})}
                required
                className="mt-1"
              />
              <span className="text-sm text-gray-700">
                {t.reg16} <a href="#" className="text-primary-600 hover:text-primary-700 underline">{t.reg17}</a> {t.reg18} 
                <a href="#" className="text-primary-600 hover:text-primary-700 underline"> {t.reg19}</a>{t.reg20}
              </span>
            </label>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={!formData.acceptTerms || submitting}
            className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white py-3 rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {submitting ? t.reg21 : t.reg22}
          </button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <span className="flex-1 h-px bg-gray-200" />
          <span className="text-xs uppercase tracking-wider text-gray-400">{t.reg23}</span>
          <span className="flex-1 h-px bg-gray-200" />
        </div>
        <GoogleButton label={t.googleSignup} onError={setError} />

        <p className="text-center text-sm text-gray-600 mt-4">
          {t.reg24} 
          <button
            onClick={onLogin}
            className="text-primary-600 hover:text-primary-700 font-medium underline ml-1"
          >
            {t.reg25}
          </button>
        </p>

        <div className="text-center mt-2">
          <button
            onClick={() => setShowForgotPassword(true)}
            className="text-gray-500 hover:text-gray-700 text-sm underline"
          >
            {t.reg26}
          </button>
        </div>

        {/* Forgot Password Modal */}
        <ForgotPasswordModal
          isOpen={showForgotPassword}
          onClose={() => setShowForgotPassword(false)}
          userType="user"
        />
    </AuthShell>
  );
}
