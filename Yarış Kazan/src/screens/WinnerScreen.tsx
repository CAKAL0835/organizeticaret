// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/10._kazanan/code.html
import { useState } from 'react';
import { UserData } from '../App';
import ScreenHeader from './ScreenHeader';
import type { Payout } from '../lib/data';

interface WinnerScreenProps {
  user: UserData;
  onHome?: () => void;
  payout: Payout | null;
  onConfirmIban?: (iban: string) => Promise<string | null>; // hata mesajı döner
}

const inputClass =
  'w-full bg-surface-container-lowest/80 text-on-surface font-body-md text-body-md px-3.5 py-3 rounded-lg placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary-container transition-all';

const WinnerScreen = ({ user, payout, onHome, onConfirmIban }: WinnerScreenProps) => {
  const [iban, setIban] = useState('TR');
  const [confirmed, setConfirmed] = useState(payout ? payout.status !== 'awaiting_iban' : false);
  const [error, setError] = useState<string | null>(null);
  // Ödül para değilse (ürün) IBAN istenmez; ekip kazananla iletişime geçer
  const isCash = !payout || payout.amount > 0;
  // Ödeme saati yönetim ayarından gelir (payout.scheduled_for), varsayılan 08:30
  const payTime = payout?.scheduled_for
    ? new Date(payout.scheduled_for).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    : '08:30';
  const prizeText = payout?.prize_label || (payout ? `₺${payout.amount.toLocaleString('tr-TR')}` : 'Büyük Ödül');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = iban.replace(/\s/g, '').toUpperCase();
    if (!/^TR\d{24}$/.test(normalized)) {
      alert('Lütfen TR ile başlayan 26 karakterlik geçerli bir IBAN gir.');
      return;
    }
    const message = (await onConfirmIban?.(normalized)) ?? null;
    setError(message);
    if (!message) setConfirmed(true);
  };

  return (
  <div className="bg-surface text-on-surface flex flex-col min-h-screen">
<ScreenHeader title="Ödülün" onBack={onHome} />
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-2xl mx-auto pt-20 pb-space-xl bg-surface"><div className="flex flex-col w-full px-margin-mobile gap-space-md">
<section className="relative w-full rounded-xl bg-gradient-to-b from-surface-container-high to-surface-container p-6 text-center overflow-hidden">
<div className="absolute -top-16 left-1/2 -translate-x-1/2 w-72 h-72 bg-secondary-container/25 rounded-full blur-3xl pointer-events-none"></div>
<div className="relative flex flex-col items-center gap-2">
<span className="material-symbols-outlined text-secondary text-6xl" style={{ fontVariationSettings: "'FILL' 1" }}>military_tech</span>
<span className="text-label-sm font-label-sm uppercase tracking-widest text-secondary">Tebrikler {user.name.split(' ')[0]}!</span>
<span className="text-headline-xl font-headline-xl text-secondary">{prizeText}</span>
<span className="text-headline-sm font-headline-sm">Kazandın!</span>
</div>
</section>
<section className="flex items-start gap-3 rounded-xl bg-surface-container-high p-4">
<div className="w-10 h-10 rounded-lg bg-secondary-container/20 text-secondary flex items-center justify-center shrink-0">
<span className="material-symbols-outlined">schedule</span>
</div>
<div>
<span className="text-headline-sm font-headline-sm">Ödül Aktarım Zamanı</span>
<p className="text-body-md font-body-md text-on-surface-variant mt-1">{isCash ? `Ödülün yarın sabah saat ${payTime}'da banka hesabına yatırılacak.` : 'Ödülünün teslimi için ekibimiz kayıtlı telefon numaran üzerinden seninle iletişime geçecek.'}</p>
</div>
</section>
{isCash && (
<form onSubmit={handleSubmit} className="flex flex-col gap-space-sm rounded-xl bg-surface-container-high p-4">
<span className="text-headline-sm font-headline-sm flex items-center gap-2"><span className="material-symbols-outlined text-primary">account_balance</span>IBAN Onayı</span>
<label className="flex flex-col gap-1.5">
<span className="font-label-md text-label-md text-on-surface-variant">Hesap Sahibi</span>
<input className={inputClass} value={user.name} readOnly />
</label>
<label className="flex flex-col gap-1.5">
<span className="font-label-md text-label-md text-on-surface-variant">IBAN Numarası</span>
<input className={`${inputClass} font-label-currency tracking-wider`} value={iban} onChange={e => setIban(e.target.value)} placeholder="TR00 0000 0000 0000 0000 0000 00" maxLength={32} disabled={confirmed} required />
</label>
<p className="text-body-sm font-body-sm text-on-surface-variant">Yalnızca kendi adına kayıtlı TL hesabını gir.</p>
{error && <p className="text-body-sm font-body-sm text-error">{error}</p>}
{confirmed ? (
<div className="flex items-center gap-2 p-3 rounded-lg bg-tertiary-container/20 text-tertiary">
<span className="material-symbols-outlined">done_all</span>
<span className="text-body-sm font-body-sm">IBAN'ın kaydedildi. Ödülün yarın {payTime}'da hesabında olacak.</span>
</div>
) : (
<button type="submit" className="w-full py-3.5 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 shadow-[0_8px_32px_-4px_rgba(255,107,0,0.45)] active:scale-[0.98] transition-all">
<span className="material-symbols-outlined">send_money</span>IBAN'ı Onayla
</button>
)}
</form>
)}
</div>
</main>
  </div>
  );
};

export default WinnerScreen;
