// Google Stitch tasarımından aktarıldı: design/stitch/stitch_yar_kazan_canl_bilgi_yar_mas/6._deme_dekont/code.html
import { useState } from 'react';
import { Task, UserData } from '../App';
import ScreenHeader from './ScreenHeader';

type PaymentMethod = 'card' | 'wallet' | 'transfer';

interface PaymentScreenProps {
  user: UserData;
  task?: Task;
  onBack?: () => void;
  onComplete?: (method: PaymentMethod, receipt: File | null) => Promise<string | null>; // hata mesajı döner
}

const METHODS: { id: PaymentMethod; icon: string; label: string }[] = [
  { id: 'card', icon: 'credit_card', label: 'Kart ile Öde' },
  { id: 'wallet', icon: 'wallet', label: 'Cüzdan' },
  { id: 'transfer', icon: 'account_balance', label: 'Havale / EFT' },
];

const inputClass =
  'w-full bg-surface-container-lowest/80 text-on-surface font-body-md text-body-md px-3.5 py-3 rounded-lg placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary-container transition-all';

const PaymentScreen = ({ user, task, onBack, onComplete }: PaymentScreenProps) => {
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [receipt, setReceipt] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (method === 'transfer' && !receipt) {
      alert('Lütfen dekontunu yükle.');
      return;
    }
    setBusy(true);
    setError((await onComplete?.(method, method === 'transfer' ? receipt : null)) ?? null);
    setBusy(false);
  };

  return (
  <div className="bg-surface text-on-surface flex flex-col min-h-screen">
<ScreenHeader eyebrow="Sosyal Görev" title="Bağış Ödemesi" onBack={onBack} userName={user.name} />
<main className="flex-1 flex flex-col relative w-full max-w-md md:max-w-2xl mx-auto pt-20 pb-space-xl bg-surface">
<form onSubmit={handleSubmit} className="flex flex-col w-full px-margin-mobile gap-space-md">
{/* Özet Kartı */}
<div className="relative w-full rounded-xl bg-surface-container-high p-5 shadow-xl overflow-hidden">
<div className="absolute -top-12 -right-12 w-40 h-40 bg-primary-container/15 rounded-full blur-3xl pointer-events-none"></div>
<div className="relative z-10 flex items-center justify-between gap-3">
<div className="flex flex-col min-w-0">
<span className="text-label-sm font-label-sm uppercase tracking-wider text-on-surface-variant">Görev</span>
<span className="text-headline-sm font-headline-sm text-on-surface truncate">{task?.title ?? 'Günün görevi'}</span>
{task?.organization && <span className="text-body-sm font-body-sm text-secondary">{task.organization}</span>}
</div>
{task?.amount !== undefined && (
<div className="flex flex-col items-end shrink-0">
<span className="text-label-sm font-label-sm uppercase tracking-wider text-on-surface-variant">Tutar</span>
<div className="flex items-baseline gap-1"><span className="text-label-timer font-label-timer text-primary-container">{task.amount}</span><span className="text-headline-sm font-headline-sm text-primary">TL</span></div>
</div>
)}
</div>
</div>
{/* Ödeme Yöntemi Sekmeleri */}
<div className="grid grid-cols-3 gap-1 p-1 bg-surface-container-lowest rounded-xl">
{METHODS.map(m => (
<button key={m.id} type="button" onClick={() => setMethod(m.id)} className={`py-2.5 rounded-lg flex flex-col items-center gap-1 transition-all ${method === m.id ? 'bg-primary-container text-on-primary shadow-md' : 'text-on-surface-variant hover:text-on-surface'}`}>
<span className="material-symbols-outlined text-[18px]">{m.icon}</span>
<span className="font-label-sm text-label-sm font-bold">{m.label}</span>
</button>
))}
</div>
{method === 'card' && (
<div className="flex flex-col gap-space-sm bg-surface-container/70 rounded-xl p-space-md">
<label className="flex flex-col gap-1.5"><span className="font-label-md text-label-md">Kart Numarası</span><input className={inputClass} inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" required /></label>
<label className="flex flex-col gap-1.5"><span className="font-label-md text-label-md">Kart Üzerindeki İsim</span><input className={inputClass} autoComplete="cc-name" placeholder="Ad Soyad" required /></label>
<div className="grid grid-cols-2 gap-space-sm">
<label className="flex flex-col gap-1.5"><span className="font-label-md text-label-md">Son Kullanma</span><input className={inputClass} autoComplete="cc-exp" placeholder="AA/YY" required /></label>
<label className="flex flex-col gap-1.5"><span className="font-label-md text-label-md">CVV</span><input className={inputClass} inputMode="numeric" autoComplete="cc-csc" placeholder="000" maxLength={4} required /></label>
</div>
</div>
)}
{method === 'wallet' && (
<div className="flex flex-col gap-space-sm bg-surface-container/70 rounded-xl p-space-md">
<p className="text-body-sm font-body-sm text-on-surface-variant">Apple Pay veya Google Pay ile tek dokunuşla öde.</p>
<button type="submit" className="w-full py-3 rounded-xl bg-black text-white font-label-md text-label-md font-bold">Apple Pay ile Öde</button>
<button type="submit" className="w-full py-3 rounded-xl bg-white text-gray-900 font-label-md text-label-md font-bold">Google Pay ile Öde</button>
</div>
)}
{method === 'transfer' && (
<div className="flex flex-col gap-space-sm bg-surface-container/70 rounded-xl p-space-md">
<p className="text-body-sm font-body-sm text-on-surface-variant">Bağışını kurumun hesabına gönder, ardından dekontunu yükle. Dekont yönetici tarafından onaylanır.</p>
<label className="flex flex-col items-center justify-center p-5 rounded-xl bg-surface-container-high text-center cursor-pointer hover:bg-surface-variant/80 transition-colors">
<span className="material-symbols-outlined text-primary text-[28px] mb-1">{receipt ? 'check_circle' : 'upload_file'}</span>
<span className="font-label-lg text-label-md font-bold">{receipt ? receipt.name : 'Dekont Yükle'}</span>
<span className="font-body-sm text-body-sm text-on-surface-variant mt-1">{receipt ? 'Değiştirmek için dokun' : 'PNG, JPG veya PDF'}</span>
<input type="file" accept="image/*,application/pdf" className="hidden" onChange={e => setReceipt(e.target.files?.[0] ?? null)} />
</label>
</div>
)}
{error && <p className="text-body-sm font-body-sm text-error text-center">{error}</p>}
{/* Altyapı uyarısı: gerçek ödeme sağlayıcısı henüz bağlı değil */}
<div className="flex items-start gap-2 p-3 rounded-lg bg-surface-container-low text-on-surface-variant">
<span className="material-symbols-outlined text-[18px] text-secondary shrink-0">info</span>
<p className="text-body-sm font-body-sm">Ödeme altyapısı henüz bağlı değil; bu adım şimdilik görevini onaya gönderir, karttan para çekilmez.</p>
</div>
{method !== 'wallet' && (
<button type="submit" disabled={busy} className="disabled:opacity-40 w-full py-4 px-6 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold flex items-center justify-center gap-2 shadow-[0_8px_32px_-4px_rgba(255,107,0,0.45)] hover:brightness-110 active:scale-[0.98] transition-all">
<span className="material-symbols-outlined text-[22px]">check_circle</span>
<span>{method === 'transfer' ? 'Dekontu Onaya Gönder' : task?.amount !== undefined ? `${task.amount} TL Ödemeyi Tamamla` : 'Ödemeyi Tamamla'}</span>
</button>
)}
</form>
</main>
  </div>
  );
};

export default PaymentScreen;
