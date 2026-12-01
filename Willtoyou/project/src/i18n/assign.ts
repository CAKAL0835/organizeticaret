// Atama sayfası (kime ne gidecek) metinleri, 7 dil.
export interface AssignStrings {
  nav: string;
  title: string;
  intro: string;
  step1: string;
  pickPlaceholder: string;
  noContacts: string;
  step2: string;
  optional: string;
  letters: string;
  videos: string;
  diary: string;
  diaryNote: string;
  none: string;
  currentlyFor: string; // {0} kişi
  step3: string;
  save: string;
  saved: string;
  needPerson: string;
  needItem: string;
  reportTitle: string;
  reportEmpty: string;
  unassigned: string;
  remove: string;
  diaryAll: string;
}

const tr: AssignStrings = {
  nav: 'Atamalar',
  title: 'Mektup, Video ve Günlük Atama',
  intro: 'Önce kişileri ekleyin, mektup ve videolarınızı hazırlayın. Burada kime neyin gideceğini ve ne zaman gideceğini seçersiniz.',
  step1: '1. Kişiyi seçin',
  pickPlaceholder: 'Kişi seçin',
  noContacts: 'Henüz kişi eklemediniz. Önce Aile veya Arkadaşlar bölümünden bir kişi ekleyin.',
  step2: '2. Ona gönderilecekleri seçin',
  optional: 'zorunlu değil',
  letters: 'Mektuplar',
  videos: 'Videolar',
  diary: 'Günlük',
  diaryNote: 'Günlüğün tüm kayıtları, süre dolunca hemen gönderilir.',
  none: 'Henüz kayıt yok',
  currentlyFor: 'şu an: {0}',
  step3: '3. Ne zaman gitsin?',
  save: 'Atamayı kaydet',
  saved: 'Atama kaydedildi.',
  needPerson: 'Lütfen bir kişi seçin.',
  needItem: 'Lütfen en az bir mektup, video veya günlük seçin.',
  reportTitle: 'Atama listesi',
  reportEmpty: 'Henüz atama yapmadınız.',
  unassigned: 'Alıcısı seçilmemiş',
  remove: 'Atamayı kaldır',
  diaryAll: 'Günlük (tüm kayıtlar)'
};

const en: AssignStrings = {
  nav: 'Assignments',
  title: 'Assign Letters, Videos and Diary',
  intro: 'First add your people and prepare your letters and videos. Here you choose who gets what, and when.',
  step1: '1. Choose the person',
  pickPlaceholder: 'Choose a person',
  noContacts: 'You have not added anyone yet. Add a person under Family or Friends first.',
  step2: '2. Choose what they receive',
  optional: 'optional',
  letters: 'Letters',
  videos: 'Videos',
  diary: 'Diary',
  diaryNote: 'All diary entries are sent right away once the period is over.',
  none: 'Nothing yet',
  currentlyFor: 'now: {0}',
  step3: '3. When should it be sent?',
  save: 'Save assignment',
  saved: 'Assignment saved.',
  needPerson: 'Please choose a person.',
  needItem: 'Please choose at least one letter, video or the diary.',
  reportTitle: 'Assignment list',
  reportEmpty: 'You have not assigned anything yet.',
  unassigned: 'No recipient yet',
  remove: 'Remove assignment',
  diaryAll: 'Diary (all entries)'
};

const de: AssignStrings = {
  nav: 'Zuweisungen',
  title: 'Briefe, Videos und Tagebuch zuweisen',
  intro: 'Fügen Sie zuerst Personen hinzu und bereiten Sie Briefe und Videos vor. Hier wählen Sie, wer was und wann erhält.',
  step1: '1. Person wählen',
  pickPlaceholder: 'Person wählen',
  noContacts: 'Sie haben noch niemanden hinzugefügt. Fügen Sie zuerst unter Familie oder Freunde eine Person hinzu.',
  step2: '2. Wählen, was sie erhält',
  optional: 'optional',
  letters: 'Briefe',
  videos: 'Videos',
  diary: 'Tagebuch',
  diaryNote: 'Alle Tagebucheinträge werden sofort gesendet, sobald der Zeitraum abgelaufen ist.',
  none: 'Noch nichts vorhanden',
  currentlyFor: 'aktuell: {0}',
  step3: '3. Wann soll es gesendet werden?',
  save: 'Zuweisung speichern',
  saved: 'Zuweisung gespeichert.',
  needPerson: 'Bitte wählen Sie eine Person.',
  needItem: 'Bitte wählen Sie mindestens einen Brief, ein Video oder das Tagebuch.',
  reportTitle: 'Zuweisungsliste',
  reportEmpty: 'Sie haben noch nichts zugewiesen.',
  unassigned: 'Ohne Empfänger',
  remove: 'Zuweisung entfernen',
  diaryAll: 'Tagebuch (alle Einträge)'
};

