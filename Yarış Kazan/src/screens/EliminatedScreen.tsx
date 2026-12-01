// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/8._eleme_ekran/code.html
import ScreenHeader from './ScreenHeader';

interface EliminatedScreenProps {
  liveShowTime?: string;
  onHome?: () => void;
  onOpenTask?: () => void;
}

// Elenme nedeni bilerek gösterilmez: cevapların doğru/yanlış olduğu oyuncuya açıklanmaz.
const EliminatedScreen = ({ liveShowTime, onHome, onOpenTask }: EliminatedScreenProps) => (
  <div className="bg-surface text-on-surface flex flex-col min-h-screen">
<ScreenHeader title="Canlı Yarışma" onBack={onHome} />
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-2xl mx-auto pt-20 pb-space-xl bg-surface"><div className="relative flex flex-col w-full px-margin-mobile gap-space-lg">
<div className="absolute -top-12 left-1/2 -translate-x-1/2 w-72 h-72 bg-secondary-container/10 rounded-full blur-3xl pointer-events-none"></div>
<section className="relative flex flex-col items-center text-center pt-space-md">
<div className="w-24 h-24 rounded-full bg-surface-container-high flex items-center justify-center shadow-xl mb-space-md">
<div className="w-16 h-16 rounded-full bg-surface-container-highest flex items-center justify-center">
<span className="material-symbols-outlined text-secondary text-[36px]" style={{ fontVariationSettings: "'FILL' 1" }}>hourglass_disabled</span>
</div>
</div>
<span className="text-label-sm font-label-sm uppercase tracking-widest text-secondary mb-space-xs">Yarışma Durumu</span>
<h1 className="text-headline-lg-mobile font-headline-lg-mobile text-on-surface mb-space-xs">Bu turda yarışmaya devam edemiyorsun.</h1>
<p className="text-body-md font-body-md text-on-surface-variant max-w-xs leading-relaxed">Katıldığın için teşekkür ederiz. Final canlı yayında devam ediyor; yarın yeniden şansını dene.</p>
</section>
{liveShowTime && (
<section className="rounded-xl bg-surface-container p-space-md shadow-md flex items-start gap-3">
<div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0">
<span className="material-symbols-outlined text-secondary">campaign</span>
</div>
<div className="flex flex-col">
<span className="text-label-sm font-label-sm uppercase tracking-wider text-secondary font-bold">Yarına Hazırlık</span>
<p className="text-body-md font-body-md text-on-surface mt-1">Bir sonraki yarışma duyurulduğunda ana sayfada göreceksin. Ödül hakkı için o günün görevini tamamlamayı unutma.</p>
</div>
</section>
)}
<div className="flex flex-col gap-space-sm">
<button className="w-full py-3.5 px-space-md rounded-xl bg-primary-container text-on-primary font-label-md text-label-md font-bold flex items-center justify-center gap-space-xs shadow-lg active:scale-[0.98] transition-transform" type="button" onClick={onOpenTask}>
<span className="material-symbols-outlined text-[20px]">task_alt</span>
<span>Görevlere Git</span>
</button>
<button className="w-full py-3.5 px-space-md rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md flex items-center justify-center gap-space-xs hover:bg-surface-container-highest active:scale-[0.98] transition-all" type="button" onClick={onHome}>
<span className="material-symbols-outlined text-[20px]">home</span>
<span>Ana Sayfaya Dön</span>
</button>
</div>
</div>
</main>
  </div>
);

export default EliminatedScreen;
