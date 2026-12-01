// Ödeme penceresi metinleri (7 dil)
export interface PayStrings {
  title: string;
  preparing: string;
  secure: string;
  testBadge: string;
  successTitle: string;
  successBody: string;
  failedTitle: string;
  failedBody: string;
  close: string;
  retry: string;
  notConfigured: string;
  error: string;
  buy: string;
  payNow: string;
}

const tr: PayStrings = {
  title: 'Güvenli ödeme',
  preparing: 'Ödeme sayfası hazırlanıyor…',
  secure: 'Ödeme PayTR güvenli sayfasında alınır; kart bilgileriniz WillToYou’ya iletilmez ve saklanmaz.',
  testBadge: 'TEST MODU: gerçek para çekilmez',
  successTitle: 'Ödemeniz alındı',
  successBody: 'Teşekkürler. Değişiklik hesabınıza yansıdı.',
  failedTitle: 'Ödeme tamamlanamadı',
  failedBody: 'Ödemeniz alınmadı, kartınızdan para çekilmedi. İsterseniz tekrar deneyebilirsiniz.',
  close: 'Kapat',
  retry: 'Tekrar dene',
  notConfigured: 'Ödeme sistemi şu an hazır değil. Lütfen daha sonra tekrar deneyin.',
  error: 'Ödeme başlatılamadı. Lütfen tekrar deneyin.',
  buy: 'Satın al',
  payNow: 'Şimdi öde'
};
const en: PayStrings = {
  title: 'Secure payment',
  preparing: 'Preparing the payment page…',
  secure: 'Payment is taken on PayTR’s secure page; your card details are never sent to or stored by WillToYou.',
  testBadge: 'TEST MODE: no real money is charged',
  successTitle: 'Payment received',
  successBody: 'Thank you. Your account has been updated.',
  failedTitle: 'Payment not completed',
  failedBody: 'Your payment was not taken and your card was not charged. You can try again.',
  close: 'Close',
  retry: 'Try again',
  notConfigured: 'Payments are not available right now. Please try again later.',
  error: 'Could not start the payment. Please try again.',
  buy: 'Buy',
  payNow: 'Pay now'
};
const de: PayStrings = {
  title: 'Sichere Zahlung',
  preparing: 'Zahlungsseite wird vorbereitet …',
  secure: 'Die Zahlung erfolgt auf der sicheren PayTR-Seite; Ihre Kartendaten werden nicht an WillToYou übermittelt oder gespeichert.',
  testBadge: 'TESTMODUS: es wird kein echtes Geld abgebucht',
  successTitle: 'Zahlung erhalten',
  successBody: 'Vielen Dank. Ihr Konto wurde aktualisiert.',
  failedTitle: 'Zahlung nicht abgeschlossen',
  failedBody: 'Die Zahlung wurde nicht durchgeführt, Ihre Karte wurde nicht belastet. Sie können es erneut versuchen.',
  close: 'Schließen',
  retry: 'Erneut versuchen',
  notConfigured: 'Zahlungen sind derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.',
  error: 'Die Zahlung konnte nicht gestartet werden. Bitte erneut versuchen.',
  buy: 'Kaufen',
  payNow: 'Jetzt bezahlen'
};
const fr: PayStrings = {
  title: 'Paiement sécurisé',
  preparing: 'Préparation de la page de paiement…',
  secure: 'Le paiement s’effectue sur la page sécurisée de PayTR ; vos données de carte ne sont ni transmises ni conservées par WillToYou.',
  testBadge: 'MODE TEST : aucun argent réel n’est débité',
  successTitle: 'Paiement reçu',
  successBody: 'Merci. Votre compte a été mis à jour.',
  failedTitle: 'Paiement non abouti',
  failedBody: 'Le paiement n’a pas été effectué et votre carte n’a pas été débitée. Vous pouvez réessayer.',
  close: 'Fermer',
  retry: 'Réessayer',
  notConfigured: 'Les paiements ne sont pas disponibles pour le moment. Réessayez plus tard.',
  error: 'Impossible de lancer le paiement. Veuillez réessayer.',
  buy: 'Acheter',
  payNow: 'Payer maintenant'
};
const ru: PayStrings = {
  title: 'Безопасная оплата',
  preparing: 'Готовим страницу оплаты…',
  secure: 'Оплата проходит на защищённой странице PayTR; данные карты не передаются и не хранятся в WillToYou.',
  testBadge: 'ТЕСТОВЫЙ РЕЖИМ: реальные деньги не списываются',
  successTitle: 'Оплата получена',
  successBody: 'Спасибо. Ваш аккаунт обновлён.',
  failedTitle: 'Оплата не завершена',
  failedBody: 'Платёж не прошёл, средства с карты не списаны. Можно попробовать ещё раз.',
  close: 'Закрыть',
  retry: 'Повторить',
  notConfigured: 'Оплата сейчас недоступна. Попробуйте позже.',
  error: 'Не удалось начать оплату. Попробуйте ещё раз.',
  buy: 'Купить',
  payNow: 'Оплатить'
};
const zh: PayStrings = {
  title: '安全支付',
  preparing: '正在准备支付页面…',
  secure: '付款在 PayTR 安全页面完成；您的银行卡信息不会传给或保存在 WillToYou。',
  testBadge: '测试模式：不会扣除真实款项',
  successTitle: '已收到付款',
  successBody: '谢谢。您的账户已更新。',
  failedTitle: '付款未完成',
  failedBody: '付款未成功，您的银行卡未被扣款。您可以重试。',
  close: '关闭',
  retry: '重试',
  notConfigured: '支付暂时不可用，请稍后再试。',
  error: '无法发起支付，请重试。',
  buy: '购买',
  payNow: '立即支付'
};
const ar: PayStrings = {
  title: 'دفع آمن',
  preparing: 'جارٍ تجهيز صفحة الدفع…',
  secure: 'يتم الدفع على صفحة PayTR الآمنة؛ لا تُرسل بيانات بطاقتك إلى WillToYou ولا تُحفظ لديه.',
  testBadge: 'وضع الاختبار: لن يُخصم أي مبلغ حقيقي',
  successTitle: 'تم استلام الدفع',
  successBody: 'شكرًا لك. تم تحديث حسابك.',
  failedTitle: 'لم يكتمل الدفع',
  failedBody: 'لم تتم عملية الدفع ولم يُخصم أي مبلغ من بطاقتك. يمكنك المحاولة مرة أخرى.',
  close: 'إغلاق',
  retry: 'إعادة المحاولة',
  notConfigured: 'الدفع غير متاح حاليًا. يرجى المحاولة لاحقًا.',
  error: 'تعذّر بدء الدفع. يرجى المحاولة مرة أخرى.',
  buy: 'شراء',
  payNow: 'ادفع الآن'
};