const fr: AssignStrings = {
  nav: 'Attributions',
  title: 'Attribuer lettres, vidéos et journal',
  intro: 'Ajoutez d’abord vos proches et préparez vos lettres et vidéos. Ici, vous choisissez qui reçoit quoi, et quand.',
  step1: '1. Choisissez la personne',
  pickPlaceholder: 'Choisir une personne',
  noContacts: 'Vous n’avez encore ajouté personne. Ajoutez d’abord une personne dans Famille ou Amis.',
  step2: '2. Choisissez ce qu’elle reçoit',
  optional: 'facultatif',
  letters: 'Lettres',
  videos: 'Vidéos',
  diary: 'Journal',
  diaryNote: 'Toutes les entrées du journal sont envoyées immédiatement à l’issue du délai.',
  none: 'Rien pour le moment',
  currentlyFor: 'actuellement : {0}',
  step3: '3. Quand l’envoyer ?',
  save: 'Enregistrer l’attribution',
  saved: 'Attribution enregistrée.',
  needPerson: 'Veuillez choisir une personne.',
  needItem: 'Veuillez choisir au moins une lettre, une vidéo ou le journal.',
  reportTitle: 'Liste des attributions',
  reportEmpty: 'Vous n’avez encore rien attribué.',
  unassigned: 'Sans destinataire',
  remove: 'Retirer l’attribution',
  diaryAll: 'Journal (toutes les entrées)'
};

const ru: AssignStrings = {
  nav: 'Назначения',
  title: 'Назначение писем, видео и дневника',
  intro: 'Сначала добавьте близких и подготовьте письма и видео. Здесь вы выбираете, кому, что и когда отправить.',
  step1: '1. Выберите человека',
  pickPlaceholder: 'Выберите человека',
  noContacts: 'Вы ещё никого не добавили. Сначала добавьте человека в разделе «Семья» или «Друзья».',
  step2: '2. Выберите, что он получит',
  optional: 'необязательно',
  letters: 'Письма',
  videos: 'Видео',
  diary: 'Дневник',
  diaryNote: 'Все записи дневника отправляются сразу по истечении срока.',
  none: 'Пока ничего нет',
  currentlyFor: 'сейчас: {0}',
  step3: '3. Когда отправить?',
  save: 'Сохранить назначение',
  saved: 'Назначение сохранено.',
  needPerson: 'Выберите человека.',
  needItem: 'Выберите хотя бы одно письмо, видео или дневник.',
  reportTitle: 'Список назначений',
  reportEmpty: 'Вы ещё ничего не назначили.',
  unassigned: 'Без получателя',
  remove: 'Убрать назначение',
  diaryAll: 'Дневник (все записи)'
};

const zh: AssignStrings = {
  nav: '分配',
  title: '分配信件、视频和日记',
  intro: '请先添加亲友并准备好信件和视频。在这里选择谁在何时收到什么。',
  step1: '1. 选择人员',
  pickPlaceholder: '选择人员',
  noContacts: '您还没有添加任何人。请先在“家人”或“朋友”中添加。',
  step2: '2. 选择他们将收到的内容',
  optional: '可选',
  letters: '信件',
  videos: '视频',
  diary: '日记',
  diaryNote: '期限结束后，所有日记条目将立即发送。',
  none: '暂无内容',
  currentlyFor: '当前：{0}',
  step3: '3. 何时发送？',
  save: '保存分配',
  saved: '分配已保存。',
  needPerson: '请选择人员。',
  needItem: '请至少选择一封信、一个视频或日记。',
  reportTitle: '分配列表',
  reportEmpty: '您还没有进行任何分配。',
  unassigned: '尚无收件人',
  remove: '移除分配',
  diaryAll: '日记（全部条目）'
};

const ar: AssignStrings = {
  nav: 'التعيينات',
  title: 'تعيين الرسائل والفيديو واليوميات',
  intro: 'أضف أحبّاءك أولًا وجهّز رسائلك ومقاطعك. هنا تختار من يتلقى ماذا ومتى.',
  step1: '1. اختر الشخص',
  pickPlaceholder: 'اختر شخصًا',
  noContacts: 'لم تضف أحدًا بعد. أضف شخصًا أولًا من العائلة أو الأصدقاء.',
  step2: '2. اختر ما سيتلقاه',
  optional: 'اختياري',
  letters: 'الرسائل',
  videos: 'الفيديو',
  diary: 'اليوميات',
  diaryNote: 'تُرسل جميع مدخلات اليوميات فور انتهاء المدة.',
  none: 'لا يوجد شيء بعد',
  currentlyFor: 'حاليًا: {0}',
  step3: '3. متى يُرسل؟',
  save: 'حفظ التعيين',
  saved: 'تم حفظ التعيين.',
  needPerson: 'الرجاء اختيار شخص.',
  needItem: 'الرجاء اختيار رسالة أو فيديو أو اليوميات على الأقل.',
  reportTitle: 'قائمة التعيينات',
  reportEmpty: 'لم تعيّن أي شيء بعد.',
  unassigned: 'بلا مستلم',
  remove: 'إزالة التعيين',
  diaryAll: 'اليوميات (جميع المدخلات)'
};

export const assignStrings: Record<string, AssignStrings> = { tr, en, de, fr, ru, zh, ar };
