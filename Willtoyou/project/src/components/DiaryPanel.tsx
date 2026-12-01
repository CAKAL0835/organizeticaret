import { useState, useEffect } from 'react';
import { Plus, BookOpen, Users, Edit, Trash2, Settings } from 'lucide-react';
import { useLanguage, fmt } from '../i18n/LanguageContext';
import { DiaryEntry, listDiaryEntries, saveDiaryEntry, deleteDiaryEntry, listContacts, listDiaryRecipientIds, setDiaryRecipientIds } from '../lib/data';
import DiaryLimitManager from './DiaryLimitManager';
import VoiceWritingAssistant from './VoiceWritingAssistant';

interface DiaryRecipient {
  id: string;
  name: string;
  email: string;
  type: 'family' | 'friend';
  selected: boolean;
}

export default function DiaryPanel() {
  const { t, language } = useLanguage();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [recipients, setRecipients] = useState<DiaryRecipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [diaryRecipients, setDiaryRecipients] = useState<DiaryRecipient[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [showRecipientsManager, setShowRecipientsManager] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DiaryEntry | null>(null);
  const [useVoiceWriting, setUseVoiceWriting] = useState(false);
  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    content: ''
  });

  useEffect(() => {
    Promise.all([listDiaryEntries(), listContacts(), listDiaryRecipientIds()])
      .then(([diary, contacts, selectedIds]) => {
        setEntries(diary);
        const all: DiaryRecipient[] = contacts.map(c => ({
          id: c.id,
          name: c.name,
          email: c.email,
          type: c.kind,
          selected: selectedIds.includes(c.id)
        }));
        setRecipients(all);
        setDiaryRecipients(all);
      })
      .catch((e: Error) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveEntry = async () => {
    const selectedRecipientIds = diaryRecipients.filter(r => r.selected).map(r => r.id);

    if (selectedRecipientIds.length === 0) {
      alert(t.dia01);
      return;
    }
    if (!newEntry.content.trim()) return;

    setSaving(true);
    try {
      const saved = await saveDiaryEntry({ ...newEntry, recipients: selectedRecipientIds }, editingEntry?.id);
      setEntries(editingEntry ? entries.map(e => (e.id === saved.id ? saved : e)) : [saved, ...entries]);
      setShowEditor(false);
      setEditingEntry(null);
      setNewEntry({ date: new Date().toISOString().split('T')[0], content: '' });
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditEntry = (entry: DiaryEntry) => {
    setEditingEntry(entry);
    setNewEntry({
      date: entry.date,
      content: entry.content
    });
    setShowEditor(true);
  };

  const handleDeleteEntry = async (id: string) => {
    if (!confirm(t.dia02)) return;
    try {
      await deleteDiaryEntry(id);
      setEntries(entries.filter(entry => entry.id !== id));
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const handleRecipientsChange = async (updatedRecipients: DiaryRecipient[]) => {
    const previous = diaryRecipients;
    setDiaryRecipients(updatedRecipients);
    try {
      await setDiaryRecipientIds(updatedRecipients.filter(r => r.selected).map(r => r.id));
    } catch (e) {
      setDiaryRecipients(previous);
      alert((e as Error).message);
    }
  };

  const getRecipientNames = (recipientIds: string[]) => {
    return recipientIds.map(id => {
      const recipient = recipients.find(r => r.id === id);
      return recipient ? recipient.name : 'Bilinmeyen';
    }).join(', ');
  };

  const selectedRecipientsCount = diaryRecipients.filter(r => r.selected).length;
  const selectedRecipientsNames = diaryRecipients
    .filter(r => r.selected)
    .map(r => r.name)
    .join(', ');

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20 md:pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.dailyDiary}</h2>
          <p className="text-gray-600">
            {fmt(t.dia03, [entries.length, selectedRecipientsCount])}
          </p>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={() => setShowRecipientsManager(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden md:inline">{t.dia04}</span>
            <span className="md:hidden">{t.dia05}</span>
          </button>
          <button 
            onClick={() => {
              if (selectedRecipientsCount === 0) {
                alert(t.dia06);
                setShowRecipientsManager(true);
                return;
              }
              setShowEditor(true);
            }}
            className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-blue-700 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">{t.writeDiary}</span>
            <span className="md:hidden">{t.dia07}</span>
          </button>
        </div>
      </div>

      {/* Current Recipients Display */}
      {selectedRecipientsCount > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <Users className="w-5 h-5 text-green-600" />
            <div>
              <p className="font-medium text-green-900">{fmt(t.dia08, [selectedRecipientsCount])}</p>
              <p className="text-sm text-green-700">{selectedRecipientsNames}</p>
              <p className="text-xs text-green-600 mt-1">
                {t.dia09}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* No Recipients Warning */}
      {selectedRecipientsCount === 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <Settings className="w-5 h-5 text-orange-600" />
            <div>
              <p className="font-medium text-orange-900">{t.dia10}</p>
              <p className="text-sm text-orange-700">
                {t.dia11}
              </p>
              <button
                onClick={() => setShowRecipientsManager(true)}
                className="mt-2 bg-orange-600 text-white px-3 py-1 rounded text-sm hover:bg-orange-700 transition-colors"
              >
                {t.dia12}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subscription Notice */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-4">
        <div className="flex items-center space-x-3">
          <BookOpen className="w-5 h-5 text-green-600" />
          <div>
            <p className="font-medium text-green-900">{t.dia13}</p>
            <p className="text-sm text-green-700">
              {t.dia14}
            </p>
          </div>
        </div>
      </div>

      {/* Recipients Manager Modal */}
      {showRecipientsManager && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t.dia15}</h3>
              <button
                onClick={() => setShowRecipientsManager(false)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
            
            <DiaryLimitManager
              recipients={diaryRecipients}
              onRecipientsChange={handleRecipientsChange}
              maxRecipients={3}
            />
            
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowRecipientsManager(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {t.dia16}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diary Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingEntry ? t.dia17 : t.writeDiary}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.diaryDate}</label>
                <input
                  type="date"
                  value={newEntry.date}
                  onChange={(e) => setNewEntry({...newEntry, date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.diaryContent}</label>
                {useVoiceWriting ? (
                  <VoiceWritingAssistant
                    value={newEntry.content}
                    onChange={(content) => setNewEntry({...newEntry, content})}
                    placeholder={t.dia18}
                    onSave={handleSaveEntry}
                    showSaveButton={false}
                  />
                ) : (
                  <textarea
                    value={newEntry.content}
                    onChange={(e) => setNewEntry({...newEntry, content: e.target.value})}
                    rows={8}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder={t.dia19}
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
                    {useVoiceWriting ? t.dia20 : t.dia21}
                  </button>
                </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t.diaryRecipients}</label>
                <div className="bg-gray-50 rounded-lg p-3">
                  {selectedRecipientsCount > 0 ? (
                    <p className="text-sm text-gray-700">
                      {fmt(t.dia22, [selectedRecipientsNames])}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">{t.dia23}</p>
                  )}
                  <button
                    onClick={() => {
                      setShowEditor(false);
                      setShowRecipientsManager(true);
                    }}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-800 underline"
                  >
                    {t.dia24}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowEditor(false);
                  setEditingEntry(null);
                  setNewEntry({ date: new Date().toISOString().split('T')[0], content: '' });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleSaveEntry}
                disabled={saving || selectedRecipientsCount === 0 || !newEntry.content.trim()}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg hover:from-green-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {editingEntry ? t.update : t.saveDiary}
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

      {/* Diary Entries */}
      <div className="space-y-4">
        {entries.map((entry) => (
          <div key={entry.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-gradient-to-br from-green-100 to-blue-100 rounded-lg">
                  <BookOpen className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {new Date(entry.date).toLocaleDateString('tr-TR', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {fmt(t.dia25, [getRecipientNames(entry.recipients)])}
                  </p>
                </div>
              </div>
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleEditEntry(entry)}
                  className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDeleteEntry(entry.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-gray-700 line-clamp-3">
                {entry.content}
              </p>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{fmt(t.dia26, [new Date(entry.createdAt).toLocaleDateString('tr-TR')])}</span>
              <span>{fmt(t.dia27, [new Date(entry.updatedAt).toLocaleDateString('tr-TR')])}</span>
            </div>
          </div>
        ))}

        {entries.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">{t.dia28}</h3>
            {selectedRecipientsCount > 0 ? (
              <>
                <p className="text-gray-600 mb-4">
                  {t.dia29}
                </p>
                <button 
                  onClick={() => setShowEditor(true)}
                  className="bg-gradient-to-r from-green-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-blue-700 transition-all"
                >
                  {t.dia30}
                </button>
              </>
            ) : (
              <>
                <p className="text-gray-600 mb-4">
                  {t.dia31}
                </p>
                <button 
                  onClick={() => setShowRecipientsManager(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all"
                >
                  {t.dia32}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}