export const payStrings: Record<string, PayStrings> = { tr, en, de, fr, ru, zh, ar };

// Kart formu metinleri (kart bilgisi doğrudan PayTR'ye gider; WillToYou sunucusuna uğramaz)
export interface PayCardStrings {
  cardNote: string;
  autoRenew: string;
  autoRenewHint: string;
  next: string;
  owner: string;
  number: string;
  month: string;
  year: string;
  cvv: string;
  payButton: string;
  renewOn: string;
  renewOff: string;
  turnOff: string;
  turnOn: string;
  renewFailed: string;
  amountLabel: string;
  rateNote: string;
  quoteError: string;
}

export const payCardStrings: Record<string, PayCardStrings> = {
  tr: {
    cardNote: 'Kart bilgileriniz doğrudan PayTR’ye gönderilir; WillToYou sunucularına ulaşmaz ve saklanmaz.',
    autoRenew: 'Üyeliğim her ay otomatik yenilensin',
    autoRenewHint: 'Kartınız PayTR’de saklanır; her ay paket fiyatının güncel kurla TL karşılığı çekilir (kur değiştikçe TL tutar değişebilir). İstediğiniz zaman Üyelik sayfasından kapatabilirsiniz.',
    next: 'Devam',
    owner: 'Kart üzerindeki ad',
    number: 'Kart numarası',
    month: 'Ay (AA)',
    year: 'Yıl (YY)',
    cvv: 'CVV',
    payButton: 'Öde',
    renewOn: 'Otomatik yenileme açık: her ay kartınızdan çekilir.',
    renewOff: 'Otomatik yenileme kapalı: süre bitince üyelik sona erer.',
    turnOff: 'Kapat',
    turnOn: 'Aç',
    renewFailed: 'Son yenileme denemesi başarısız oldu. Kartınızı güncellemek için Satın al’a basın.',
    amountLabel: 'Ödenecek tutar',
    rateNote: '{usd} paket fiyatının bugünkü kurla (1 USD = {rate} TL) karşılığıdır. Kartınızdan TL çekilir.',
    quoteError: 'Güncel kur alınamadı. Lütfen biraz sonra tekrar deneyin.'
  },
  en: {
    cardNote: 'Your card details are sent straight to PayTR; they never reach WillToYou’s servers and are not stored by us.',
    autoRenew: 'Renew my membership automatically every month',
    autoRenewHint: 'Your card is kept by PayTR; each month the plan price is charged in Turkish lira at the current exchange rate (the lira amount may change with the rate). You can turn this off any time on the Membership page.',
    next: 'Continue',
    owner: 'Name on card',
    number: 'Card number',
    month: 'Month (MM)',
    year: 'Year (YY)',
    cvv: 'CVV',
    payButton: 'Pay',
    renewOn: 'Auto-renewal is on: your card is charged every month.',
    renewOff: 'Auto-renewal is off: the membership ends when the period is over.',
    turnOff: 'Turn off',
    turnOn: 'Turn on',
    renewFailed: 'The last renewal attempt failed. Tap Buy to update your card.',
    amountLabel: 'Amount to pay',
    rateNote: 'This is the Turkish lira equivalent of the {usd} plan price at today’s rate (1 USD = {rate} TL). Your card is charged in TL.',
    quoteError: 'Could not get the current exchange rate. Please try again shortly.'
  },
  de: {
    cardNote: 'Ihre Kartendaten gehen direkt an PayTR; sie erreichen die Server von WillToYou nie und werden nicht gespeichert.',
    autoRenew: 'Mitgliedschaft jeden Monat automatisch verlängern',
    autoRenewHint: 'Ihre Karte wird bei PayTR gespeichert; jeden Monat wird der Paketpreis in türkischen Lira zum aktuellen Kurs belastet (der Lira-Betrag kann sich mit dem Kurs ändern). Sie können dies jederzeit auf der Mitgliedschaftsseite abschalten.',
    next: 'Weiter',
    owner: 'Name auf der Karte',
    number: 'Kartennummer',
    month: 'Monat (MM)',
    year: 'Jahr (JJ)',
    cvv: 'CVV',
    payButton: 'Bezahlen',
    renewOn: 'Automatische Verlängerung ist an: Ihre Karte wird jeden Monat belastet.',
    renewOff: 'Automatische Verlängerung ist aus: die Mitgliedschaft endet mit der Laufzeit.',
    turnOff: 'Ausschalten',
    turnOn: 'Einschalten',
    renewFailed: 'Der letzte Verlängerungsversuch ist fehlgeschlagen. Tippen Sie auf Kaufen, um die Karte zu aktualisieren.',
    amountLabel: 'Zu zahlender Betrag',
    rateNote: 'Das ist der Gegenwert des Paketpreises {usd} in türkischen Lira zum heutigen Kurs (1 USD = {rate} TL). Ihre Karte wird in TL belastet.',
    quoteError: 'Der aktuelle Wechselkurs konnte nicht abgerufen werden. Bitte gleich erneut versuchen.'
  },
  fr: {
    cardNote: 'Vos données de carte sont envoyées directement à PayTR ; elles n’atteignent jamais les serveurs de WillToYou et ne sont pas conservées.',
    autoRenew: 'Renouveler mon abonnement automatiquement chaque mois',
    autoRenewHint: 'Votre carte est conservée par PayTR ; chaque mois, le prix du forfait est prélevé en livres turques au taux de change du jour (le montant en livres peut varier avec le taux). Vous pouvez le désactiver à tout moment sur la page Abonnement.',
    next: 'Continuer',
    owner: 'Nom sur la carte',
    number: 'Numéro de carte',
    month: 'Mois (MM)',
    year: 'Année (AA)',
    cvv: 'CVV',
    payButton: 'Payer',
    renewOn: 'Renouvellement automatique activé : votre carte est débitée chaque mois.',
    renewOff: 'Renouvellement automatique désactivé : l’abonnement prend fin à l’échéance.',
    turnOff: 'Désactiver',
    turnOn: 'Activer',
    renewFailed: 'Le dernier renouvellement a échoué. Appuyez sur Acheter pour mettre à jour votre carte.',
    amountLabel: 'Montant à payer',
    rateNote: 'Équivalent en livres turques du prix du forfait {usd} au taux du jour (1 USD = {rate} TL). Votre carte est débitée en TL.',
    quoteError: 'Impossible d’obtenir le taux de change actuel. Réessayez dans un instant.'
  },
  ru: {
    cardNote: 'Данные карты отправляются напрямую в PayTR; они не попадают на серверы WillToYou и не хранятся у нас.',
    autoRenew: 'Автоматически продлевать подписку каждый месяц',
    autoRenewHint: 'Карта хранится у PayTR; каждый месяц цена тарифа списывается в турецких лирах по текущему курсу (сумма в лирах может меняться вместе с курсом). Отключить можно в любой момент на странице подписки.',
    next: 'Далее',
    owner: 'Имя на карте',
    number: 'Номер карты',
    month: 'Месяц (ММ)',
    year: 'Год (ГГ)',
    cvv: 'CVV',
    payButton: 'Оплатить',
    renewOn: 'Автопродление включено: карта списывается каждый месяц.',
    renewOff: 'Автопродление выключено: подписка закончится по окончании срока.',
    turnOff: 'Выключить',
    turnOn: 'Включить',
    renewFailed: 'Последняя попытка продления не удалась. Нажмите «Купить», чтобы обновить карту.',
    amountLabel: 'Сумма к оплате',
    rateNote: 'Это эквивалент цены тарифа {usd} в турецких лирах по сегодняшнему курсу (1 USD = {rate} TL). С карты списываются лиры.',
    quoteError: 'Не удалось получить текущий курс. Повторите попытку чуть позже.'
  },
  zh: {
    cardNote: '您的银行卡信息直接发送给 PayTR，不会到达 WillToYou 的服务器，我们也不保存。',
    autoRenew: '每月自动续订会员',
    autoRenewHint: '银行卡由 PayTR 保存；每月按当日汇率以土耳其里拉扣除套餐价格（里拉金额会随汇率变化）。您可随时在会员页面关闭。',
    next: '继续',
    owner: '持卡人姓名',
    number: '卡号',
    month: '月 (MM)',
    year: '年 (YY)',
    cvv: 'CVV',
    payButton: '支付',
    renewOn: '自动续订已开启：每月从您的银行卡扣款。',
    renewOff: '自动续订已关闭：到期后会员终止。',
    turnOff: '关闭',
    turnOn: '开启',
    renewFailed: '上次续订失败。请点击“购买”更新银行卡。',
    amountLabel: '应付金额',
    rateNote: '这是 {usd} 套餐价格按今日汇率（1 USD = {rate} TL）折算的土耳其里拉金额。银行卡将以 TL 扣款。',
    quoteError: '无法获取当前汇率，请稍后再试。'
  },
  ar: {
    cardNote: 'تُرسل بيانات بطاقتك مباشرةً إلى PayTR؛ ولا تصل إلى خوادم WillToYou ولا نحفظها.',
    autoRenew: 'جدّد عضويتي تلقائيًا كل شهر',
    autoRenewHint: 'تُحفظ بطاقتك لدى PayTR؛ ويُخصم كل شهر سعر الباقة بالليرة التركية وفق سعر الصرف الحالي (قد يتغير مبلغ الليرة مع سعر الصرف). يمكنك إيقاف ذلك في أي وقت من صفحة العضوية.',
    next: 'متابعة',
    owner: 'الاسم على البطاقة',
    number: 'رقم البطاقة',
    month: 'الشهر (MM)',
    year: 'السنة (YY)',
    cvv: 'CVV',
    payButton: 'ادفع',
    renewOn: 'التجديد التلقائي مفعّل: يُخصم المبلغ من بطاقتك كل شهر.',
    renewOff: 'التجديد التلقائي متوقف: تنتهي العضوية بانتهاء المدة.',
    turnOff: 'إيقاف',
    turnOn: 'تشغيل',
    renewFailed: 'فشلت آخر محاولة تجديد. اضغط «شراء» لتحديث بطاقتك.',
    amountLabel: 'المبلغ المستحق',
    rateNote: 'هذا ما يعادل سعر الباقة {usd} بالليرة التركية وفق سعر اليوم (1 USD = {rate} TL). سيُخصم من بطاقتك بالليرة.',
    quoteError: 'تعذّر الحصول على سعر الصرف الحالي. يرجى المحاولة بعد قليل.'
  }
};

