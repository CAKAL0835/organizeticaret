import { useEffect, useMemo, useState } from 'react';
import { Cookie, Flower2, Gift, Package, Palette, Ticket, Trash2, X, type LucideIcon } from 'lucide-react';
import { useLanguage, localeFor, fmt } from '../i18n/LanguageContext';
import { marketStrings } from '../i18n/market';
import { deliveryStrings } from '../i18n/delivery';
import { listContacts, type Contact, type DeliveryMode } from '../lib/data';
import {
  addGift,
  formatPrice,
  listGiftProducts,
  listGifts,
  pickText,
  removeGift,
  type GiftCategory,
  type GiftProduct,
  type GiftSelection
} from '../lib/market';
import { MARKET_OPEN } from '../lib/marketText';
import RecipientFields from './RecipientFields';
import PayModal from './PayModal';
import { payStrings } from '../i18n/pay';
import type { PayRequest } from '../lib/payments';

const categoryIcon: Record<GiftCategory, LucideIcon> = {
  flowers: Flower2,
  sweets: Cookie,
  keepsake: Gift,
  personalized: Palette,
  experience: Ticket,
  other: Package
};

const emptyWhen = {
  contactId: null as string | null,
  recipientName: '',
  recipientType: 'family' as 'family' | 'friend',
  sendMonth: null as number | null,
  sendDay: null as number | null,
  deliveryMode: 'on_death' as DeliveryMode
};

interface Props {
  presetContact?: Contact | null;
}

