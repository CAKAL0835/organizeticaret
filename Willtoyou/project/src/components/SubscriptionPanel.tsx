import { useCallback, useEffect, useState } from 'react';
import { Crown, Check, AlertTriangle, CreditCard, Star, Shield } from 'lucide-react';
import { useLanguage, fmt } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';
import { useAppConfig } from '../hooks/useAppConfig';
import { payCardStrings, payStrings, currencyStrings } from '../i18n/pay';
import { useCurrency } from '../i18n/CurrencyContext';
import CurrencyPicker from './CurrencyPicker';
import { getAutoRenew, setAutoRenew, type AutoRenew, type PayRequest } from '../lib/payments';
import PayModal from './PayModal';

export default function SubscriptionPanel() {
  const { t, language } = useLanguage();
  const { content } = useAppConfig();
  const { profile, refreshProfile } = useAuth();
  const pay = payStrings[language] ?? payStrings.en;
  const card = payCardStrings[language] ?? payCardStrings.en;
  const cs = currencyStrings[language] ?? currencyStrings.en;
  const { formatUsd, converted } = useCurrency();
  const [payReq, setPayReq] = useState<PayRequest | null>(null);
  const [renew, setRenew] = useState<AutoRenew | null>(null);
  const loadRenew = useCallback(() => void getAutoRenew().then(setRenew).catch(() => setRenew(null)), []);
  useEffect(loadRenew, [loadRenew]);
  const planKeys = ['silver', 'platinum', 'gold'] as const;
  
  // Get pricing from admin content or use defaults
  const pricing = content.pricing || {
    silver: { current: 3, original: 6 },
    platinum: { current: 5, original: 10 },
    gold: { current: 10, original: 20 },
    discountPercentage: 50,
    campaignEndDate: ''
  };
  
  // Get limits from admin content or use defaults
  const limits = content.limits || {
    silver: { people: 3, messages: 3, videos: 0 },
    platinum: { people: 5, messages: 3, videos: 2 },
    gold: { people: 20, messages: 10, videos: 10, scheduledMessages: 4, scheduledVideos: 4 }
  };
  
  // Get features from admin content or use defaults
  const features = content.features || {
    diaryFeature: {
      goldIncluded: true,
      platinumAddonPrice: 5,
      maxRecipients: 3
    }
  };

  const planKey = profile?.plan ?? 'free';
  const planNames: Record<string, string> = { free: 'Ücretsiz', silver: 'Gümüş', platinum: 'Platin', gold: 'Altın' };
  const planPrice = planKey === 'free' ? null : pricing[planKey as 'silver' | 'platinum' | 'gold'];
  const daysLeft = profile?.subscription_end
    ? Math.max(0, Math.ceil((new Date(profile.subscription_end).getTime() - Date.now()) / 86_400_000))
    : 0;
  const campaignActive = Boolean(pricing.campaignEndDate) && new Date(pricing.campaignEndDate).getTime() > Date.now();

  const isFree = planKey === 'free';
  const hasEnd = !isFree && Boolean(profile?.subscription_end);

  const currentPlan = {
    name: planNames[planKey],
    price: planPrice ? formatUsd(planPrice.current) : formatUsd(0),
    originalPrice: planPrice ? formatUsd(planPrice.original) : '',
    period: t.sub01,
    daysLeft,
    features: [
      t.sub02,
      t.sub03,
      t.sub04,
      t.sub05
    ]
  };

  const plans = [
    {
      name: t.sub06,
      price: formatUsd(pricing.silver.current),
      originalPrice: formatUsd(pricing.silver.original),
      period: t.sub07,
      popular: false,
      features: [
        t.sub08,
        t.sub09,
        t.sub10,
        t.sub11,
        t.sub12
      ],
      limits: limits.silver
    },
    {
      name: t.sub13,
      price: formatUsd(pricing.platinum.current),
      originalPrice: formatUsd(pricing.platinum.original),
      period: t.sub14,
      popular: true,
      features: [
        t.sub15,
        t.sub16,
        t.sub17,
        t.sub18,
        t.sub19,
        t.sub20
      ],
      limits: limits.platinum
    },
    {
      name: t.sub21,
      price: formatUsd(pricing.gold.current),
      originalPrice: formatUsd(pricing.gold.original),
      period: t.sub22,
      popular: false,
      features: [
        t.sub23,
        t.sub24,
        t.sub25,
        t.sub26,
        t.sub27,
        t.sub28,
        t.sub29,
        t.sub30
      ],
      limits: limits.gold
    }
  ];

  return (
    <div className="p-4 md:p-6 space-y-6 pb-20 md:pb-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.subscriptionStatus}</h2>
        <p className="text-gray-600">{t.managePremiumMembership}</p>
      </div>

      <div className="max-w-xs">
        <CurrencyPicker />
        {converted && <p className="text-xs text-gray-600 mt-2">{cs.note}</p>}
      </div>

      {/* Campaign Notice */}
      {campaignActive && (
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 rounded-xl p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-red-900">{fmt(t.sub38, [pricing.discountPercentage])}</h3>
              <p className="text-red-700">{fmt(t.sub39, [new Date(pricing.campaignEndDate).toLocaleDateString('tr-TR')])}</p>
            </div>
          </div>
        </div>
      )}

      {/* Current Subscription Status */}
      <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-xl p-6 border border-primary-200">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-secondary-600 rounded-lg">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{currentPlan.name} {t.membership}</h3>
              {!isFree && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-bold text-green-600">{currentPlan.price}</span>
                  {campaignActive && <span className="text-sm line-through text-gray-500">{currentPlan.originalPrice}</span>}
                  {campaignActive && <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">{fmt(t.sub40, [pricing.discountPercentage])}</span>}
                </div>
              )}
            </div>
          </div>
          {hasEnd && (
            <div className="text-right">
              <p className="text-sm text-gray-600">{t.daysRemaining}</p>
              <p className="text-2xl font-bold text-primary-600">{fmt(t.sub41, [currentPlan.daysLeft])}</p>
            </div>
          )}
        </div>

        {hasEnd && currentPlan.daysLeft <= 7 && (
          <div className="bg-orange-100 border border-orange-200 rounded-lg p-3 mb-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <p className="text-orange-800 font-medium">{t.sub42}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {currentPlan.features.slice(0, 4).map((feature, index) => (
            <div key={index} className="flex items-center space-x-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm text-gray-700">{feature}</span>
            </div>
          ))}
        </div>

        {!isFree && renew && (
          <div className="mt-4 rounded-lg border border-gray-200 bg-white/70 p-3 text-sm text-gray-700 flex flex-wrap items-center justify-between gap-2">
            <span>{renew.auto_renew ? card.renewOn : card.renewOff}</span>
            <button
              onClick={() => void setAutoRenew(!renew.auto_renew).then(loadRenew)}
              className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-800 hover:bg-gray-50"
            >
              {renew.auto_renew ? card.turnOff : card.turnOn}
            </button>
            {renew.fail_count > 0 && <p className="w-full text-orange-700">{card.renewFailed}</p>}
          </div>
        )}

        {!isFree && (
        <div className="flex space-x-3 mt-4">
            <button
              onClick={() => setPayReq({ kind: 'plan', plan: planKey as 'silver' | 'platinum' | 'gold' })}
              className="flex-1 bg-[#0f4a49] text-white px-4 py-2 rounded-lg hover:bg-[#0c3c3b] transition-colors"
            >
              {pay.buy}
            </button>
            <button disabled className="px-4 py-2 border border-gray-200 text-gray-400 rounded-lg cursor-not-allowed">
              {t.viewInvoice}
            </button>
          </div>
        )}
      </div>

      {/* Annual Payment Advantages */}
      <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-green-600 rounded-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{t.sub43}</h3>
        </div>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-green-600" />
            <span className="text-sm text-gray-700">{t.sub44}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-green-600" />
            <span className="text-sm text-gray-700">{t.sub45}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-green-600" />
            <span className="text-sm text-gray-700">{t.sub46}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-green-600" />
            <span className="text-sm text-gray-700">{t.sub47}</span>
          </div>
        </div>
      </div>

      {/* Gold Membership Advantages */}
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-yellow-600 rounded-lg">
            <Crown className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{t.sub48}</h3>
        </div>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Star className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-gray-700">{t.sub49}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Star className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-gray-700">{t.sub50}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Star className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-gray-700">{t.sub51}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Star className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-gray-700">{t.sub52}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Star className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-gray-700">{t.sub53}</span>
          </div>
        </div>
      </div>

      {/* Pricing Plans */}
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">{t.membershipPlans}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, index) => (
            <div key={index} className={`bg-white rounded-xl border-2 p-6 relative ${
              plan.popular 
                ? 'border-primary-500 shadow-lg' 
                : 'border-gray-200 hover:border-primary-300'
            } transition-all`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-secondary-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                    {t.mostPopular}
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">{plan.name}</h4>
                <div className="mb-2">
                  <div className="flex items-center justify-center space-x-2 mb-1">
                    <span className="text-3xl font-bold text-green-600">{plan.price}</span>
                    <span className="text-gray-600">/{plan.period}</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <span className="text-lg line-through text-gray-500">{plan.originalPrice}</span>
                    <span className="text-sm bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">{fmt(t.sub54, [pricing.discountPercentage])}</span>
                  </div>
                </div>
                
                {/* Plan Limits */}
                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="text-sm text-gray-700">
                    <p><strong>{plan.limits.people}</strong> {t.sub55}</p>
                    <p><strong>{plan.limits.messages}</strong> {t.sub56} <strong>{plan.limits.videos}</strong> {t.sub57}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                {plan.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setPayReq({ kind: 'plan', plan: planKeys[index] })}
                className="w-full py-3 rounded-lg font-medium bg-[#0f4a49] text-white hover:bg-[#0c3c3b] transition-colors"
              >
                {pay.buy}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Plan Comparison */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 md:p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t.sub58}</h3>
        <div className="overflow-x-auto">
          <table className="w-full table-fixed md:table-auto">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="w-[34%] md:w-auto text-left py-3 px-1.5 md:px-4 text-xs md:text-sm break-words font-medium text-gray-900">{t.sub59}</th>
                <th className="text-center py-3 px-1.5 md:px-4 text-xs md:text-sm break-words font-medium text-gray-900">{t.sub60}</th>
                <th className="text-center py-3 px-1.5 md:px-4 text-xs md:text-sm break-words font-medium text-gray-900">{t.sub61}</th>
                <th className="text-center py-3 px-1.5 md:px-4 text-xs md:text-sm break-words font-medium text-gray-900">{t.sub62}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-gray-700">{t.sub63}</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">3</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">5</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">20</td>
              </tr>
              <tr>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-gray-700">{t.sub64}</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">3</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">3</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">10</td>
              </tr>
              <tr>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-gray-700">{t.sub65}</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">0</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">2</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">10</td>
              </tr>
              <tr>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-gray-700">{t.sub66}</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">❌</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">❌</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">✅ 4+4</td>
              </tr>
              <tr>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-gray-700">{t.sub67}</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">❌</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">{fmt(t.sub68.replace('${0}', '{0}'), [formatUsd(features.diaryFeature.platinumAddonPrice)])}</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">{t.sub69}</td>
              </tr>
              <tr>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-gray-700">{t.sub70}</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">{t.sub71}</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">{t.sub72}</td>
                <td className="py-3 px-1.5 md:px-4 text-xs md:text-sm break-words text-center">{t.sub73}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment History */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">{t.paymentHistory}</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {([] as { date: string; amount: string; originalAmount: string; status: string; method: string; plan: string }[
            ]).map((payment, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CreditCard className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="font-medium text-gray-900">{payment.amount}</p>
                      <span className="text-sm line-through text-gray-500">{payment.originalAmount}</span>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">{fmt(t.sub74, [pricing.discountPercentage])}</span>
                    </div>
                    <p className="text-sm text-gray-500">{payment.plan} - {payment.method}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-600">{payment.status}</p>
                  <p className="text-sm text-gray-500">{new Date(payment.date).toLocaleDateString('tr-TR')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {payReq && <PayModal request={payReq} onClose={() => setPayReq(null)} onPaid={() => { void refreshProfile(); loadRenew(); }} />}
    </div>
  );
}