// Gösterim para birimi seçici metinleri
export interface CurrencyStrings {
  label: string;
  hint: string;
  note: string;
}

export const currencyStrings: Record<string, CurrencyStrings> = {
  tr: {
    label: 'Para birimi',
    hint: 'Ülkenize göre otomatik seçilir, dilediğiniz zaman değiştirebilirsiniz.',
    note: 'Fiyatlar seçtiğiniz para biriminde yaklaşık olarak gösterilir. Ödeme her zaman Türk lirası (TL) ile, ödeme anındaki kurla alınır.'
  },
  en: {
    label: 'Currency',
    hint: 'Chosen automatically for your country; you can change it any time.',
    note: 'Prices are shown approximately in your chosen currency. Payment is always taken in Turkish lira (TL) at the exchange rate on the day of payment.'
  },
  de: {
    label: 'Währung',
    hint: 'Wird automatisch nach Ihrem Land gewählt; Sie können sie jederzeit ändern.',
    note: 'Preise werden ungefähr in der gewählten Währung angezeigt. Die Zahlung erfolgt immer in türkischen Lira (TL) zum Kurs am Zahlungstag.'
  },
  fr: {
    label: 'Devise',
    hint: 'Choisie automatiquement selon votre pays ; modifiable à tout moment.',
    note: 'Les prix sont affichés approximativement dans la devise choisie. Le paiement est toujours prélevé en livres turques (TL) au taux du jour du paiement.'
  },
  ru: {
    label: 'Валюта',
    hint: 'Выбирается автоматически по вашей стране; можно изменить в любой момент.',
    note: 'Цены показаны приблизительно в выбранной валюте. Оплата всегда списывается в турецких лирах (TL) по курсу на день платежа.'
  },
  zh: {
    label: '货币',
    hint: '根据您所在国家自动选择，您可随时更改。',
    note: '价格以所选货币近似显示。付款始终以土耳其里拉 (TL) 按付款当日汇率扣收。'
  },
  ar: {
    label: 'العملة',
    hint: 'تُختار تلقائيًا حسب بلدك، ويمكنك تغييرها في أي وقت.',
    note: 'تُعرض الأسعار تقريبيًا بالعملة المختارة. يتم الدفع دائمًا بالليرة التركية (TL) وفق سعر الصرف يوم الدفع.'
  }
};
