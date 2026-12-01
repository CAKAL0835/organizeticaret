import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Lock, X, XCircle } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { payCardStrings, payStrings } from '../i18n/pay';
import { useCurrency } from '../i18n/CurrencyContext';
import { createPayment, paymentStatus, quotePlan, type PayRequest, type PayStart, type PlanQuote } from '../lib/payments';

const money = (cents: number, currency: string, locale: string) => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100);

interface Props {
  request: PayRequest;
  onClose: () => void;
  /** Ödeme onaylandığında (sunucu bildirimi geldiğinde) çağrılır */
  onPaid: () => void;
}

type Step = 'choose' | 'loading' | 'form' | 'paying' | 'paid' | 'failed' | 'error';

const inputCls = 'w-full rounded-lg border border-gray-300 px-3 py-3 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0f4a49]';

/**
 * PayTR Direkt API ödeme penceresi. Kart formu doğrudan PayTR'ye gönderilir (form hedefi PayTR, alanlar kontrolsüz girdiler):
 * kart bilgisi ne bu uygulamanın durumunda ne de WillToYou sunucusunda bulunur. 3D Secure sayfası aşağıdaki çerçevede açılır;
 * sonuç PayTR'nin sunucuya yolladığı imzalı bildirimden gelir, burada yalnızca durum sorulur.
 */
