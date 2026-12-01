import { useLanguage } from '../i18n/LanguageContext';
import { useState, useEffect } from 'react';
import { Plus, Mail, Phone, Edit, Trash2, HandHeart } from 'lucide-react';
import PhoneField from './PhoneField';
import { withDial } from '../lib/dialCodes';
import { deliveryStrings } from '../i18n/delivery';
import { Contact, listContacts, saveContact, deleteContact } from '../lib/data';

export default function FamilyPanel({ startAdding = false, onCompose }: { startAdding?: boolean; onCompose?: (tab: 'messages' | 'videos', contact: Contact) => void }) {
  const { t, language } = useLanguage();
  const d = deliveryStrings[language] ?? deliveryStrings.en;
  const [formError, setFormError] = useState('');
  const [phoneCode, setPhoneCode] = useState('TR');
  const [waCode, setWaCode] = useState('TR');
  const withCode = withDial;
  const [family, setFamily] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [showAddForm, setShowAddForm] = useState(startAdding);
  const [editingMember, setEditingMember] = useState<Contact | null>(null);
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    phone: '',
    relationship: '',
    whatsapp: '',
    telegram: '',
    facebook: '',
    instagram: '',
    isTrusted: false
  });

  const relLabel = (rel: string) => ({ Spouse: t.relSpouse, Mother: t.relMother, Father: t.relFather, Son: t.relSon, Daughter: t.relDaughter, Sibling: t.relSibling, Other: t.relOther } as Record<string, string>)[rel] || rel;
  const relationships = ['Spouse', 'Mother', 'Father', 'Son', 'Daughter', 'Sibling', 'Other'];

  useEffect(() => setFormError(''), [showAddForm]);

  useEffect(() => {
    listContacts('family')
      .then(setFamily)
      .catch((e: Error) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const emptyMember = { name: '', email: '', phone: '', relationship: '', whatsapp: '', telegram: '', facebook: '', instagram: '', isTrusted: false };

  const handleAddMember = async () => {
    if (!editingMember && family.length >= 20) {
      setFormError(t.famLimit);
      return;
    }
    if (!newMember.name.trim()) {
      setFormError(d.nameRequired);
      return;
    }
    if (newMember.isTrusted && !newMember.email.trim()) {
      setFormError(t.trustedNeedsEmail);
      return;
    }

    setFormError('');
    setSaving(true);
    try {
      const saved = await saveContact('family', { ...newMember, phone: withCode(phoneCode, newMember.phone), whatsapp: withCode(waCode, newMember.whatsapp) }, editingMember?.id);
      setFamily(editingMember ? family.map(m => (m.id === saved.id ? saved : m)) : [...family, saved]);
      setNewMember(emptyMember);
      setShowAddForm(false);
      setEditingMember(null);
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditMember = (member: Contact) => {
    setEditingMember(member);
    setNewMember({
      name: member.name,
      email: member.email,
      phone: member.phone,
      relationship: member.relationship,
      whatsapp: member.whatsapp,
      telegram: member.telegram,
      facebook: member.facebook,
      instagram: member.instagram,
      isTrusted: member.isTrusted
    });
    setShowAddForm(true);
  };

  const handleDeleteMember = async (id: string) => {
    if (!confirm(t.famDeleteConfirm)) return;
    try {
      await deleteContact(id);
      setFamily(family.filter(member => member.id !== id));
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const getRelationshipColor = (relationship: string) => {
    switch (relationship.toLowerCase()) {
      case 'spouse': return 'bg-red-100 text-red-700';
      case 'son': case 'daughter': return 'bg-blue-100 text-blue-700';
      case 'mother': case 'father': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20 md:pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.famTitle}</h2>
          <p className="text-gray-600">{family.length}/20 {t.famRegistered}</p>
        </div>
        {family.length < 20 && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-secondary-500 to-secondary-600 text-white px-4 py-2 rounded-lg hover:from-secondary-600 hover:to-secondary-700 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">{t.famAdd}</span>
            <span className="md:hidden">{t.cAdd}</span>
          </button>
        )}
      </div>

      {/* Add Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingMember ? t.famEditTitle : t.famNewTitle}
            </h3>
            <div className="space-y-4">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.cFullName}</label>
                  <input
                    type="text"
                    value={newMember.name}
                    onChange={(e) => setNewMember({...newMember, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-transparent"
                    placeholder={t.cFullNamePh}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.famRelationship}</label>
                  <select
                    value={newMember.relationship}
                    onChange={(e) => setNewMember({...newMember, relationship: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-transparent"
                    required
                  >
                    <option value="">{t.famSelectRelationship}</option>
                    {relationships.map(rel => (
                      <option key={rel} value={rel}>{relLabel(rel)}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.cEmail}</label>
                <input
                  type="email"
                  value={newMember.email}
                  onChange={(e) => setNewMember({...newMember, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-transparent"
                  placeholder="example@email.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.cPhone}</label>
                <PhoneField iso={phoneCode} onIso={setPhoneCode} value={newMember.phone} onValue={(v) => setNewMember({ ...newMember, phone: v })} ringClass="focus:ring-secondary-500" showPicker onPicked={(n) => setNewMember((m) => (m.name ? m : { ...m, name: n }))} />
              </div>

              {/* Additional Contact Methods */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">{t.cExtraContact}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                    <PhoneField iso={waCode} onIso={setWaCode} value={newMember.whatsapp} onValue={(v) => setNewMember({ ...newMember, whatsapp: v })} ringClass="focus:ring-secondary-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telegram</label>
                    <input
                      type="text"
                      value={newMember.telegram}
                      onChange={(e) => setNewMember({...newMember, telegram: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-transparent"
                      placeholder={t.cUsernamePh}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Facebook</label>
                    <input
                      type="text"
                      value={newMember.facebook}
                      onChange={(e) => setNewMember({...newMember, facebook: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-transparent"
                      placeholder={t.cFacebookPh}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Instagram</label>
                    <input
                      type="text"
                      value={newMember.instagram}
                      onChange={(e) => setNewMember({...newMember, instagram: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-transparent"
                      placeholder={t.cUsernamePh}
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-3 p-3 rounded-xl bg-primary-50 border border-primary-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newMember.isTrusted}
                  onChange={(e) => setNewMember({ ...newMember, isTrusted: e.target.checked })}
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
                  setEditingMember(null);
                  setNewMember({ 
                    name: '', email: '', phone: '', relationship: '',
                    whatsapp: '', telegram: '', facebook: '', instagram: '', isTrusted: false
                  });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t.msgCancel}
              </button>
              <button
                onClick={handleAddMember}
                disabled={saving}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-secondary-500 to-secondary-600 text-white rounded-lg hover:from-secondary-600 hover:to-secondary-700 transition-all"
              >
                {saving ? t.cSaving : editingMember ? t.msgUpdate : t.cAdd}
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

      {/* Family Members Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {family.map((member) => (
          <div key={member.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="relative w-12 h-12 bg-gradient-to-br from-secondary-100 to-primary-100 rounded-full flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full opacity-20"></div>
                  <HandHeart className="w-6 h-6 text-secondary-600 relative z-10" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">{member.name}{member.isTrusted && (<span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-medium">{t.trustedBadge}</span>)}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRelationshipColor(member.relationship)}`}>
                    {relLabel(member.relationship)}
                  </span>
                </div>
              </div>
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2 text-gray-400 hover:text-secondary-600 hover:bg-secondary-100 rounded-lg transition-colors" onClick={() => handleEditMember(member)}>
                  <Edit className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors" onClick={() => handleDeleteMember(member.id)}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2 text-gray-600">
                <Mail className="w-4 h-4" />
                <span>{member.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <Phone className="w-4 h-4" />
                <span>{member.phone}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex space-x-2">
                <button onClick={() => onCompose?.('videos', member)} className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-3 py-2 rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all text-sm">
                {t.cRecordVideo}
                </button>
                <button onClick={() => onCompose?.('messages', member)} className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all text-sm">
                {t.cWriteLetter}
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Add New Card */}
        {family.length < 20 && (
          <div 
            onClick={() => setShowAddForm(true)}
            className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-secondary-400 hover:bg-secondary-50 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[200px]"
          >
            <Plus className="w-8 h-8 text-gray-400 mb-2" />
            <p className="text-gray-600 font-medium">{t.famAdd}</p>
            <p className="text-sm text-gray-500">{t.famMoreLeft.replace('{n}', String(20 - family.length))}</p>
          </div>
        )}
      </div>
    </div>
  );
}