// Hediye marketi metinleri, 7 dil.
export interface MarketStrings {
  nav: string;
  title: string;
  intro: string;
  paymentInfo: string;
  paymentSoon: string;
  noProducts: string;
  soonBadge: string;
  soonTitle: string;
  soonBody: string;
  designNote: string;
  choose: string;
  whoFor: string;
  pickPerson: string;
  noContacts: string;
  quantity: string;
  noteLabel: string;
  notePlaceholder: string;
  whenLabel: string;
  addressLabel: string;
  addressHint: string;
  addToMine: string;
  cancel: string;
  added: string;
  needPerson: string;
  myGifts: string;
  myGiftsEmpty: string;
  forPerson: string; // {0} kişi
  total: string;
  remove: string;
  each: string;
  catAll: string;
  catFlowers: string;
  catSweets: string;
  catKeepsake: string;
  catPersonalized: string;
  catExperience: string;
  catOther: string;
  stSelected: string;
  stPaid: string;
  stPreparing: string;
  stShipped: string;
  stDelivered: string;
  stCancelled: string;
  assignLink: string;
  dashTitle: string;
  dashBody: string;
}

const tr: MarketStrings = {
  nav: 'Market',
  title: 'Hediye Marketi',
  intro: 'Mektubunuz ve videonuzla birlikte sevdiklerinize bir hediye de gitsin. Ürünü seçin, kime ve ne zaman gideceğini belirleyin.',
  paymentInfo: "Seçtikleriniz kaydedilir. “Şimdi öde” ile PayTR güvenli sayfasında ödersiniz; ödeme yapılmadan hiçbir hediye gönderilmez.",
  paymentSoon: 'Ödeme yakında',
  noProducts: 'Şu an markette ürün yok.',
  soonBadge: 'Yakında',
  soonTitle: 'Hediye Marketi çok yakında',
  soonBody: 'Mektubunuz ve videonuzla birlikte sevdiklerinize hediye gönderebileceğiniz market üzerinde çalışıyoruz. Ödeme sistemi hazır olduğunda burada olacak. Şimdilik herhangi bir ödeme yapmanız gerekmez.',
  designNote: 'Kişiye özel: tasarım gerekir',
  choose: 'Hediye seç',
  whoFor: 'Hediye kime gidecek?',
  pickPerson: 'Bir kişi seçin',
  noContacts: 'Önce Aile veya Arkadaşlar bölümünden bir kişi ekleyin.',
  quantity: 'Adet',
  noteLabel: 'Hediyeyle gidecek not (isteğe bağlı)',
  notePlaceholder: 'Örn. Doğum günün kutlu olsun…',
  whenLabel: 'Ne zaman gitsin?',
  addressLabel: 'Alıcının teslimat adresi (biliyorsanız)',
  addressHint: 'Bilmiyorsanız boş bırakın; adresi gönderim zamanı alıcıdan isteriz.',
  addToMine: 'Hediyelerime ekle',
  cancel: 'Vazgeç',
  added: 'Hediye listenize eklendi.',
  needPerson: 'Lütfen hediyenin kime gideceğini seçin.',
  myGifts: 'Seçtiğim hediyeler',
  myGiftsEmpty: 'Henüz hediye seçmediniz.',
  forPerson: '{0} için',
  total: 'Toplam',
  remove: 'Kaldır',
  each: 'adet',
  catAll: 'Tümü',
  catFlowers: 'Çiçek',
  catSweets: 'Tatlı',
  catKeepsake: 'Hatıra',
  catPersonalized: 'Kişiye özel',
  catExperience: 'Deneyim',
  catOther: 'Diğer',
  stSelected: 'Seçildi, ödeme bekliyor',
  stPaid: 'Ödendi',
  stPreparing: 'Hazırlanıyor',
  stShipped: 'Yolda',
  stDelivered: 'Teslim edildi',
  stCancelled: 'İptal edildi',
  assignLink: 'Hediye ekle',
  dashTitle: 'Hediye Marketi',
  dashBody: 'Mektubunuzla birlikte bir hediye de gitsin'
};

