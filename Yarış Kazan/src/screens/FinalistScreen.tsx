// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/9._son_10_finalist/code.html
import { useState } from 'react';
import { UserData } from '../App';
import ScreenHeader from './ScreenHeader';

interface FinalistScreenProps {
  user: UserData;
  onExit?: () => void;
}

// Son 10 kişi telefondan görüntülü olarak canlı yayına bağlanır; bağlantıyı yayın ekibi kurar.
const FinalistScreen = ({ user, onExit }: FinalistScreenProps) => {
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);

  const control = (on: boolean, onIcon: string, offIcon: string, label: string, toggle: () => void) => (
    <button type="button" onClick={toggle} className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl transition-colors ${on ? 'bg-surface-container-high text-on-surface' : 'bg-error-container/40 text-error'}`}>
      <span className="material-symbols-outlined">{on ? onIcon : offIcon}</span>
      <span className="text-label-sm font-label-sm">{label}</span>
    </button>
  );

  return (
  <div className="bg-surface text-on-surface flex flex-col min-h-screen">
<ScreenHeader title="Büyük Final" onBack={onExit} />
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-2xl mx-auto pt-20 pb-space-xl bg-surface"><div className="flex flex-col w-full px-margin-mobile gap-space-md">
<section className="relative w-full rounded-xl bg-gradient-to-b from-surface-container-high to-surface-container p-5 text-center overflow-hidden">
<div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none"></div>
<div className="relative flex flex-col items-center gap-2">
<span className="material-symbols-outlined text-secondary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>emoji_events</span>
<h1 className="text-headline-lg-mobile font-headline-lg-mobile">Tebrikler, son 10 kişidesin!</h1>
<p className="text-body-md font-body-md text-on-surface-variant">Birazdan telefonundan görüntülü olarak canlı yayına bağlanacaksın. Tek kişi kalana kadar sorular canlı devam edecek.</p>
</div>
</section>
{/* Kendi kamera kutun */}
<section className="relative w-full aspect-[3/4] rounded-xl bg-surface-container-lowest overflow-hidden flex items-center justify-center ring-2 ring-secondary">
{cameraOn ? (
<div className="flex flex-col items-center gap-2 text-on-surface-variant">
<div className="w-24 h-24 rounded-full bg-surface-container-highest flex items-center justify-center text-headline-xl font-headline-xl text-on-surface">{user.name.charAt(0).toUpperCase()}</div>
<span className="text-body-sm font-body-sm">Yayın bağlantısı bekleniyor...</span>
</div>
) : (
<div className="flex flex-col items-center gap-2 text-on-surface-variant">
<span className="material-symbols-outlined text-5xl">videocam_off</span>
<span className="text-body-sm font-body-sm">Kameran kapalı</span>
</div>
)}
<div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/80 backdrop-blur-md">
<span className="text-label-sm font-label-sm font-bold">{user.name}{user.city ? ` (${user.city})` : ''}</span>
</div>
</section>
<div className="flex gap-space-sm">
{control(micOn, 'mic', 'mic_off', 'Mikrofon', () => setMicOn(!micOn))}
{control(cameraOn, 'videocam', 'videocam_off', 'Kamera', () => setCameraOn(!cameraOn))}
</div>
</div>
</main>
  </div>
  );
};

export default FinalistScreen;
