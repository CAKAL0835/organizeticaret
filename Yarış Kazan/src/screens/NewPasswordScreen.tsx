// Şifre sıfırlama bağlantısından dönen kullanıcı yeni şifresini burada belirler.
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { LOGO_URL } from './brand';

interface NewPasswordScreenProps {
  onDone: () => void;
}

const NewPasswordScreen = ({ onDone }: NewPasswordScreenProps) => {
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setError('Şifre en az 6 karakter olmalı.');
    if (password !== again) return setError('Şifreler aynı değil.');
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message.includes('different') ? 'Yeni şifre eskisinden farklı olmalı.' : updateError.message);
      return;
    }
    alert('Şifren güncellendi.');
    onDone();
  };

  const field = 'w-full rounded-xl bg-surface-container-high text-on-surface px-4 py-3.5 outline-none focus:ring-2 focus:ring-primary-container';

  return (
    <div className="bg-surface text-on-surface pt-safe pb-safe min-h-screen flex flex-col items-center justify-center px-margin-mobile">
      <form onSubmit={submit} className="w-full max-w-sm flex flex-col gap-4">
        <img alt="Yarış Kazan" className="w-28 h-28 object-contain self-center" src={LOGO_URL} />
        <h1 className="text-headline-md font-headline-md text-center">Yeni Şifre Belirle</h1>
        <p className="text-body-sm font-body-sm text-on-surface-variant text-center">E-postan doğrulandı. Hesabın için yeni bir şifre yaz.</p>
        {error && <p className="text-body-sm font-body-sm text-error text-center">{error}</p>}
        <input className={field} type="password" placeholder="Yeni şifre" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
        <input className={field} type="password" placeholder="Yeni şifre (tekrar)" autoComplete="new-password" value={again} onChange={e => setAgain(e.target.value)} />
        <button type="submit" disabled={busy} className="w-full py-3.5 rounded-xl bg-primary-container text-on-primary font-headline-sm text-headline-sm font-bold disabled:opacity-50">
          {busy ? 'Kaydediliyor...' : 'Şifreyi Kaydet'}
        </button>
        <button type="button" onClick={onDone} disabled={busy} className="text-body-sm font-body-sm text-on-surface-variant py-2">Vazgeç</button>
      </form>
    </div>
  );
};

export default NewPasswordScreen;