const en: MarketStrings = {
  nav: 'Market',
  title: 'Gift Market',
  intro: 'Let a gift travel with your letter and video. Pick a product, then choose who gets it and when.',
  paymentInfo: "Your choices are saved. Pay securely on PayTR’s page with “Pay now”; no gift is sent until it is paid.",
  paymentSoon: 'Payment coming soon',
  noProducts: 'There are no products in the market right now.',
  soonBadge: 'Coming soon',
  soonTitle: 'Gift Market is coming soon',
  soonBody: 'We are working on a market where you can send a gift along with your letter and video. It will appear here once payment is ready. You do not need to pay anything for now.',
  designNote: 'Personalised: design required',
  choose: 'Choose gift',
  whoFor: 'Who is this gift for?',
  pickPerson: 'Pick a person',
  noContacts: 'Add a person under Family or Friends first.',
  quantity: 'Quantity',
  noteLabel: 'Note to send with the gift (optional)',
  notePlaceholder: 'e.g. Happy birthday…',
  whenLabel: 'When should it go?',
  addressLabel: 'Recipient delivery address (if you know it)',
  addressHint: 'Leave empty if you do not know it; we will ask the recipient when the time comes.',
  addToMine: 'Add to my gifts',
  cancel: 'Cancel',
  added: 'Added to your gift list.',
  needPerson: 'Please choose who the gift is for.',
  myGifts: 'My chosen gifts',
  myGiftsEmpty: 'You have not chosen any gifts yet.',
  forPerson: 'For {0}',
  total: 'Total',
  remove: 'Remove',
  each: 'each',
  catAll: 'All',
  catFlowers: 'Flowers',
  catSweets: 'Sweets',
  catKeepsake: 'Keepsakes',
  catPersonalized: 'Personalised',
  catExperience: 'Experiences',
  catOther: 'Other',
  stSelected: 'Chosen, awaiting payment',
  stPaid: 'Paid',
  stPreparing: 'Being prepared',
  stShipped: 'On its way',
  stDelivered: 'Delivered',
  stCancelled: 'Cancelled',
  assignLink: 'Add a gift',
  dashTitle: 'Gift Market',
  dashBody: 'Send a gift along with your letter'
};

const de: MarketStrings = {
  nav: 'Markt',
  title: 'Geschenkemarkt',
  intro: 'Lassen Sie zu Brief und Video ein Geschenk mitreisen. Produkt wählen, dann festlegen, wer es wann erhält.',
  paymentInfo: "Ihre Auswahl wird gespeichert. Mit „Jetzt bezahlen“ zahlen Sie sicher auf der PayTR-Seite; ohne Zahlung wird kein Geschenk versendet.",
  paymentSoon: 'Bezahlung folgt',
  noProducts: 'Derzeit gibt es keine Produkte im Markt.',
  soonBadge: 'Demnächst',
  soonTitle: 'Der Geschenkmarkt kommt bald',
  soonBody: 'Wir arbeiten an einem Markt, in dem Sie zusammen mit Brief und Video ein Geschenk senden können. Er erscheint hier, sobald die Bezahlung bereit ist. Im Moment müssen Sie nichts bezahlen.',
  designNote: 'Personalisiert: Gestaltung nötig',
  choose: 'Geschenk wählen',
  whoFor: 'Für wen ist das Geschenk?',
  pickPerson: 'Person wählen',
  noContacts: 'Fügen Sie zuerst unter Familie oder Freunde eine Person hinzu.',
  quantity: 'Menge',
  noteLabel: 'Notiz zum Geschenk (optional)',
  notePlaceholder: 'z. B. Alles Gute zum Geburtstag…',
  whenLabel: 'Wann soll es gehen?',
  addressLabel: 'Lieferadresse des Empfängers (falls bekannt)',
  addressHint: 'Leer lassen, wenn unbekannt; wir fragen den Empfänger zum Versandzeitpunkt.',
  addToMine: 'Zu meinen Geschenken',
  cancel: 'Abbrechen',
  added: 'Zu Ihrer Geschenkliste hinzugefügt.',
  needPerson: 'Bitte wählen Sie, für wen das Geschenk ist.',
  myGifts: 'Meine gewählten Geschenke',
  myGiftsEmpty: 'Sie haben noch keine Geschenke gewählt.',
  forPerson: 'Für {0}',
  total: 'Gesamt',
  remove: 'Entfernen',
  each: 'je',
  catAll: 'Alle',
  catFlowers: 'Blumen',
  catSweets: 'Süßes',
  catKeepsake: 'Andenken',
  catPersonalized: 'Personalisiert',
  catExperience: 'Erlebnisse',
  catOther: 'Sonstiges',
  stSelected: 'Gewählt, Zahlung offen',
  stPaid: 'Bezahlt',
  stPreparing: 'In Vorbereitung',
  stShipped: 'Unterwegs',
  stDelivered: 'Zugestellt',
  stCancelled: 'Storniert',
  assignLink: 'Geschenk hinzufügen',
  dashTitle: 'Geschenkemarkt',
  dashBody: 'Schicken Sie ein Geschenk mit Ihrem Brief'
};

