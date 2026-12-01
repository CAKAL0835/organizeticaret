import React, { useState, useEffect } from 'react';
import { X, Mail, MessageCircle, Phone, Facebook, Twitter, Instagram, Linkedin, Send, Check, Edit, Save, AlertTriangle } from 'lucide-react';
import { useLanguage, fmt } from '../i18n/LanguageContext';

interface DeliveryOption {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
  enabled: boolean;
  limit?: number;
  contactField: string;
  placeholder: string;
}

interface ContactInfo {
  email?: string;
  whatsapp?: string;
  sms?: string;
  telegram?: string;
  facebook?: string;
  twitter?: string;
  instagram?: string;
  linkedin?: string;
}

interface DeliveryOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  contentType: 'video' | 'message';
  recipientName: string;
  userPlan: 'basic' | 'premium' | 'lifetime';
  recipientId?: string;
  initialOptions?: string[];
  onSave?: (options: string[]) => void;
  onContactInfoUpdate?: (recipientId: string, contactInfo: ContactInfo) => void;
}

export default function DeliveryOptionsModal({ 
  isOpen, 
  onClose, 
  contentType, 
  recipientName, 
  userPlan,
  recipientId,
  initialOptions,
  onSave,
  onContactInfoUpdate
}: DeliveryOptionsModalProps) {
  const { t } = useLanguage();
  
  const [selectedOptions, setSelectedOptions] = useState<string[]>(['email']);
  const [contactInfo, setContactInfo] = useState<ContactInfo>({});
  const [editingField, setEditingField] = useState<string | null>(null);
  const [missingContacts, setMissingContacts] = useState<string[]>([]);

  const deliveryOptions: DeliveryOption[] = [
    { 
      id: 'email', 
      name: t.dlv01, 
      icon: Mail, 
      color: 'bg-blue-500', 
      enabled: true,
      contactField: 'email',
      placeholder: 'ornek@email.com'
    },
    { 
      id: 'whatsapp', 
      name: 'WhatsApp', 
      icon: MessageCircle, 
      color: 'bg-green-500', 
      enabled: true,
      contactField: 'whatsapp',
      placeholder: '+90 555 123 4567'
    },
    { 
      id: 'sms', 
      name: 'SMS', 
      icon: Phone, 
      color: 'bg-purple-500', 
      enabled: true,
      contactField: 'sms',
      placeholder: '+90 555 123 4567'
    },
    { 
      id: 'telegram', 
      name: 'Telegram', 
      icon: Send, 
      color: 'bg-blue-400', 
      enabled: userPlan !== 'basic',
      contactField: 'telegram',
      placeholder: '@kullaniciadi veya +90 555 123 4567'
    },
    { 
      id: 'facebook', 
      name: 'Facebook', 
      icon: Facebook, 
      color: 'bg-blue-600', 
      enabled: userPlan !== 'basic',
      contactField: 'facebook',
      placeholder: t.dlv02
    },
    { 
      id: 'twitter', 
      name: 'Twitter', 
      icon: Twitter, 
      color: 'bg-sky-500', 
      enabled: userPlan === 'lifetime',
      contactField: 'twitter',
      placeholder: '@kullaniciadi'
    },
    { 
      id: 'instagram', 
      name: 'Instagram', 
      icon: Instagram, 
      color: 'bg-pink-500', 
      enabled: userPlan === 'lifetime',
      contactField: 'instagram',
      placeholder: '@kullaniciadi'
    },
    { 
      id: 'linkedin', 
      name: 'LinkedIn', 
      icon: Linkedin, 
      color: 'bg-blue-700', 
      enabled: userPlan === 'lifetime',
      contactField: 'linkedin',
      placeholder: t.dlv03
    }
  ];

  useEffect(() => {
    if (isOpen) setSelectedOptions(initialOptions && initialOptions.length ? initialOptions : ['email']);
  }, [isOpen, initialOptions]);

  useEffect(() => {
    if (isOpen && recipientId) {
      // Load existing contact info for this recipient
      const savedContactInfo = localStorage.getItem(`contact_info_${recipientId}`);
      if (savedContactInfo) {
        setContactInfo(JSON.parse(savedContactInfo));
      }
    }
  }, [isOpen, recipientId]);

  useEffect(() => {
    // Check for missing contact information
    const missing = selectedOptions.filter(optionId => {
      const option = deliveryOptions.find(opt => opt.id === optionId);
      if (!option) return false;
      const contactValue = contactInfo[option.contactField as keyof ContactInfo];
      return !contactValue || contactValue.trim() === '';
    });
    setMissingContacts(missing);
  }, [selectedOptions, contactInfo]);

  const getMaxSelections = () => {
    switch (userPlan) {
      case 'basic': return 2;
      case 'premium': return 5;
      case 'lifetime': return 8;
      default: return 2;
    }
  };

  const handleOptionToggle = (optionId: string) => {
    const option = deliveryOptions.find(opt => opt.id === optionId);
    if (!option?.enabled) return;

    if (selectedOptions.includes(optionId)) {
      setSelectedOptions(selectedOptions.filter(id => id !== optionId));
    } else {
      if (selectedOptions.length < getMaxSelections()) {
        setSelectedOptions([...selectedOptions, optionId]);
      }
    }
  };

  const handleContactInfoChange = (field: string, value: string) => {
    const updatedContactInfo = { ...contactInfo, [field]: value };
    setContactInfo(updatedContactInfo);
    
    // Save to localStorage
    if (recipientId) {
      localStorage.setItem(`contact_info_${recipientId}`, JSON.stringify(updatedContactInfo));
      
      // Notify parent component
      if (onContactInfoUpdate) {
        onContactInfoUpdate(recipientId, updatedContactInfo);
      }
    }
  };

  const handleSave = () => {
    if (missingContacts.length > 0) {
      alert(fmt(t.deliveryMissingAlert, [missingContacts.join(', ')]));
      return;
    }
    
    onSave?.(selectedOptions);
    onClose();
  };

  const getContactFieldValue = (field: string) => {
    return contactInfo[field as keyof ContactInfo] || '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{t.deliveryOptions}</h3>
            <p className="text-sm text-gray-600">
              {fmt(t.dlv04, [recipientName, contentType === 'video' ? 'video' : 'mektup'])}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Plan Info */}
        <div className="p-6 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">
                {t.dlv05} <span className="capitalize">{userPlan}</span>
              </p>
              <p className="text-sm text-gray-600">
                {fmt(t.dlv06, [selectedOptions.length, getMaxSelections()])}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">{t.dlv07}</p>
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(selectedOptions.length / getMaxSelections()) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Missing Contacts Warning */}
        {missingContacts.length > 0 && (
          <div className="p-4 bg-orange-50 border-b border-orange-200">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <p className="text-sm text-orange-800">
                <strong>{t.dlv08}</strong> {t.dlv09}
              </p>
            </div>
          </div>
        )}

        <div className="p-6">
          {/* Delivery Options Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {deliveryOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedOptions.includes(option.id);
              const canSelect = option.enabled && (isSelected || selectedOptions.length < getMaxSelections());
              const contactValue = getContactFieldValue(option.contactField);
              const hasContactInfo = contactValue && contactValue.trim() !== '';
              const isMissing = missingContacts.includes(option.id);
              
              return (
                <div
                  key={option.id}
                  className={`border-2 rounded-lg p-4 transition-all ${
                    isSelected
                      ? isMissing 
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-primary-500 bg-primary-50'
                      : canSelect
                      ? 'border-gray-200 hover:border-gray-300 bg-white'
                      : 'border-gray-100 bg-gray-50 opacity-50'
                  }`}
                >
                  {/* Option Header */}
                  <div className="flex items-center justify-between mb-3">
                    <button
                      onClick={() => handleOptionToggle(option.id)}
                      disabled={!canSelect}
                      className="flex items-center space-x-3 flex-1"
                    >
                      <div className={`p-2 rounded-lg ${option.color} ${!canSelect ? 'opacity-50' : ''}`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="text-left">
                        <span className={`font-medium ${
                          canSelect ? 'text-gray-900' : 'text-gray-400'
                        }`}>
                          {option.name}
                        </span>
                        {!option.enabled && (
                          <p className="text-xs text-orange-600 font-medium">
                            {fmt(t.dlv10, [userPlan === 'basic' ? 'Premium' : 'Lifetime'])}
                          </p>
                        )}
                      </div>
                    </button>
                    
                    {isSelected && (
                      <div className="flex items-center space-x-2">
                        {hasContactInfo && !isMissing && (
                          <Check className="w-4 h-4 text-green-600" />
                        )}
                        {isMissing && (
                          <AlertTriangle className="w-4 h-4 text-orange-600" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Contact Information Input */}
                  {isSelected && (
                    <div className="space-y-2">
                      <label className="block text-xs font-medium text-gray-700">
                        {fmt(t.dlv11, [option.name])}
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={contactValue}
                          onChange={(e) => handleContactInfoChange(option.contactField, e.target.value)}
                          placeholder={option.placeholder}
                          className={`flex-1 px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                            isMissing ? 'border-orange-300 bg-orange-50' : 'border-gray-300'
                          }`}
                        />
                        {editingField === option.contactField ? (
                          <button
                            onClick={() => setEditingField(null)}
                            className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => setEditingField(option.contactField)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      {isMissing && (
                        <p className="text-xs text-orange-600">{t.dlv12}</p>
                      )}
                      {hasContactInfo && !isMissing && (
                        <p className="text-xs text-green-600">{t.dlv13}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Contact Info Summary */}
          {Object.keys(contactInfo).length > 0 && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-3">{t.dlv14}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(contactInfo).map(([field, value]) => {
                  if (!value || value.trim() === '') return null;
                  const option = deliveryOptions.find(opt => opt.contactField === field);
                  if (!option) return null;
                  
                  return (
                    <div key={field} className="flex items-center space-x-2 text-sm">
                      <span className="font-medium text-blue-800">{option.name}:</span>
                      <span className="text-blue-700">{value}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Plan Upgrade Notice */}
          {userPlan === 'basic' && (
            <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-sm text-orange-800">
                <strong>{t.dlv15}</strong> {t.dlv16}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            <p>{fmt(t.dlv17, [selectedOptions.length])}</p>
            <p>{fmt(t.dlv18, [getMaxSelections() - selectedOptions.length])}</p>
            {missingContacts.length > 0 && (
              <p className="text-orange-600 font-medium">
                {fmt(t.dlv19, [missingContacts.length])}
              </p>
            )}
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {t.cancel}
            </button>
            <button
              onClick={handleSave}
              disabled={selectedOptions.length === 0 || missingContacts.length > 0}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {t.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}