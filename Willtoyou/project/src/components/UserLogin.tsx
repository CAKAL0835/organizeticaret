import { useLanguage } from '../i18n/LanguageContext';
import React, { useState } from 'react';
import { Eye, EyeOff, Mail } from 'lucide-react';
import ForgotPasswordModal from './ForgotPasswordModal';
import AuthShell from './AuthShell';
import GoogleButton from './GoogleButton';
import { useAuth } from '../lib/auth';

interface UserLoginProps {
  onRegister: () => void;
}

export default function UserLogin({ onRegister }: UserLoginProps) {
  const { t } = useLanguage();
  const { signIn } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const message = await signIn(formData.email.trim(), formData.password);
    if (message) setError(message);
    setIsLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <AuthShell>
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold text-ink-800">{t.lgn01}</h1>
          <p className="text-gray-500 mt-1">{t.lgn02}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t.lgn03}</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-400/60 focus:border-primary-400"
                placeholder="ornek@email.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t.lgn04}</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-primary-400/60 focus:border-primary-400 pr-12"
                placeholder={t.lgn05}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="text-primary-600 hover:text-primary-700 text-sm underline"
            >
              {t.lgn06}
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white py-3 rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{t.lgn07}</span>
              </>
            ) : (
              <span>{t.lgn08}</span>
            )}
          </button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <span className="flex-1 h-px bg-gray-200" />
          <span className="text-xs uppercase tracking-wider text-gray-400">{t.lgn09}</span>
          <span className="flex-1 h-px bg-gray-200" />
        </div>
        <GoogleButton label={t.googleContinue} onError={setError} />

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            {t.lgn10}{' '}
            <button
              onClick={onRegister}
              className="text-primary-600 hover:text-primary-700 font-medium underline"
            >
              {t.lgn11}
            </button>
          </p>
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