const fr: MarketStrings = {
  nav: 'Boutique',
  title: 'Boutique de cadeaux',
  intro: 'Joignez un cadeau à votre lettre et à votre vidéo. Choisissez un produit, puis qui le reçoit et quand.',
  paymentInfo: "Vos choix sont enregistrés. Avec « Payer maintenant », vous payez sur la page sécurisée de PayTR ; aucun cadeau n’est envoyé sans paiement.",
  paymentSoon: 'Paiement bientôt',
  noProducts: 'Aucun produit n’est disponible pour le moment.',
  soonBadge: 'Bientôt',
  soonTitle: 'La boutique cadeaux arrive bientôt',
  soonBody: 'Nous préparons une boutique pour envoyer un cadeau avec votre lettre et votre vidéo. Elle apparaîtra ici dès que le paiement sera prêt. Vous n’avez rien à payer pour le moment.',
  designNote: 'Personnalisé : création requise',
  choose: 'Choisir ce cadeau',
  whoFor: 'Pour qui est ce cadeau ?',
  pickPerson: 'Choisir une personne',
  noContacts: 'Ajoutez d’abord une personne dans Famille ou Amis.',
  quantity: 'Quantité',
  noteLabel: 'Mot joint au cadeau (facultatif)',
  notePlaceholder: 'ex. Joyeux anniversaire…',
  whenLabel: 'Quand l’envoyer ?',
  addressLabel: 'Adresse de livraison du destinataire (si connue)',
  addressHint: 'Laissez vide si vous ne la connaissez pas ; nous la demanderons au destinataire le moment venu.',
  addToMine: 'Ajouter à mes cadeaux',
  cancel: 'Annuler',
  added: 'Ajouté à votre liste de cadeaux.',
  needPerson: 'Veuillez choisir pour qui est le cadeau.',
  myGifts: 'Mes cadeaux choisis',
  myGiftsEmpty: 'Vous n’avez encore choisi aucun cadeau.',
  forPerson: 'Pour {0}',
  total: 'Total',
  remove: 'Retirer',
  each: 'pièce',
  catAll: 'Tous',
  catFlowers: 'Fleurs',
  catSweets: 'Douceurs',
  catKeepsake: 'Souvenirs',
  catPersonalized: 'Personnalisé',
  catExperience: 'Expériences',
  catOther: 'Autre',
  stSelected: 'Choisi, paiement en attente',
  stPaid: 'Payé',
  stPreparing: 'En préparation',
  stShipped: 'En route',
  stDelivered: 'Livré',
  stCancelled: 'Annulé',
  assignLink: 'Ajouter un cadeau',
  dashTitle: 'Boutique de cadeaux',
  dashBody: 'Envoyez un cadeau avec votre lettre'
};

