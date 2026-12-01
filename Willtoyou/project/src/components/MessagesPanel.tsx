import { useState, useEffect } from 'react';
import { Plus, Mail, Edit, Trash2, Users, UserPlus, Settings } from 'lucide-react';
import { useLanguage, localeFor, fmt } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';
import { deliveryStrings } from '../i18n/delivery';
import type { Contact } from '../lib/data';
import { LetterMessage as Message, listMessages, saveMessage, setMessageDelivery, deleteMessage } from '../lib/data';
import DeliveryOptionsModal from './DeliveryOptionsModal';
import VoiceWritingAssistant from './VoiceWritingAssistant';

export default function MessagesPanel({ startAdding = false, presetContact = null }: { startAdding?: boolean; presetContact?: Contact | null }) {
  const { t, language } = useLanguage();
  const { profile } = useAuth();
  const d = deliveryStrings[language] ?? deliveryStrings.en;
  const [formError, setFormError] = useState('');
  const userPlan = profile?.plan === 'platinum' ? 'lifetime' : profile?.plan === 'gold' ? 'premium' : 'basic';
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const locale = localeFor(language);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showEditor, setShowEditor] = useState(startAdding);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [selectedMessageForDelivery, setSelectedMessageForDelivery] = useState<Message | null>(null);
  const [useVoiceWriting, setUseVoiceWriting] = useState(false);
  const emptyMessage = { recipientName: '', recipientType: 'family' as 'family' | 'friend', title: '', content: '', contactId: null as string | null, sendMonth: null as number | null, sendDay: null as number | null, deliveryMode: 'on_death' as 'on_death' | 'on_date' };
  const [newMessage, setNewMessage] = useState(presetContact ? { ...emptyMessage, contactId: presetContact.id, recipientName: presetContact.name, recipientType: presetContact.kind } : emptyMessage);

  useEffect(() => {
    listMessages()
      .then(setMessages)
      .catch((e: Error) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveMessage = async () => {
    if (!newMessage.title.trim()) return setFormError(d.titleRequired);
    if (newMessage.deliveryMode === 'on_date' && (!newMessage.sendMonth || !newMessage.sendDay)) return setFormError(d.dateRequired);
    setFormError('');
    setSaving(true);
    try {
      const saved = await saveMessage(newMessage, editingMessage?.id);
      setMessages(editingMessage ? messages.map(m => (m.id === saved.id ? { ...saved, deliveryOptions: m.deliveryOptions } : m)) : [saved, ...messages]);
      setShowEditor(false);
      setEditingMessage(null);
      setNewMessage(emptyMessage);
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditMessage = (message: Message) => {
    setEditingMessage(message);
    setNewMessage({
      recipientName: message.recipientName,
      recipientType: message.recipientType,
      title: message.title,
      content: message.content,
      contactId: message.contactId,
      sendMonth: message.sendMonth,
      sendDay: message.sendDay,
      deliveryMode: message.deliveryMode
    });
    setFormError('');
    setShowEditor(true);
  };

  const handleDeleteMessage = async (id: string) => {
    if (!confirm(t.msgDeleteConfirm)) return;
    try {
      await deleteMessage(id);
      setMessages(messages.filter(msg => msg.id !== id));
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const handleDeliverySave = async (options: string[]) => {
    if (!selectedMessageForDelivery) return;
    try {
      await setMessageDelivery(selectedMessageForDelivery.id, options);
      setMessages(messages.map(m => (m.id === selectedMessageForDelivery.id ? { ...m, deliveryOptions: options } : m)));
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const handleDeliverySettings = (message: Message) => {
    setSelectedMessageForDelivery(message);
    setShowDeliveryModal(true);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20 md:pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.msgTitle}</h2>
          <p className="text-gray-600">{messages.length} {t.msgCountWritten}</p>
        </div>
        <button 
          onClick={() => setShowEditor(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden md:inline">{t.msgWrite}</span>
          <span className="md:hidden">{t.msgWriteShort}</span>
        </button>
      </div>

      {/* Message Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingMessage ? t.msgEdit : t.msgWriteNew}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.msgTitleLabel}</label>
                <input
                  type="text"
                  value={newMessage.title}
                  onChange={(e) => setNewMessage({...newMessage, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder={t.msgTitlePlaceholder}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.msgContentLabel}</label>
                {useVoiceWriting ? (
                  <VoiceWritingAssistant
                    value={newMessage.content}
                    onChange={(content) => setNewMessage({...newMessage, content})}
                    placeholder={t.voiceLetterPlaceholder}
                    onSave={handleSaveMessage}
                    showSaveButton={false}
                  />
                ) : (
                  <textarea
                    value={newMessage.content}
                    onChange={(e) => setNewMessage({...newMessage, content: e.target.value})}
                    rows={8}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder={t.msgContentPlaceholder}
                  />
                )}
                {language === 'tr' && (
                <div className="mt-2">
                  <button
                    onClick={() => setUseVoiceWriting(!useVoiceWriting)}
                    className={`text-sm px-3 py-1 rounded-lg transition-colors ${
                      useVoiceWriting 
                        ? 'bg-purple-100 text-purple-700' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {useVoiceWriting ? t.voiceToKeyboard : t.voiceToVoice}
                  </button>
                </div>
                )}
              </div>
            </div>
            {formError && <p className="text-sm text-red-600 mt-4">{formError}</p>}
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowEditor(false);
                  setEditingMessage(null);
                  setNewMessage(emptyMessage);
                  setFormError('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t.msgCancel}
              </button>
              <button
                onClick={handleSaveMessage}
                disabled={saving}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all"
              >
                {saving ? t.cSaving : editingMessage ? t.msgUpdate : t.msgSave}
              </button>
            </div>
          </div>
        </div>
      )}

      {loading && <p className="text-gray-500">{t.cLoading}</p>}
      {loadError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-700 text-sm">{loadError}</p>
        </div>
      )}

      {/* Messages Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {messages.map((message) => (
          <div key={message.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  message.recipientType === 'family' 
                    ? 'bg-secondary-100' 
                    : 'bg-primary-100'
                }`}>
                  {message.recipientType === 'family' ? (
                    <Users className="w-6 h-6 text-secondary-600" />
                  ) : (
                    <UserPlus className="w-6 h-6 text-primary-600" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{message.title}</h3>
                  <p className="text-sm text-gray-600">{message.recipientName ? `${t.msgTo} ${message.recipientName}` : <span className="text-amber-700">{d.noRecipient}</span>}</p>
                  <p className="text-xs text-primary-700 mt-0.5">{message.deliveryMode === 'on_date' && message.sendMonth && message.sendDay ? fmt(d.sendingOn, [new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(new Date(2024, message.sendMonth - 1, message.sendDay))]) : d.onDeathBadge}</p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                    message.recipientType === 'family' 
                      ? 'bg-secondary-100 text-secondary-700' 
                      : 'bg-primary-100 text-primary-700'
                  }`}>
                    {message.recipientType === 'family' ? t.msgFamily : t.msgFriend}
                  </span>
                </div>
              </div>
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleEditMessage(message)}
                  className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDeliverySettings(message)}
                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDeleteMessage(message.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-gray-700 text-sm line-clamp-3">
                {message.content}
              </p>
            </div>

            {/* Delivery Options Display */}
            {message.deliveryOptions && message.deliveryOptions.length > 0 && (
              <div className="mb-3 p-2 bg-green-50 rounded-lg">
                <p className="text-xs font-medium text-green-800 mb-1">{t.msgDeliveryMethods}</p>
                <div className="flex flex-wrap gap-1">
                  {message.deliveryOptions.map((option, index) => (
                    <span key={index} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                      {option}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
              <span>{t.msgCreated}: {new Date(message.createdAt).toLocaleDateString(locale)}</span>
              <span>{t.msgUpdated}: {new Date(message.updatedAt).toLocaleDateString(locale)}</span>
            </div>

            <div className="flex space-x-2">
              <button 
                onClick={() => handleEditMessage(message)}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all text-sm flex items-center justify-center space-x-1"
              >
                <Mail className="w-4 h-4" />
                <span>{t.msgViewEdit}</span>
              </button>
              <button 
                onClick={() => handleDeliverySettings(message)}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-3 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all text-sm flex items-center justify-center space-x-1"
              >
                <Settings className="w-4 h-4" />
                <span>{t.msgDelivery}</span>
              </button>
            </div>
          </div>
        ))}

        {/* Add New Card */}
        <div 
          onClick={() => setShowEditor(true)}
          className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-green-400 hover:bg-green-50 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[300px]"
        >
          <Plus className="w-8 h-8 text-gray-400 mb-2" />
          <p className="text-gray-600 font-medium">{t.msgWriteNew}</p>
          <p className="text-sm text-gray-500 text-center">{t.msgWriteNewHint}</p>
        </div>
      </div>

      {/* Delivery Options Modal */}
      <DeliveryOptionsModal
        isOpen={showDeliveryModal}
        onClose={() => setShowDeliveryModal(false)}
        contentType="message"
        recipientName={selectedMessageForDelivery?.recipientName || ''}
        userPlan={userPlan}
        initialOptions={selectedMessageForDelivery?.deliveryOptions}
        onSave={handleDeliverySave}
      />
    </div>
  );
}