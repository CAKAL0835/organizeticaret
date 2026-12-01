import React, { useState } from 'react';
import { CreditCard, Smartphone, Building, X } from 'lucide-react';

interface PaymentModalProps {
  onClose: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ onClose }) => {
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'google' | 'apple' | 'bank'>('card');
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  const paymentMethods = [
    { id: 'card', label: 'Kredi Kartı', icon: CreditCard },
    { id: 'google', label: 'Google Pay', icon: Smartphone },
    { id: 'apple', label: 'Apple Pay', icon: Smartphone },
    { id: 'bank', label: 'Banka Havalesi', icon: Building }
  ];

  const handlePayment = () => {
    // Simulate payment processing
    alert('Ödeme işlemi başarıyla tamamlandı!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">Ödeme Yap</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Payment Amount */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
          <div className="text-center">
            <div className="text-sm text-gray-600">Ödeme Tutarı</div>
            <div className="text-2xl font-bold text-orange-600">₺25.00</div>
            <div className="text-xs text-gray-500">Sosyal Sorumluluk Görevi</div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Ödeme Yöntemi Seçin</h3>
          <div className="grid grid-cols-2 gap-3">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              return (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id as any)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedMethod === method.id
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                  <div className="text-sm font-medium text-gray-800">{method.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Payment Form */}
        {selectedMethod === 'card' && (
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kart Numarası</label>
              <input
                type="text"
                value={cardData.number}
                onChange={(e) => setCardData({...cardData, number: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                placeholder="1234 5678 9012 3456"
                maxLength={19}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Son Kullanma</label>
                <input
                  type="text"
                  value={cardData.expiry}
                  onChange={(e) => setCardData({...cardData, expiry: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  placeholder="MM/YY"
                  maxLength={5}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                <input
                  type="text"
                  value={cardData.cvv}
                  onChange={(e) => setCardData({...cardData, cvv: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  placeholder="123"
                  maxLength={4}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kart Sahibi</label>
              <input
                type="text"
                value={cardData.name}
                onChange={(e) => setCardData({...cardData, name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                placeholder="Ad Soyad"
              />
            </div>
          </div>
        )}

        {selectedMethod === 'bank' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-gray-800 mb-2">Banka Havalesi Bilgileri</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <div><strong>IBAN:</strong> TR33 0006 1005 1978 6457 8413 26</div>
              <div><strong>Hesap Sahibi:</strong> Yarış Kazan Ltd. Şti.</div>
              <div><strong>Açıklama:</strong> Kullanıcı ID: {Math.random().toString(36).substr(2, 9)}</div>
            </div>
          </div>
        )}

        {selectedMethod === 'google' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-center">
            <div className="text-green-600 font-medium">Google Pay ile ödeme yapılacak</div>
          </div>
        )}

        {selectedMethod === 'apple' && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6 text-center">
            <div className="text-gray-600 font-medium">Apple Pay ile ödeme yapılacak</div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition-colors"
          >
            İptal
          </button>
          <button
            onClick={handlePayment}
            className="flex-1 bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium"
          >
            Ödemeyi Tamamla
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;