const ru: MarketStrings = {
  nav: 'Магазин',
  title: 'Магазин подарков',
  intro: 'Пусть вместе с письмом и видео придёт подарок. Выберите товар, кому и когда его отправить.',
  paymentInfo: "Ваш выбор сохраняется. Нажмите «Оплатить», чтобы заплатить на защищённой странице PayTR; без оплаты подарок не отправляется.",
  paymentSoon: 'Оплата скоро',
  noProducts: 'Сейчас в магазине нет товаров.',
  soonBadge: 'Скоро',
  soonTitle: 'Магазин подарков скоро откроется',
  soonBody: 'Мы готовим магазин, где можно будет отправить подарок вместе с письмом и видео. Он появится здесь, когда будет готова оплата. Сейчас платить ничего не нужно.',
  designNote: 'Именной товар: нужен макет',
  choose: 'Выбрать подарок',
  whoFor: 'Кому этот подарок?',
  pickPerson: 'Выберите человека',
  noContacts: 'Сначала добавьте человека в разделе «Семья» или «Друзья».',
  quantity: 'Количество',
  noteLabel: 'Записка к подарку (необязательно)',
  notePlaceholder: 'Например: с днём рождения…',
  whenLabel: 'Когда отправить?',
  addressLabel: 'Адрес доставки получателя (если знаете)',
  addressHint: 'Оставьте пустым, если не знаете: мы спросим получателя в нужный момент.',
  addToMine: 'Добавить в мои подарки',
  cancel: 'Отмена',
  added: 'Добавлено в список подарков.',
  needPerson: 'Выберите, кому предназначен подарок.',
  myGifts: 'Выбранные мной подарки',
  myGiftsEmpty: 'Вы ещё не выбрали подарков.',
  forPerson: 'Для {0}',
  total: 'Итого',
  remove: 'Убрать',
  each: 'за шт.',
  catAll: 'Все',
  catFlowers: 'Цветы',
  catSweets: 'Сладости',
  catKeepsake: 'Сувениры',
  catPersonalized: 'Именные',
  catExperience: 'Впечатления',
  catOther: 'Другое',
  stSelected: 'Выбрано, ждёт оплаты',
  stPaid: 'Оплачено',
  stPreparing: 'Готовится',
  stShipped: 'В пути',
  stDelivered: 'Доставлено',
  stCancelled: 'Отменено',
  assignLink: 'Добавить подарок',
  dashTitle: 'Магазин подарков',
  dashBody: 'Отправьте подарок вместе с письмом'
};

const zh: MarketStrings = {
  nav: '商城',
  title: '礼物商城',
  intro: '让礼物与您的信件和视频一同送达。选择商品，再决定送给谁、何时送出。',
  paymentInfo: "您的选择会被保存。点击“立即支付”在 PayTR 安全页面付款；未付款不会寄出任何礼物。",
  paymentSoon: '支付即将开放',
  noProducts: '商城暂时没有商品。',
  soonBadge: '即将推出',
  soonTitle: '礼物商城即将上线',
  soonBody: '我们正在准备一个商城，您可以随信件和视频一起送出礼物。支付功能就绪后将在此开放。目前无需支付任何费用。',
  designNote: '定制商品：需要设计',
  choose: '选择礼物',
  whoFor: '这份礼物送给谁？',
  pickPerson: '选择一位联系人',
  noContacts: '请先在“家人”或“朋友”中添加联系人。',
  quantity: '数量',
  noteLabel: '随礼物附上的留言（可选）',
  notePlaceholder: '例如：生日快乐……',
  whenLabel: '何时送出？',
  addressLabel: '收礼人的收货地址（如已知）',
  addressHint: '不知道可留空；送出时我们会向收礼人询问。',
  addToMine: '加入我的礼物',
  cancel: '取消',
  added: '已加入您的礼物清单。',
  needPerson: '请选择礼物送给谁。',
  myGifts: '我选择的礼物',
  myGiftsEmpty: '您还没有选择礼物。',
  forPerson: '送给 {0}',
  total: '合计',
  remove: '移除',
  each: '每件',
  catAll: '全部',
  catFlowers: '鲜花',
  catSweets: '甜点',
  catKeepsake: '纪念品',
  catPersonalized: '定制',
  catExperience: '体验',
  catOther: '其他',
  stSelected: '已选择，待付款',
  stPaid: '已付款',
  stPreparing: '准备中',
  stShipped: '运送中',
  stDelivered: '已送达',
  stCancelled: '已取消',
  assignLink: '添加礼物',
  dashTitle: '礼物商城',
  dashBody: '随信件一同送出一份礼物'
};

