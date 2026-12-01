import { useLanguage } from '../i18n/LanguageContext';
import { useState, useEffect } from 'react';
import { Plus, UserPlus, Mail, Phone, Edit, Trash2 } from 'lucide-react';
import PhoneField from './PhoneField';
import { withDial } from '../lib/dialCodes';
import { deliveryStrings } from '../i18n/delivery';
import { Contact, listContacts, saveContact, deleteContact } from '../lib/data';

export default function FriendsPanel({ onCompose }: { onCompose?: (tab: 'messages' | 'videos', contact: Contact) => void }) {
  const { t, language } = useLanguage();
  const d = deliveryStrings[language] ?? deliveryStrings.en;
  const [formError, setFormError] = useState('');
  const [phoneCode, setPhoneCode] = useState('TR');
  const [waCode, setWaCode] = useState('TR');
  const withCode = withDial;
  const [friends, setFriends] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingFriend, setEditingFriend] = useState<Contact | null>(null);
  const [newFriend, setNewFriend] = useState({
    name: '',
    email: '',
    phone: '',
    whatsapp: '',
    telegram: '',
    facebook: '',
    instagram: '',
    isTrusted: false
  });


  useEffect(() => setFormError(''), [showAddForm]);

  useEffect(() => {
    listContacts('friend')
      .then(setFriends)
      .catch((e: Error) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const emptyFriend = { name: '', email: '', phone: '', whatsapp: '', telegram: '', facebook: '', instagram: '', isTrusted: false };

  const handleAddFriend = async () => {
    if (!editingFriend && friends.length >= 20) {
      setFormError(t.frLimit);
      return;
    }
    if (!newFriend.name.trim()) {
      setFormError(d.nameRequired);
      return;
    }
    if (newFriend.isTrusted && !newFriend.email.trim()) {
      setFormError(t.trustedNeedsEmail);
      return;
    }

    setFormError('');
    setSaving(true);
    try {
      const saved = await saveContact('friend', { ...newFriend, phone: withCode(phoneCode, newFriend.phone), whatsapp: withCode(waCode, newFriend.whatsapp) }, editingFriend?.id);
      setFriends(editingFriend ? friends.map(f => (f.id === saved.id ? saved : f)) : [...friends, saved]);
      setNewFriend(emptyFriend);
      setShowAddForm(false);
      setEditingFriend(null);
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditFriend = (friend: Contact) => {
    setEditingFriend(friend);
    setNewFriend({
      name: friend.name,
      email: friend.email,
      phone: friend.phone,
      whatsapp: friend.whatsapp,
      telegram: friend.telegram,
      facebook: friend.facebook,
      instagram: friend.instagram,
      isTrusted: friend.isTrusted
    });
    setShowAddForm(true);
  };

  const handleDeleteFriend = async (id: string) => {
    if (!confirm(t.frDeleteConfirm)) return;
    try {
      await deleteContact(id);
      setFriends(friends.filter(friend => friend.id !== id));
    } catch (e) {
      alert((e as Error).message);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20 md:pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.frTitle}</h2>
          <p className="text-gray-600">{friends.length}/20 {t.frRegistered}</p>
        </div>
        {friends.length < 20 && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-4 py-2 rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">{t.frAdd}</span>
            <span className="md:hidden">{t.cAdd}</span>
          </button>
        )}
      </div>

      {/* Add Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingFriend ? t.frEditTitle : t.frNewTitle}
            </h3>
            <div className="space-y-4">
              {/* Basic Information */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.cFullName}</label>
                  <input
                    type="text"
                    value={newFriend.name}
                    onChange={(e) => setNewFriend({...newFriend, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder={t.cFullNamePh}
                    required
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.cEmail}</label>
                <input
                  type="email"
                  value={newFriend.email}
                  onChange={(e) => setNewFriend({...newFriend, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="example@email.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.cPhone}</label>
                <PhoneField iso={phoneCode} onIso={setPhoneCode} value={newFriend.phone} onValue={(v) => setNewFriend({ ...newFriend, phone: v })} ringClass="focus:ring-primary-500" showPicker onPicked={(n) => setNewFriend((m) => (m.name ? m : { ...m, name: n }))} />
              </div>

              {/* Additional Contact Methods */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">{t.cExtraContact}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                    <PhoneField iso={waCode} onIso={setWaCode} value={newFriend.whatsapp} onValue={(v) => setNewFriend({ ...newFriend, whatsapp: v })} ringClass="focus:ring-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telegram</label>
                    <input
                      type="text"
                      value={newFriend.telegram}
                      onChange={(e) => setNewFriend({...newFriend, telegram: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder={t.cUsernamePh}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Facebook</label>
                    <input
                      type="text"
                      value={newFriend.facebook}
                      onChange={(e) => setNewFriend({...newFriend, facebook: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder={t.cFacebookPh}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Instagram</label>
                    <input
                      type="text"
                      value={newFriend.instagram}
                      onChange={(e) => setNewFriend({...newFriend, instagram: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder={t.cUsernamePh}
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-3 p-3 rounded-xl bg-primary-50 border border-primary-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newFriend.isTrusted}
                  onChange={(e) => setNewFriend({ ...newFriend, isTrusted: e.target.checked })}
                  className="mt-1 w-4 h-4 accent-primary-500"
                />
                <span>
                  <span className="block text-sm font-medium text-gray-900">{t.trustedLabel}</span>
                  <span className="block text-xs text-gray-600 mt-0.5">{t.trustedHint}</span>
                </span>
              </label>

              <p className="text-xs text-gray-500">{t.cRequired}</p>
            </div>
            {formError && <p className="text-sm text-red-600 mt-4">{formError}</p>}
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setEditingFriend(null);
                  setNewFriend({ 
                    name: '', email: '', phone: '',
                    whatsapp: '', telegram: '', facebook: '', instagram: '', isTrusted: false
                  });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t.msgCancel}
              </button>
              <button
                onClick={handleAddFriend}
                disabled={saving}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all"
              >
                {saving ? t.cSaving : editingFriend ? t.msgUpdate : t.cAdd}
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

      {/* Friends Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {friends.map((friend) => (
          <div key={friend.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full flex items-center justify-center">
                  <UserPlus className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">{friend.name}{friend.isTrusted && (<span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-medium">{t.trustedBadge}</span>)}</h3>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-700">
                {t.msgFriend}
                  </span>
                </div>
              </div>
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-100 rounded-lg transition-colors" onClick={() => handleEditFriend(friend)}>
                  <Edit className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors" onClick={() => handleDeleteFriend(friend.id)}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2 text-gray-600">
                <Mail className="w-4 h-4" />
                <span>{friend.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <Phone className="w-4 h-4" />
                <span>{friend.phone}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex space-x-2">
                <button onClick={() => onCompose?.('videos', friend)} className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-3 py-2 rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all text-sm">
                {t.cRecordVideo}
                </button>
                <button onClick={() => onCompose?.('messages', friend)} className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all text-sm">
                {t.cWriteLetter}
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Add New Card */}
        {friends.length < 20 && (
          <div 
            onClick={() => setShowAddForm(true)}
            className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-primary-400 hover:bg-primary-50 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[200px]"
          >
            <Plus className="w-8 h-8 text-gray-400 mb-2" />
            <p className="text-gray-600 font-medium">{t.frAddNew}</p>
            <p className="text-sm text-gray-500">{t.frMoreLeft.replace('{n}', String(20 - friends.length))}</p>
          </div>
        )}
      </div>
    </div>
  );
}