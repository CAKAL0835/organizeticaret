import { useLanguage, localeFor, fmt } from '../i18n/LanguageContext';
import { useState, useEffect, useRef } from 'react';
import { Plus, Video, Play, Edit, Trash2, Upload, Users, UserPlus, Settings } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { deliveryStrings } from '../i18n/delivery';
import type { Contact } from '../lib/data';
import { VideoMessage, listVideos, saveVideo, setVideoDelivery, deleteVideo, getVideoUrl } from '../lib/data';
import DeliveryOptionsModal from './DeliveryOptionsModal';

export default function VideosPanel({ startAdding = false, presetContact = null }: { startAdding?: boolean; presetContact?: Contact | null }) {
  const { t, language } = useLanguage();
  const locale = localeFor(language);
  const { profile } = useAuth();
  const d = deliveryStrings[language] ?? deliveryStrings.en;
  const [formError, setFormError] = useState('');
  const userPlan = profile?.plan === 'platinum' ? 'lifetime' : profile?.plan === 'gold' ? 'premium' : 'basic';
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [player, setPlayer] = useState<{ url: string; title: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [videos, setVideos] = useState<VideoMessage[]>([]);
  const [showUploader, setShowUploader] = useState(startAdding);
  const [editingVideo, setEditingVideo] = useState<VideoMessage | null>(null);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [selectedVideoForDelivery, setSelectedVideoForDelivery] = useState<VideoMessage | null>(null);
  const emptyVideo = { recipientName: '', recipientType: 'family' as 'family' | 'friend', title: '', description: '', contactId: null as string | null, sendMonth: null as number | null, sendDay: null as number | null, deliveryMode: 'on_death' as 'on_death' | 'on_date' };
  const [newVideo, setNewVideo] = useState(presetContact ? { ...emptyVideo, contactId: presetContact.id, recipientName: presetContact.name, recipientType: presetContact.kind } : emptyVideo);

  useEffect(() => {
    listVideos()
      .then(setVideos)
      .catch((e: Error) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setShowUploader(false);
    setEditingVideo(null);
    setFile(null);
    setNewVideo(emptyVideo);
    setFormError('');
  };

  const handleSaveVideo = async () => {
    if (!newVideo.title.trim()) return setFormError(d.titleRequired);
    if (newVideo.deliveryMode === 'on_date' && (!newVideo.sendMonth || !newVideo.sendDay)) return setFormError(d.dateRequired);
    if (!editingVideo && !file) return setFormError(t.vidDrag);
    if (file && file.size > 100 * 1024 * 1024) return setFormError(t.vidMax);
    setFormError('');
    setSaving(true);
    try {
      const saved = await saveVideo(newVideo, file, editingVideo?.id, editingVideo?.storagePath);
      setVideos(editingVideo ? videos.map(v => (v.id === saved.id ? saved : v)) : [saved, ...videos]);
      resetForm();
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handlePlay = async (video: VideoMessage) => {
    if (!video.storagePath) return;
    try {
      setPlayer({ url: await getVideoUrl(video.storagePath), title: video.title });
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const handleDeliverySave = async (options: string[]) => {
    if (!selectedVideoForDelivery) return;
    try {
      await setVideoDelivery(selectedVideoForDelivery.id, options);
      setVideos(videos.map(v => (v.id === selectedVideoForDelivery.id ? { ...v, deliveryOptions: options } : v)));
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const handleEditVideo = (video: VideoMessage) => {
    setEditingVideo(video);
    setNewVideo({
      recipientName: video.recipientName,
      recipientType: video.recipientType,
      title: video.title,
      description: video.description,
      contactId: video.contactId,
      sendMonth: video.sendMonth,
      sendDay: video.sendDay,
      deliveryMode: video.deliveryMode
    });
    setFormError('');
    setShowUploader(true);
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm(t.vidDeleteConfirm)) return;
    const video = videos.find(v => v.id === id);
    if (!video) return;
    try {
      await deleteVideo(video);
      setVideos(videos.filter(vid => vid.id !== id));
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const handleDeliverySettings = (video: VideoMessage) => {
    setSelectedVideoForDelivery(video);
    setShowDeliveryModal(true);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20 md:pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.vidTitle}</h2>
          <p className="text-gray-600">{videos.length} {t.vidCountRecorded}</p>
        </div>
        <button 
          onClick={() => setShowUploader(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden md:inline">{t.vidNew}</span>
          <span className="md:hidden">{t.vidNewShort}</span>
        </button>
      </div>

      {/* Video Uploader Modal */}
      {showUploader && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingVideo ? t.vidEdit : t.vidRecordNew}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.vidTitleLabel}</label>
                <input
                  type="text"
                  value={newVideo.title}
                  onChange={(e) => setNewVideo({...newVideo, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder={t.vidTitlePh}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.cDescription}</label>
                <textarea
                  value={newVideo.description}
                  onChange={(e) => setNewVideo({...newVideo, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder={t.vidDescPh}
                />
              </div>
              {!editingVideo && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.vidFile}</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">{t.vidDrag}</p>
                    <p className="text-sm text-gray-500 mt-1">{t.vidMax}</p>
                    <input
                      ref={fileInput}
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                    {file && <p className="text-sm text-purple-700 mt-2 break-all">{file.name}</p>}
                    <button
                      type="button"
                      onClick={() => fileInput.current?.click()}
                      className="mt-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                    >
                      {t.vidSelectFile}
                    </button>
                  </div>
                </div>
              )}
            </div>
            {formError && <p className="text-sm text-red-600 mt-4">{formError}</p>}
            <div className="flex space-x-3 mt-6">
              <button
                onClick={resetForm}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t.msgCancel}
              </button>
              <button
                onClick={handleSaveVideo}
                disabled={saving}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all"
              >
                {saving ? t.cSaving : editingVideo ? t.msgUpdate : t.msgSave}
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

      {player && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={() => setPlayer(null)}>
          <div className="bg-black rounded-xl w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <video src={player.url} controls autoPlay className="w-full rounded-xl max-h-[80vh]" />
          </div>
        </div>
      )}

      {/* Videos Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
        {videos.map((video) => (
          <div key={video.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
            <div className="relative">
              <div className="w-full h-48 bg-gradient-to-br from-purple-100 to-primary-100 flex items-center justify-center">
                <Video className="w-12 h-12 text-purple-400" />
              </div>
              <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handlePlay(video)} className="bg-white bg-opacity-90 rounded-full p-3 hover:bg-opacity-100 transition-all">
                  <Play className="w-6 h-6 text-gray-800" />
                </button>
              </div>
              <div className="absolute top-2 left-2">
                <div className={`p-1 rounded-full ${
                  video.recipientType === 'family' 
                    ? 'bg-secondary-100' 
                    : 'bg-primary-100'
                }`}>
                  {video.recipientType === 'family' ? (
                    <Users className="w-4 h-4 text-secondary-600" />
                  ) : (
                    <UserPlus className="w-4 h-4 text-primary-600" />
                  )}
                </div>
              </div>
            </div>
            
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{video.title}</h3>
                  <p className="text-sm text-gray-600">{video.recipientName ? `${t.msgTo} ${video.recipientName}` : <span className="text-amber-700">{d.noRecipient}</span>}</p>
                  <p className="text-xs text-primary-700 mt-0.5">{video.deliveryMode === 'on_date' && video.sendMonth && video.sendDay ? fmt(d.sendingOn, [new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(new Date(2024, video.sendMonth - 1, video.sendDay))]) : d.onDeathBadge}</p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                    video.recipientType === 'family' 
                      ? 'bg-secondary-100 text-secondary-700' 
                      : 'bg-primary-100 text-primary-700'
                  }`}>
                    {video.recipientType === 'family' ? t.msgFamily : t.msgFriend}
                  </span>
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleEditVideo(video)}
                    className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeliverySettings(video)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteVideo(video.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {video.description}
              </p>

              <div className="mb-3">
                <button 
                  onClick={() => handleEditVideo(video)}
                  className="text-sm text-purple-600 hover:text-purple-800 underline"
                >
                  {t.vidWatchEdit}
                </button>
              </div>
              {/* Delivery Options Display */}
              {video.deliveryOptions && video.deliveryOptions.length > 0 && (
                <div className="mb-3 p-2 bg-purple-50 rounded-lg">
                  <p className="text-xs font-medium text-purple-800 mb-1">{t.msgDeliveryMethods}</p>
                  <div className="flex flex-wrap gap-1">
                    {video.deliveryOptions.map((option, index) => (
                      <span key={index} className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs">
                        {option}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                <span>{t.msgCreated}: {new Date(video.createdAt).toLocaleDateString(locale)}</span>
              </div>
              
              <div className="flex space-x-2">
                <button className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white px-3 py-2 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all text-sm flex items-center justify-center space-x-1">
                  <Play className="w-4 h-4" />
                  <span>{t.vidWatch}</span>
                </button>
                <button 
                  onClick={() => handleDeliverySettings(video)}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-3 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all text-sm flex items-center justify-center space-x-1"
                >
                  <Settings className="w-4 h-4" />
                  <span>{t.msgDelivery}</span>
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Add New Card */}
        <div 
          onClick={() => setShowUploader(true)}
          className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-purple-400 hover:bg-purple-50 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[300px]"
        >
          <Plus className="w-8 h-8 text-gray-400 mb-2" />
          <p className="text-gray-600 font-medium">{t.vidRecordNew}</p>
          <p className="text-sm text-gray-500 text-center">{t.vidRecordHint}</p>
        </div>
      </div>

      {/* Delivery Options Modal */}
      <DeliveryOptionsModal
        isOpen={showDeliveryModal}
        onClose={() => setShowDeliveryModal(false)}
        contentType="video"
        recipientName={selectedVideoForDelivery?.recipientName || ''}
        userPlan={userPlan}
        initialOptions={selectedVideoForDelivery?.deliveryOptions}
        onSave={handleDeliverySave}
      />
    </div>
  );
}