const ar: MarketStrings = {
  nav: 'المتجر',
  title: 'متجر الهدايا',
  intro: 'دع هدية ترافق رسالتك وفيديوك. اختر المنتج ثم حدّد لمن وفي أي وقت.',
  paymentInfo: "يتم حفظ اختياراتك. اضغط «ادفع الآن» للدفع على صفحة PayTR الآمنة؛ لن تُرسل أي هدية دون دفع.",
  paymentSoon: 'الدفع قريبًا',
  noProducts: 'لا توجد منتجات في المتجر حاليًا.',
  soonBadge: 'قريبًا',
  soonTitle: 'متجر الهدايا قريبًا',
  soonBody: 'نعمل على متجر يمكنك من خلاله إرسال هدية مع رسالتك وفيديوك. سيظهر هنا عندما يصبح الدفع جاهزًا. لا حاجة لأي دفع الآن.',
  designNote: 'مخصّص: يتطلب تصميمًا',
  choose: 'اختيار الهدية',
  whoFor: 'لمن هذه الهدية؟',
  pickPerson: 'اختر شخصًا',
  noContacts: 'أضف شخصًا أولًا من قسم العائلة أو الأصدقاء.',
  quantity: 'الكمية',
  noteLabel: 'رسالة ترافق الهدية (اختياري)',
  notePlaceholder: 'مثلًا: عيد ميلاد سعيد…',
  whenLabel: 'متى تُرسل؟',
  addressLabel: 'عنوان تسليم المستلم (إن كنت تعرفه)',
  addressHint: 'اتركه فارغًا إن لم تعرفه؛ سنسأل المستلم عند وقت الإرسال.',
  addToMine: 'أضف إلى هداياي',
  cancel: 'إلغاء',
  added: 'تمت الإضافة إلى قائمة هداياك.',
  needPerson: 'الرجاء اختيار من ستذهب إليه الهدية.',
  myGifts: 'الهدايا التي اخترتها',
  myGiftsEmpty: 'لم تختر أي هدية بعد.',
  forPerson: 'إلى {0}',
  total: 'الإجمالي',
  remove: 'إزالة',
  each: 'للقطعة',
  catAll: 'الكل',
  catFlowers: 'ورود',
  catSweets: 'حلويات',
  catKeepsake: 'تذكارات',
  catPersonalized: 'مخصّص',
  catExperience: 'تجارب',
  catOther: 'أخرى',
  stSelected: 'تم الاختيار، بانتظار الدفع',
  stPaid: 'تم الدفع',
  stPreparing: 'قيد التجهيز',
  stShipped: 'في الطريق',
  stDelivered: 'تم التسليم',
  stCancelled: 'ملغاة',
  assignLink: 'إضافة هدية',
  dashTitle: 'متجر الهدايا',
  dashBody: 'أرسل هدية مع رسالتك'
};

export const marketStrings: Record<string, MarketStrings> = { tr, en, de, fr, ru, zh, ar };
