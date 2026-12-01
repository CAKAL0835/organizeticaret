// Mektup ve video teslimat biçimi metinleri (7 dil).
export interface DeliveryStrings {
  when: string;
  onDate: string;
  onDateHint: string;
  onDeath: string;
  onDeathHint: string;
  dateLabel: string;
  dateRequired: string;
  titleRequired: string;
  nameRequired: string;
  recipientLabel: string;
  notYet: string;
  recipientHint: string;
  noRecipient: string;
  sendingOn: string; // {0} tarih
  onDeathBadge: string;
  monthLabel: string;
  dayLabel: string;
}

const tr: DeliveryStrings = {
  when: 'Ne zaman gönderilsin?',
  onDate: 'Seçtiğim ay ve günde gönder',
  onDateHint: 'Aynı koşul gerçekleştikten sonra, seçtiğiniz ay ve günde gönderilir (ör. doğum günü). Yıl seçmeniz gerekmez.',
  onDeath: 'Başıma bir şey gelirse gönder',
  onDeathHint: 'Ayarladığınız süre içinde ve uyarılara rağmen şifrenizle uygulamayı açmazsanız hemen gönderilir.',
  dateLabel: 'Gönderim günü',
  dateRequired: 'Lütfen ay ve gün seçin.',
  titleRequired: 'Lütfen bir başlık yazın.',
  nameRequired: 'Lütfen ad soyad yazın.',
  recipientLabel: 'Alıcı (isteğe bağlı)',
  notYet: 'Şimdilik seçme',
  recipientHint: 'Alıcıyı sonra da seçebilirsiniz. Alıcı seçilene kadar gönderilmez.',
  noRecipient: 'Alıcı seçilmedi',
  sendingOn: 'Koşul oluştuktan sonra {0} günü gönderilir',
  onDeathBadge: 'Başıma bir şey gelirse',
  monthLabel: 'Ay',
  dayLabel: 'Gün'
};

const en: DeliveryStrings = {
  when: 'When should it be sent?',
  onDate: 'Send on a month and day I choose',
  onDateHint: 'Once the same condition is met, it is sent on the month and day you pick (e.g. a birthday). No year needed.',
  onDeath: 'Send if something happens to me',
  onDeathHint: 'Sent right away if you do not open the app with your password within the period you set, despite the reminders.',
  dateLabel: 'Send day',
  dateRequired: 'Please choose a month and day.',
  titleRequired: 'Please enter a title.',
  nameRequired: 'Please enter a name.',
  recipientLabel: 'Recipient (optional)',
  notYet: 'Not yet',
  recipientHint: 'You can pick the recipient later. It will not be sent until a recipient is chosen.',
  noRecipient: 'No recipient yet',
  sendingOn: 'Sent on {0} once the condition is met',
  onDeathBadge: 'If something happens to me',
  monthLabel: 'Month',
  dayLabel: 'Day'
};

const de: DeliveryStrings = {
  when: 'Wann soll es gesendet werden?',
  onDate: 'Am gewählten Monat und Tag senden',
  onDateHint: 'Sobald dieselbe Bedingung eintritt, wird am gewählten Monat und Tag gesendet (z. B. Geburtstag). Kein Jahr nötig.',
  onDeath: 'Senden, wenn mir etwas zustößt',
  onDeathHint: 'Wird sofort gesendet, wenn Sie die App im eingestellten Zeitraum trotz Erinnerungen nicht mit Ihrem Passwort öffnen.',
  dateLabel: 'Sendetag',
  dateRequired: 'Bitte wählen Sie Monat und Tag.',
  titleRequired: 'Bitte geben Sie einen Titel ein.',
  nameRequired: 'Bitte geben Sie einen Namen ein.',
  recipientLabel: 'Empfänger (optional)',
  notYet: 'Noch nicht wählen',
  recipientHint: 'Sie können den Empfänger später wählen. Ohne Empfänger wird nichts gesendet.',
  noRecipient: 'Kein Empfänger',
  sendingOn: 'Wird am {0} gesendet, sobald die Bedingung eintritt',
  onDeathBadge: 'Wenn mir etwas zustößt',
  monthLabel: 'Monat',
  dayLabel: 'Tag'
};

const fr: DeliveryStrings = {
  when: "Quand l'envoyer ?",
  onDate: 'Envoyer au mois et jour choisis',
  onDateHint: 'Une fois la même condition remplie, il est envoyé au mois et au jour choisis (ex. anniversaire). Pas d\'année à choisir.',
  onDeath: 'Envoyer s’il m’arrive quelque chose',
  onDeathHint: 'Envoyé immédiatement si vous n\'ouvrez pas l\'application avec votre mot de passe pendant la durée choisie, malgré les rappels.',
  dateLabel: 'Jour d\'envoi',
  dateRequired: 'Veuillez choisir un mois et un jour.',
  titleRequired: 'Veuillez saisir un titre.',
  nameRequired: 'Veuillez saisir un nom.',
  recipientLabel: 'Destinataire (facultatif)',
  notYet: 'Pas maintenant',
  recipientHint: "Vous pourrez choisir le destinataire plus tard. Rien n'est envoyé sans destinataire.",
  noRecipient: 'Aucun destinataire',
  sendingOn: 'Envoyé le {0} une fois la condition remplie',
  onDeathBadge: 'S’il m’arrive quelque chose',
  monthLabel: 'Mois',
  dayLabel: 'Jour'
};

const ru: DeliveryStrings = {
  when: 'Когда отправить?',
  onDate: 'Отправить в выбранные месяц и день',
  onDateHint: 'После наступления того же условия отправляется в выбранные месяц и день (например, день рождения). Год выбирать не нужно.',
  onDeath: 'Отправить, если со мной что-то случится',
  onDeathHint: 'Отправляется сразу, если вы не откроете приложение с паролем в установленный срок, несмотря на напоминания.',
  dateLabel: 'День отправки',
  dateRequired: 'Выберите месяц и день.',
  titleRequired: 'Введите заголовок.',
  nameRequired: 'Введите имя.',
  recipientLabel: 'Получатель (необязательно)',
  notYet: 'Пока не выбирать',
  recipientHint: 'Получателя можно выбрать позже. Без получателя ничего не отправляется.',
  noRecipient: 'Получатель не выбран',
  sendingOn: 'Будет отправлено {0} после наступления условия',
  onDeathBadge: 'Если со мной что-то случится',
  monthLabel: 'Месяц',
  dayLabel: 'День'
};

const zh: DeliveryStrings = {
  when: '何时发送？',
  onDate: '在我选择的月份和日期发送',
  onDateHint: '同样的条件达成后，在您选择的月份和日期发送（如生日）。无需选择年份。',
  onDeath: '如果我发生意外则发送',
  onDeathHint: '如果您在设定期限内收到提醒后仍未用密码打开应用，将立即发送。',
  dateLabel: '发送日',
  dateRequired: '请选择月份和日期。',
  titleRequired: '请输入标题。',
  nameRequired: '请输入姓名。',
  recipientLabel: '收件人（可选）',
  notYet: '暂不选择',
  recipientHint: '您可以稍后选择收件人。未选择收件人前不会发送。',
  noRecipient: '尚未选择收件人',
  sendingOn: '条件达成后于 {0} 发送',
  onDeathBadge: '如果我发生意外',
  monthLabel: '月',
  dayLabel: '日'
};

const ar: DeliveryStrings = {
  when: 'متى يُرسل؟',
  onDate: 'إرسال في الشهر واليوم الذي أختاره',
  onDateHint: 'بعد تحقق الشرط نفسه يُرسل في الشهر واليوم اللذين تختارهما (مثل عيد الميلاد). لا حاجة لاختيار السنة.',
  onDeath: 'إرسال إذا حدث لي مكروه',
  onDeathHint: 'يُرسل فورًا إذا لم تفتح التطبيق بكلمة المرور خلال المدة التي حددتها رغم التذكيرات.',
  dateLabel: 'يوم الإرسال',
  dateRequired: 'الرجاء اختيار الشهر واليوم.',
  titleRequired: 'الرجاء إدخال عنوان.',
  nameRequired: 'الرجاء إدخال الاسم.',
  recipientLabel: 'المستلم (اختياري)',
  notYet: 'ليس الآن',
  recipientHint: 'يمكنك اختيار المستلم لاحقًا. لن يُرسل شيء قبل اختيار مستلم.',
  noRecipient: 'لم يُختر مستلم',
  sendingOn: 'يُرسل في {0} بعد تحقق الشرط',
  onDeathBadge: 'إذا حدث لي مكروه',
  monthLabel: 'الشهر',
  dayLabel: 'اليوم'
};

export const deliveryStrings: Record<string, DeliveryStrings> = { tr, en, de, fr, ru, zh, ar };
