// Stitch ekranlarındaki ortak üst çubuk: geri butonu, başlık, profil

// Ekran içerik genişliği: telefonda tek sütun, tablette genişler (yanlar boş kalmasın)
export const CONTENT_WIDTH = 'max-w-md md:max-w-3xl lg:max-w-5xl';

interface ScreenHeaderProps {
  title: string;
  eyebrow?: string;
  onBack?: () => void;
  userName?: string;
  onProfile?: () => void;
}

const ScreenHeader = ({ title, eyebrow, onBack, userName, onProfile }: ScreenHeaderProps) => (
  <header className="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.3)]">
    <div className={`h-16 px-space-sm flex items-center justify-between mx-auto ${CONTENT_WIDTH}`}>
      <div className="flex items-center gap-space-xs min-w-0">
        {onBack && (
          <button type="button" aria-label="Geri" onClick={onBack} className="w-11 h-11 flex items-center justify-center text-on-surface rounded-full hover:bg-surface-variant/40 transition-colors">
            <span className="material-symbols-outlined text-2xl">arrow_back_ios_new</span>
          </button>
        )}
        <div className={`flex flex-col min-w-0 ${onBack ? '' : 'pl-space-sm'}`}>
          {eyebrow && <span className="text-label-sm font-label-sm uppercase tracking-wider text-primary">{eyebrow}</span>}
          <h1 className="text-headline-sm font-headline-sm text-on-surface truncate">{title}</h1>
        </div>
      </div>
      {userName && (
        <button type="button" aria-label="Profil" onClick={onProfile} className="p-0.5 rounded-full bg-gradient-to-tr from-primary-container to-secondary shrink-0">
          <div className="w-9 h-9 rounded-full bg-surface-container-highest flex items-center justify-center font-label-md text-label-md text-on-surface">
            {userName.charAt(0).toUpperCase()}
          </div>
        </button>
      )}
    </div>
  </header>
);

export default ScreenHeader;