export default function PayModal({ request, onClose, onPaid }: Props) {
  const { language } = useLanguage();
  const p = payStrings[language] ?? payStrings.en;
  const c = payCardStrings[language] ?? payCardStrings.en;
  const { formatUsd, converted } = useCurrency();
  const isPlan = request.kind === 'plan';
  const [step, setStep] = useState<Step>(isPlan ? 'choose' : 'loading');
  const [storeCard, setStoreCard] = useState(false);
  const [quote, setQuote] = useState<PlanQuote | null>(null);
  const [quoteFailed, setQuoteFailed] = useState(false);
  const [start, setStart] = useState<PayStart | null>(null);
  const [errorText, setErrorText] = useState('');
  const paidNotified = useRef(false);

  const begin = useCallback(
    async (store: boolean) => {
      setStep('loading');
      setErrorText('');
      try {
        setStart(await createPayment(request.kind === 'plan' ? { ...request, storeCard: store } : request));
        setStep('form');
      } catch (e) {
        setErrorText((e as Error).message === 'payments_not_configured' ? p.notConfigured : p.error);
        setStep('error');
      }
    },
    // istek değişmedikçe yeniden başlatılmaz
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (!isPlan) void begin(false);
  }, [isPlan, begin]);

  // Üyelikte önce güncel kurla hesaplanan TL tutarı göster; kullanıcı ne çekileceğini ödemeden önce görür
  const loadQuote = useCallback(() => {
    if (request.kind !== 'plan') return;
    setQuoteFailed(false);
    quotePlan(request.plan).then(setQuote).catch(() => setQuoteFailed(true));
  }, [request]);
  useEffect(loadQuote, [loadQuote]);

  // Sonuç, PayTR'nin sunucuya yolladığı imzalı bildirimden gelir; burada yalnızca durumu soruyoruz
  useEffect(() => {
    if (step !== 'paying' || !start) return;
    let alive = true;
    const timer = setInterval(async () => {
      const s = await paymentStatus(start.oid).catch(() => 'pending' as const);
      if (!alive) return;
      if (s === 'paid') {
        setStep('paid');
        if (!paidNotified.current) {
          paidNotified.current = true;
          onPaid();
        }
      } else if (s === 'failed') setStep('failed');
    }, 3000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [step, start, onPaid]);

  const showForm = step === 'form' || step === 'paying';

  return (
    <div className="fixed inset-0 z-[70] bg-white flex flex-col" role="dialog" aria-modal="true">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2 min-w-0">
          <Lock className="w-5 h-5 text-[#0f4a49] shrink-0" />
          <h3 className="font-semibold text-gray-900 truncate">{p.title}</h3>
          {start?.testMode && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">{p.testBadge}</span>}
        </div>
        <button onClick={onClose} aria-label={p.close} className="p-1 text-gray-500 hover:text-gray-800 shrink-0">
          <X className="w-6 h-6" />
        </button>
      </div>

      {step === 'choose' && (
        <div className="p-5 space-y-4 overflow-y-auto">
          {quote && (
            <div className="rounded-xl bg-[#f1f7f6] border border-[#cfe3e1] p-4">
              <p className="text-sm text-gray-600">{c.amountLabel}</p>
              <p className="text-3xl font-bold text-[#0f4a49]">{money(quote.amountCents, quote.currency, language)}</p>
              {quote.rate && converted && (
                <p className="text-sm text-gray-700 mt-2">
                  {formatUsd(quote.usdCents / 100)} ({money(quote.usdCents, 'USD', language)})
                </p>
              )}
              {quote.rate && (
                <p className="text-xs text-gray-600 mt-2">
                  {c.rateNote.replace('{usd}', money(quote.usdCents, 'USD', language)).replace('{rate}', quote.rate.toFixed(2))}
                </p>
              )}
            </div>
          )}
          {quoteFailed && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
              {c.quoteError}{' '}
              <button onClick={loadQuote} className="underline font-medium">
                {p.retry}
              </button>
            </div>
          )}
          <label className="flex items-start gap-3 p-4 rounded-xl border border-gray-300 cursor-pointer">
            <input type="checkbox" checked={storeCard} onChange={(e) => setStoreCard(e.target.checked)} className="mt-1 w-5 h-5 accent-[#0f4a49]" />
            <span>
              <span className="block font-medium text-gray-900">{c.autoRenew}</span>
              <span className="block text-sm text-gray-600 mt-1">{c.autoRenewHint}</span>
            </span>
          </label>
          <button
            onClick={() => void begin(storeCard)}
            disabled={!quote}
            className="w-full py-3 rounded-xl bg-[#0f4a49] text-white font-medium disabled:opacity-50"
          >
            {c.next}
          </button>
        </div>
      )}

      {step === 'loading' && <p className="p-6 text-gray-600">{p.preparing}</p>}

      {/* Kart formu: hedef PayTR'dir. Gönderildikten sonra gizlenir (kaldırılmaz) ve 3D Secure çerçevesi görünür. */}
      {start && showForm && (
        <form
          method="POST"
          action={start.action}
          target="paytr-frame"
          onSubmit={() => setStep('paying')}
          className={step === 'form' ? 'p-5 space-y-4 overflow-y-auto' : 'hidden'}
          autoComplete="on"
        >
          {Object.entries(start.fields).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          {isPlan && storeCard && <input type="hidden" name="store_card" value="1" />}
          <p className="text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg p-3">{c.cardNote}</p>
          <label className="block">
            <span className="block text-sm text-gray-700 mb-1">{c.owner}</span>
            <input name="cc_owner" required maxLength={50} autoComplete="cc-name" className={inputCls} />
          </label>
          <label className="block">
            <span className="block text-sm text-gray-700 mb-1">{c.number}</span>
            <input name="card_number" required inputMode="numeric" pattern="[0-9]{15,16}" maxLength={16} autoComplete="cc-number" className={inputCls} />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className="block text-sm text-gray-700 mb-1">{c.month}</span>
              <input name="expiry_month" required inputMode="numeric" pattern="(0?[1-9]|1[0-2])" maxLength={2} autoComplete="cc-exp-month" className={inputCls} />
            </label>
            <label className="block">
              <span className="block text-sm text-gray-700 mb-1">{c.year}</span>
              <input name="expiry_year" required inputMode="numeric" pattern="[0-9]{2}" maxLength={2} autoComplete="cc-exp-year" className={inputCls} />
            </label>
            <label className="block">
              <span className="block text-sm text-gray-700 mb-1">{c.cvv}</span>
              <input name="cvv" required inputMode="numeric" pattern="[0-9]{3,4}" maxLength={4} autoComplete="cc-csc" className={inputCls} />
            </label>
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-[#0f4a49] text-white font-medium">
            {c.payButton}
          </button>
        </form>
      )}

      {start && (
        <div className={step === 'paying' ? 'flex-1 flex flex-col' : 'hidden'}>
          <p className="px-4 py-2 text-xs text-gray-600 bg-gray-50 border-b border-gray-200">{p.secure}</p>
          <iframe name="paytr-frame" title={p.title} className="flex-1 w-full border-0" />
        </div>
      )}

      {step === 'paid' && (
        <div className="p-8 text-center space-y-3">
          <CheckCircle2 className="w-14 h-14 mx-auto text-green-600" />
          <h4 className="text-xl font-semibold text-gray-900">{p.successTitle}</h4>
          <p className="text-gray-600">{p.successBody}</p>
          <button onClick={onClose} className="px-6 py-3 rounded-xl bg-[#0f4a49] text-white font-medium">
            {p.close}
          </button>
        </div>
      )}

      {(step === 'failed' || step === 'error') && (
        <div className="p-8 text-center space-y-3">
          <XCircle className="w-14 h-14 mx-auto text-red-500" />
          <h4 className="text-xl font-semibold text-gray-900">{step === 'failed' ? p.failedTitle : p.error}</h4>
          <p className="text-gray-600">{step === 'failed' ? p.failedBody : errorText}</p>
          <div className="flex justify-center gap-3">
            <button onClick={onClose} className="px-5 py-3 rounded-xl border border-gray-300 text-gray-700">
              {p.close}
            </button>
            <button onClick={() => (isPlan ? setStep('choose') : void begin(false))} className="px-5 py-3 rounded-xl bg-[#0f4a49] text-white font-medium">
              {p.retry}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