/** Hediye marketi: ürün seç, kime ve ne zaman gideceğini belirle. Ödeme bu sürümde kapalıdır. */
export default function MarketPanel({ presetContact = null }: Props) {
  const { language } = useLanguage();
  const locale = localeFor(language);
  const m = marketStrings[language] ?? marketStrings.en;
  const pay = payStrings[language] ?? payStrings.en;
  const [payReq, setPayReq] = useState<PayRequest | null>(null);
  const d = deliveryStrings[language] ?? deliveryStrings.en;

  const [products, setProducts] = useState<GiftProduct[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [gifts, setGifts] = useState<GiftSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [category, setCategory] = useState<GiftCategory | 'all'>('all');

  const [picked, setPicked] = useState<GiftProduct | null>(null);
  const [contactId, setContactId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [shipTo, setShipTo] = useState('');
  const [when, setWhen] = useState(emptyWhen);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  const load = async () => {
    try {
      const [p, c, g] = await Promise.all([listGiftProducts(), listContacts(), listGifts()]);
      setProducts(p);
      setContacts(c);
      setGifts(g);
      setLoadError('');
    } catch (e) {
      setLoadError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const shown = category === 'all' ? products : products.filter((p) => p.category === category);
  const catLabel: Record<GiftCategory, string> = {
    flowers: m.catFlowers,
    sweets: m.catSweets,
    keepsake: m.catKeepsake,
    personalized: m.catPersonalized,
    experience: m.catExperience,
    other: m.catOther
  };

  const open = (p: GiftProduct) => {
    setPicked(p);
    setContactId(presetContact?.id ?? '');
    setQuantity(1);
    setNote('');
    setShipTo('');
    setWhen(emptyWhen);
    setFormError('');
  };

  const submit = async () => {
    if (!picked) return;
    if (!contactId) return setFormError(m.needPerson);
    if (when.deliveryMode === 'on_date' && (!when.sendMonth || !when.sendDay)) return setFormError(d.dateRequired);
    setBusy(true);
    setFormError('');
    try {
      await addGift({
        contactId,
        productId: picked.id,
        quantity,
        note,
        deliveryMode: when.deliveryMode,
        sendMonth: when.sendMonth,
        sendDay: when.sendDay,
        shipTo
      });
      setPicked(null);
      setToast(m.added);
      setTimeout(() => setToast(''), 3500);
      await load();
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await removeGift(id);
      await load();
    } catch (e) {
      setLoadError((e as Error).message);
    }
  };

  const productOf = (id: string) => products.find((p) => p.id === id);
  const contactName = (id: string) => contacts.find((c) => c.id === id)?.name ?? '';
  const statusLabel: Record<GiftSelection['status'], string> = {
    selected: m.stSelected,
    paid: m.stPaid,
    preparing: m.stPreparing,
    shipped: m.stShipped,
    delivered: m.stDelivered,
    cancelled: m.stCancelled
  };
  const whenText = (g: GiftSelection) =>
    g.deliveryMode === 'on_date' && g.sendMonth && g.sendDay
      ? fmt(d.sendingOn, [new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(new Date(2024, g.sendMonth - 1, g.sendDay))])
      : d.onDeathBadge;

  const active = gifts.filter((g) => g.status !== 'cancelled');
  const totals = useMemo(() => {
    const byCurrency = new Map<string, number>();
    for (const g of active) byCurrency.set(g.currency, (byCurrency.get(g.currency) ?? 0) + g.unitPriceCents * g.quantity);
    return [...byCurrency.entries()];
  }, [active]);

  if (!MARKET_OPEN) {
    return (
      <div className="p-4 md:p-6 pb-24 md:pb-6">
        <div className="max-w-xl mx-auto text-center bg-white border border-gray-200 rounded-2xl p-8 space-y-3">
          <Gift className="w-12 h-12 mx-auto text-[#e8833f]" />
          <span className="inline-block px-3 py-1 rounded-full bg-[#fff1e3] text-[#b45f1d] text-sm font-semibold">{m.soonBadge}</span>
          <h2 className="text-2xl font-bold text-gray-900">{m.soonTitle}</h2>
          <p className="text-sm text-gray-600">{m.soonBody}</p>
        </div>
      </div>
    );
  }

  if (loading) return <div className="p-6 text-gray-500">…</div>;

  const input = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent';

  return (
    <div className="p-4 md:p-6 space-y-6 pb-24 md:pb-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">{m.title}</h2>
        <p className="text-sm text-gray-600">{m.intro}</p>
      </div>
      {loadError && <p className="text-sm text-red-600">{loadError}</p>}
      {toast && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">{toast}</p>}

      {categories.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(['all', ...categories] as (GiftCategory | 'all')[]).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-sm border ${
                category === c ? 'bg-[#0f4a49] text-white border-[#0f4a49]' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {c === 'all' ? m.catAll : catLabel[c]}
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="text-sm text-gray-500">{m.noProducts}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {shown.map((p) => {
            const Icon = categoryIcon[p.category] ?? Package;
            return (
              <div key={p.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                <div className="aspect-[16/9] bg-gradient-to-br from-[#e6f0ef] to-[#fdeedd] flex items-center justify-center">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt="" loading="lazy" className="w-full h-full object-cover" />
                  ) : (
                    <Icon className="w-12 h-12 text-[#0f4a49]/60" strokeWidth={1.4} />
                  )}
                </div>
                <div className="p-4 flex flex-col gap-2 flex-1">
                  <p className="font-semibold text-gray-900 break-words">{pickText(p.titles, language)}</p>
                  <p className="text-sm text-gray-600 break-words">{pickText(p.descriptions, language)}</p>
                  {p.needsDesign && <p className="text-xs text-amber-700">{m.designNote}</p>}
                  <div className="mt-auto pt-2 flex items-center justify-between gap-3">
                    <span className="font-semibold text-gray-900">{formatPrice(p.priceCents, p.currency, locale)}</span>
                    <button onClick={() => open(p)} className="px-4 py-2 rounded-lg bg-[#0f4a49] text-white text-sm font-medium hover:bg-[#0c3c3b] transition-colors">
                      {m.choose}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Seçtiğim hediyeler */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">{m.myGifts}</h3>
        {gifts.length === 0 ? (
          <p className="text-sm text-gray-500">{m.myGiftsEmpty}</p>
        ) : (
          <div className="space-y-3">
            {gifts.map((g) => {
              const p = productOf(g.productId);
              return (
                <div key={g.id} className="flex items-start gap-3 border border-gray-200 rounded-xl p-3">
                  <Gift className="w-5 h-5 mt-0.5 shrink-0 text-[#0f4a49]" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium text-gray-900 break-words">
                      {p ? pickText(p.titles, language) : '…'} {g.quantity > 1 && <span className="text-gray-500">× {g.quantity}</span>}
                    </p>
                    <p className="text-gray-600 break-words">{fmt(m.forPerson, [contactName(g.contactId)])}</p>
                    <p className="text-xs text-gray-500">{whenText(g)}</p>
                    {g.note && <p className="text-xs text-gray-500 break-words">“{g.note}”</p>}
                    <p className="text-xs mt-1 text-amber-700">{statusLabel[g.status]}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-gray-900">{formatPrice(g.unitPriceCents * g.quantity, g.currency, locale)}</p>
                    {g.status === 'selected' && (
                      <button onClick={() => remove(g.id)} aria-label={m.remove} title={m.remove} className="mt-1 p-1 text-gray-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {totals.length > 0 && (
              <p className="text-sm font-semibold text-gray-900 text-right">
                {m.total}: {totals.map(([cur, cents]) => formatPrice(cents, cur, locale)).join(' + ')}
              </p>
            )}
          </div>
        )}
        <p className="text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">{m.paymentInfo}</p>
        {(() => {
          const payable = gifts.filter((g) => g.status === 'selected');
          const oneCurrency = new Set(payable.map((g) => g.currency)).size === 1;
          return (
            <button
              disabled={payable.length === 0 || !oneCurrency}
              onClick={() => setPayReq({ kind: 'gift', orderIds: payable.map((g) => g.id) })}
              className="w-full py-3 rounded-xl bg-[#0f4a49] text-white font-medium hover:bg-[#0c3c3b] disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
            >
              {pay.payNow}
            </button>
          );
        })()}
      </div>

      {/* Hediye seçme penceresi */}
      {picked && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => !busy && setPicked(null)}>
          <div
            className="bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 break-words">{pickText(picked.titles, language)}</h3>
                <p className="text-sm text-gray-600">
                  {formatPrice(picked.priceCents, picked.currency, locale)} <span className="text-gray-400">/ {m.each}</span>
                </p>
              </div>
              <button onClick={() => setPicked(null)} className="p-1 text-gray-500 hover:text-gray-800" aria-label={m.cancel}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{m.whoFor}</label>
              {contacts.length === 0 ? (
                <p className="text-sm text-amber-700">{m.noContacts}</p>
              ) : (
                <select value={contactId} onChange={(e) => { setContactId(e.target.value); setFormError(''); }} className={input}>
                  <option value="">{m.pickPerson}</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{m.quantity}</label>
              <input type="number" min={1} max={10} value={quantity} onChange={(e) => setQuantity(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} className={input} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{m.noteLabel}</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} placeholder={m.notePlaceholder} className={input} />
            </div>

            <div>
              <RecipientFields hideRecipient value={when} contacts={contacts} onChange={(v) => { setWhen({ ...when, ...v }); setFormError(''); }} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{m.addressLabel}</label>
              <textarea value={shipTo} onChange={(e) => setShipTo(e.target.value)} rows={2} maxLength={500} className={input} />
              <p className="text-xs text-gray-500 mt-1">{m.addressHint}</p>
            </div>

            {formError && <p className="text-sm text-red-600">{formError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setPicked(null)} disabled={busy} className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50">
                {m.cancel}
              </button>
              <button onClick={submit} disabled={busy} className="flex-1 py-3 rounded-xl bg-[#0f4a49] text-white font-medium hover:bg-[#0c3c3b] disabled:opacity-60">
                {m.addToMine}
              </button>
            </div>
          </div>
        </div>
      )}
      {payReq && <PayModal request={payReq} onClose={() => setPayReq(null)} onPaid={() => void load()} />}
    </div>
  );
}
