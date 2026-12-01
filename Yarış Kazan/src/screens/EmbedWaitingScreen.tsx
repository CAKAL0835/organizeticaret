// Sponsor sayfasına gömülü cevap butonu (?embed=1): yarışma başlayana kadar bekleme ekranı.
// Yarışma canlıya geçince soru ekranı kendiliğinden açılır (App.tsx).
import { UserData } from '../App';
import type { Contest } from '../lib/data';
import { LOGO_URL } from './brand';

interface EmbedWaitingScreenProps {
  user: UserData;
  contest: Contest | null;
  liveShowTime: string;
  onJoin: () => void;
  onLogout: () => void;
}

const formatDay = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

const EmbedWaitingScreen = ({ user, contest, liveShowTime, onJoin, onLogout }: EmbedWaitingScreenProps) => {
  const isLive = contest?.status === 'live' || contest?.status === 'final';
  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center px-margin-mobile py-space-lg text-center gap-space-md">
      <img src={LOGO_URL} alt="Yarış Kazan" className="w-20 h-20 rounded-2xl" />
      <span className="text-label-sm font-label-sm uppercase tracking-wider text-primary">Merhaba {user.name.split(' ')[0]}</span>
      {!contest ? (
        <>
          <h1 className="text-headline-md font-headline-md">Şu an planlanmış bir yarışma yok</h1>
          <p className="text-body-md font-body-md text-on-surface-variant max-w-sm">Yarışma başladığında sorular burada görünecek ve cevabını buradan vereceksin.</p>
        </>
      ) : isLive ? (
        <>
          <h1 className="text-headline-md font-headline-md">{contest.title} canlı!</h1>
          <button
            type="button"
            onClick={onJoin}
            className="w-full max-w-sm py-3.5 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 shadow-[0_4px_24px_rgba(255,107,0,0.45)] active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined">play_circle</span>Cevaplamaya Başla
          </button>
        </>
      ) : (
        <>
          <h1 className="text-headline-md font-headline-md">{contest.title}</h1>
          <p className="text-body-md font-body-md text-on-surface-variant max-w-sm">
            {formatDay(contest.contest_date)} · {liveShowTime}. Yayın başladığında sorular burada açılacak; bu sayfayı açık tutman yeterli.
          </p>
          {contest.prize_label && <span className="text-label-timer font-label-timer text-secondary">{contest.prize_label}</span>}
        </>
      )}
      <button type="button" onClick={onLogout} className="mt-space-sm text-label-md font-label-md text-on-surface-variant underline">
        Çıkış yap
      </button>
    </div>
  );
};

export default EmbedWaitingScreen;
