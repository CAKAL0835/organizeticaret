import React, { useState, useEffect } from 'react';
import { ArrowLeft, Smartphone, RefreshCw } from 'lucide-react';
import { UserData } from '../App';

interface PhoneVerificationProps {
  user: UserData;
  onVerify: (code: string) => void;
  onBack: () => void;
}

const PhoneVerification: React.FC<PhoneVerificationProps> = ({ user, onVerify, onBack }) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onVerify(verificationCode);
  };

  const handleResend = () => {
    setTimeLeft(60);
    setCanResend(false);
    // Simulate sending new code
    alert(`Yeni doğrulama kodu gönderildi: ${user.verificationCode}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center mb-6">
          <button
            onClick={onBack}
            className="text-white hover:text-orange-300 transition-colors mr-4"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold text-white">Telefon Doğrulama</h1>
        </div>

        <div className="bg-white rounded-xl shadow-2xl p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Smartphone className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Doğrulama Kodu</h2>
            <p className="text-gray-600">
              {user.phone} numarasına gönderilen 6 haneli kodu girin
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-4 py-3 text-center text-2xl font-mono border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent tracking-widest"
                placeholder="000000"
                maxLength={6}
                required
              />
            </div>

            <button
              type="submit"
              disabled={verificationCode.length !== 6}
              className="w-full bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Doğrula
            </button>
          </form>

          <div className="mt-6 text-center">
            {canResend ? (
              <button
                onClick={handleResend}
                className="text-orange-500 font-medium hover:text-orange-600 transition-colors flex items-center justify-center mx-auto"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Yeni Kod Gönder
              </button>
            ) : (
              <p className="text-gray-500 text-sm">
                Yeni kod gönderebilmek için {timeLeft} saniye bekleyin
              </p>
            )}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-xs text-gray-600 text-center">
              Test için doğrulama kodu: <strong>{user.verificationCode}</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhoneVerification;