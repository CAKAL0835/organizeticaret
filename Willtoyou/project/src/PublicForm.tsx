import { FormEvent, useEffect, useState } from 'react';

// Herkese açık form sayfası: /?f=<kod>. Oturum gerektirmez; form tanımı ve gönderim "form" edge fonksiyonundan geçer.
interface Field {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'email' | 'phone' | 'select' | 'checkbox';
  required?: boolean;
  options?: string[];
}
interface FormDef {
  title: string;
  description: string;
  fields: Field[];
  submit_label: string;
}

const tr = (navigator.language || 'tr').toLowerCase().startsWith('tr');
const S = tr
  ? { loading: 'Yükleniyor…', gone: 'Bu form bulunamadı ya da artık yayında değil.', sending: 'Gönderiliyor…', failed: 'Gönderilemedi. Lütfen tekrar deneyin.', limited: 'Çok fazla deneme yaptınız. Biraz sonra tekrar deneyin.', fix: 'Lütfen işaretli alanları kontrol edin.', select: 'Seçiniz' }
  : { loading: 'Loading…', gone: 'This form was not found or is no longer available.', sending: 'Sending…', failed: 'Could not send. Please try again.', limited: 'Too many attempts. Please try again later.', fix: 'Please check the marked fields.', select: 'Select' };

const ENDPOINT = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/form`;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const inputCls = 'w-full px-3 py-3 border border-gray-300 rounded-xl text-base bg-white focus:outline-none focus:ring-2 focus:ring-[#0f4a49]';

export default function PublicForm({ slug }: { slug: string }) {
  const [form, setForm] = useState<FormDef | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'gone' | 'done'>('loading');
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [bad, setBad] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [hp, setHp] = useState('');

  useEffect(() => {
    fetch(`${ENDPOINT}?slug=${encodeURIComponent(slug)}`, { headers: { apikey: KEY } })
      .then(async (r) => {
        if (!r.ok) throw new Error('gone');
        setForm((await r.json()) as FormDef);
        setState('ready');
      })
      .catch(() => setState('gone'));
  }, [slug]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError('');
    const missing = form.fields
      .filter((f) => f.required && !(f.type === 'checkbox' ? values[f.id] === true : String(values[f.id] ?? '').trim()))
      .map((f) => f.id);
    if (missing.length) {
      setBad(missing);
      return setError(S.fix);
    }
    setBad([]);
    setBusy(true);
    try {
      const r = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: KEY },
        body: JSON.stringify({ slug, answers: values, hp })
      });
      const body = (await r.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string; field?: string };
      if (r.ok && body.ok) {
        setMessage(body.message ?? '');
        return setState('done');
      }
      if (r.status === 422 && body.field) {
        setBad([body.field]);
        return setError(S.fix);
      }
      setError(r.status === 429 ? S.limited : S.failed);
    } catch {
      setError(S.failed);
    } finally {
      setBusy(false);
    }
  };

  const set = (id: string, v: string | boolean) => setValues((s) => ({ ...s, [id]: v }));

  return (
    <div className="min-h-screen bg-[#f7f5f0] px-4 py-8">
      <div className="max-w-lg mx-auto">
        <p className="text-xl font-semibold text-[#0f4a49] mb-4">WillToYou</p>
        <div className="bg-white rounded-2xl border border-[#e8e2d9] p-5 md:p-8 shadow-sm">
          {state === 'loading' && <p className="text-gray-500">{S.loading}</p>}
          {state === 'gone' && <p className="text-gray-700">{S.gone}</p>}
          {state === 'done' && <p className="text-lg text-gray-800">{message}</p>}
          {state === 'ready' && form && (
            <form onSubmit={submit} noValidate className="space-y-4">
              <h1 className="text-2xl font-semibold text-gray-900">{form.title}</h1>
              {form.description && <p className="text-gray-600 whitespace-pre-wrap">{form.description}</p>}
              {form.fields.map((f) => (
                <div key={f.id}>
                  {f.type === 'checkbox' ? (
                    <label className={`flex items-start gap-3 ${bad.includes(f.id) ? 'text-red-600' : 'text-gray-800'}`}>
                      <input type="checkbox" className="mt-1 w-5 h-5" checked={values[f.id] === true} onChange={(e) => set(f.id, e.target.checked)} />
                      <span>
                        {f.label}
                        {f.required && ' *'}
                      </span>
                    </label>
                  ) : (
                    <label className="block">
                      <span className={`block text-sm font-medium mb-1 ${bad.includes(f.id) ? 'text-red-600' : 'text-gray-700'}`}>
                        {f.label}
                        {f.required && ' *'}
                      </span>
                      {f.type === 'textarea' ? (
                        <textarea className={inputCls} rows={4} maxLength={2000} value={String(values[f.id] ?? '')} onChange={(e) => set(f.id, e.target.value)} />
                      ) : f.type === 'select' ? (
                        <select className={inputCls} value={String(values[f.id] ?? '')} onChange={(e) => set(f.id, e.target.value)}>
                          <option value="">{S.select}</option>
                          {(f.options ?? []).map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          className={inputCls}
                          maxLength={2000}
                          type={f.type === 'email' ? 'email' : f.type === 'phone' ? 'tel' : 'text'}
                          inputMode={f.type === 'email' ? 'email' : f.type === 'phone' ? 'tel' : undefined}
                          value={String(values[f.id] ?? '')}
                          onChange={(e) => set(f.id, e.target.value)}
                        />
                      )}
                    </label>
                  )}
                </div>
              ))}
              {/* Bal küpü: insanlar görmez, botlar doldurur */}
              <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={hp} onChange={(e) => setHp(e.target.value)} name="website" />
              {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{error}</p>}
              <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-[#0f4a49] text-white font-semibold disabled:opacity-60">
                {busy ? S.sending : form.submit_label}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
