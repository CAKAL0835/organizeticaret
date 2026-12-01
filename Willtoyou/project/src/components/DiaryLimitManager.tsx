import { useLanguage, fmt } from '../i18n/LanguageContext';
import { useState } from 'react';
import { Users, X, AlertTriangle } from 'lucide-react';

interface DiaryRecipient {
  id: string;
  name: string;
  email: string;
  type: 'family' | 'friend';
  selected: boolean;
}

interface DiaryLimitManagerProps {
  recipients: DiaryRecipient[];
  onRecipientsChange: (recipients: DiaryRecipient[]) => void;
  maxRecipients: number;
}

export default function DiaryLimitManager({ 
  recipients, 
  onRecipientsChange, 
  maxRecipients = 3 
}: DiaryLimitManagerProps) {
  const { t } = useLanguage();
  const [showSelector, setShowSelector] = useState(false);

  const selectedRecipients = recipients.filter(r => r.selected);
  const availableRecipients = recipients.filter(r => !r.selected);

  const handleRecipientToggle = (recipientId: string) => {
    const updatedRecipients = recipients.map(recipient => {
      if (recipient.id === recipientId) {
        // If trying to select and already at max, don't allow
        if (!recipient.selected && selectedRecipients.length >= maxRecipients) {
          return recipient;
        }
        return { ...recipient, selected: !recipient.selected };
      }
      return recipient;
    });

    onRecipientsChange(updatedRecipients);
  };

  const removeRecipient = (recipientId: string) => {
    const updatedRecipients = recipients.map(recipient =>
      recipient.id === recipientId 
        ? { ...recipient, selected: false }
        : recipient
    );
    onRecipientsChange(updatedRecipients);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{t.dlm01}</h3>
        <span className="text-sm text-gray-600">
          {fmt(t.dlm02, [selectedRecipients.length, maxRecipients])}
        </span>
      </div>

      {/* Limit Warning */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-yellow-600" />
          <div className="text-sm text-yellow-800">
            <p className="font-medium">{t.dlm03}</p>
            <p>{t.dlm04}</p>
          </div>
        </div>
      </div>

      {/* Selected Recipients */}
      <div className="mb-4">
        <h4 className="font-medium text-gray-900 mb-2">{t.dlm05}</h4>
        {selectedRecipients.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">{t.dlm06}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {selectedRecipients.map((recipient) => (
              <div
                key={recipient.id}
                className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    recipient.type === 'family' ? 'bg-blue-100' : 'bg-purple-100'
                  }`}>
                    <Users className={`w-4 h-4 ${
                      recipient.type === 'family' ? 'text-blue-600' : 'text-purple-600'
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{recipient.name}</p>
                    <p className="text-sm text-gray-600">{recipient.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    recipient.type === 'family' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'bg-purple-100 text-purple-700'
                  }`}>
                    {recipient.type === 'family' ? t.dlm07 : t.dlm08}
                  </span>
                  <button
                    onClick={() => removeRecipient(recipient.id)}
                    className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Recipients Button */}
      {selectedRecipients.length < maxRecipients && availableRecipients.length > 0 && (
        <button
          onClick={() => setShowSelector(true)}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {fmt(t.dlm09, [maxRecipients - selectedRecipients.length])}
        </button>
      )}

      {/* Recipient Selector Modal */}
      {showSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t.dlm10}</h3>
              <button
                onClick={() => setShowSelector(false)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600">
                {fmt(t.dlm11, [maxRecipients - selectedRecipients.length])}
              </p>
            </div>

            <div className="space-y-2">
              {availableRecipients.map((recipient) => (
                <div
                  key={recipient.id}
                  onClick={() => {
                    if (selectedRecipients.length < maxRecipients) {
                      handleRecipientToggle(recipient.id);
                    }
                  }}
                  className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedRecipients.length >= maxRecipients
                      ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-50'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        recipient.type === 'family' ? 'bg-blue-100' : 'bg-purple-100'
                      }`}>
                        <Users className={`w-4 h-4 ${
                          recipient.type === 'family' ? 'text-blue-600' : 'text-purple-600'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{recipient.name}</p>
                        <p className="text-sm text-gray-600">{recipient.email}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      recipient.type === 'family' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-purple-100 text-purple-700'
                    }`}>
                      {recipient.type === 'family' ? t.dlm12 : t.dlm13}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {availableRecipients.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <p className="text-sm">{t.dlm14}</p>
              </div>
            )}

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowSelector(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t.dlm15}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Usage Guidelines */}
      <div className="mt-4 bg-gray-50 rounded-lg p-3">
        <h4 className="font-medium text-gray-900 mb-2">{t.dlm16}</h4>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>{fmt(t.dlm17, [maxRecipients])}</li>
          <li>{t.dlm18}</li>
          <li>{t.dlm19}</li>
          <li>{t.dlm20}</li>
        </ul>
      </div>
    </div>
  );
}