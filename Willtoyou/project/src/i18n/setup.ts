// Kurulum ve hareketsizlik ayarları ekranının metinleri (7 dil).
export interface SetupStrings {
  title: string;
  intro: string;
  language: string;
  period: string;
  periodHelp: string;
  d15: string;
  d30: string;
  d60: string;
  d90: string;
  warnings: string;
  warningsHelp: string;
  schedule: string; // {0} uyarı günleri, {1} karar günü
  consent: string;
  consentNeeded: string;
  save: string;
  saved: string;
  settingsTitle: string;
  settingsHelp: string;
}

const tr: SetupStrings = {
  title: 'Hesabınızı ayarlayalım',
  intro: 'Başlamadan önce dilinizi ve giriş uyarılarınızı seçin. Bunları daha sonra Ayarlar bölümünden değiştirebilirsiniz.',
  language: 'Dil',
  period: 'Hareketsizlik süresi',
  periodHelp: 'Bu süre boyunca uygulamaya giriş yapmazsanız uyarılar başlar.',
  d15: '15 gün',
  d30: '1 ay',
  d60: '2 ay',
  d90: '3 ay',
  warnings: 'Uyarı sayısı',
  warningsHelp: 'Her uyarıda e-postayla "şifrenizle uygulamaya giriş yapın" denir. En az 4, en çok 6 uyarı seçebilirsiniz.',
  schedule: 'Uyarılar giriş yapmadığınız {0}. günlerde gönderilir. {1}. günde ve son uyarıdan sonra hâlâ giriş yapmadıysanız karar verilir.',
  consent: 'Seçtiğim süre içinde, tüm uyarılara rağmen e-posta ve şifremle uygulamayı açmazsam, mektuplarımın, videolarımın ve günlüğümün seçtiğim kişilere gönderileceğini kabul ediyorum.',
  consentNeeded: 'Devam etmek için onay kutusunu işaretleyin.',
  save: 'Kaydet ve devam et',
  saved: 'Ayarlar kaydedildi.',
  settingsTitle: 'Giriş uyarıları',
  settingsHelp: 'Ne kadar süre giriş yapmazsanız ve kaç uyarı alacağınızı buradan seçin.'
};

const en: SetupStrings = {
  title: "Let's set up your account",
  intro: 'Before you start, choose your language and sign-in reminders. You can change them later in Settings.',
  language: 'Language',
  period: 'Inactivity period',
  periodHelp: 'If you do not sign in to the app during this time, reminders begin.',
  d15: '15 days',
  d30: '1 month',
  d60: '2 months',
  d90: '3 months',
  warnings: 'Number of reminders',
  warningsHelp: 'Each reminder asks you by email to sign in with your password. You can choose 4 to 6 reminders.',
  schedule: 'Reminders are sent on days {0} without a sign-in. A decision is made on day {1}, after the last reminder, if you still have not signed in.',
  consent: 'If I do not open the app with my email and password within the period I chose, despite all reminders, I agree that my letters, videos and diary will be sent to the people I chose.',
  consentNeeded: 'Please tick the box to continue.',
  save: 'Save and continue',
  saved: 'Settings saved.',
  settingsTitle: 'Sign-in reminders',
  settingsHelp: 'Choose how long you can be away and how many reminders you receive.'
};

const de: SetupStrings = {
  title: 'Richten wir Ihr Konto ein',
  intro: 'Wählen Sie vorab Ihre Sprache und Ihre Anmelde-Erinnerungen. Sie können beides später in den Einstellungen ändern.',
  language: 'Sprache',
  period: 'Zeitraum ohne Anmeldung',
  periodHelp: 'Melden Sie sich in diesem Zeitraum nicht in der App an, beginnen die Erinnerungen.',
  d15: '15 Tage',
  d30: '1 Monat',
  d60: '2 Monate',
  d90: '3 Monate',
  warnings: 'Anzahl der Erinnerungen',
  warningsHelp: 'Jede Erinnerung bittet Sie per E-Mail, sich mit Ihrem Passwort anzumelden. Sie können 4 bis 6 Erinnerungen wählen.',
  schedule: 'Erinnerungen werden an den Tagen {0} ohne Anmeldung gesendet. An Tag {1} wird nach der letzten Erinnerung entschieden, falls Sie sich weiterhin nicht angemeldet haben.',
  consent: 'Wenn ich die App im gewählten Zeitraum trotz aller Erinnerungen nicht mit E-Mail und Passwort öffne, stimme ich zu, dass meine Briefe, Videos und mein Tagebuch an die von mir gewählten Personen gesendet werden.',
  consentNeeded: 'Bitte setzen Sie das Häkchen, um fortzufahren.',
  save: 'Speichern und fortfahren',
  saved: 'Einstellungen gespeichert.',
  settingsTitle: 'Anmelde-Erinnerungen',
  settingsHelp: 'Wählen Sie, wie lange Sie abwesend sein dürfen und wie viele Erinnerungen Sie erhalten.'
};

const fr: SetupStrings = {
  title: 'Configurons votre compte',
  intro: 'Avant de commencer, choisissez votre langue et vos rappels de connexion. Vous pourrez les modifier plus tard dans les Paramètres.',
  language: 'Langue',
  period: "Durée d'inactivité",
  periodHelp: "Si vous ne vous connectez pas à l'application pendant cette durée, les rappels commencent.",
  d15: '15 jours',
  d30: '1 mois',
  d60: '2 mois',
  d90: '3 mois',
  warnings: 'Nombre de rappels',
  warningsHelp: 'Chaque rappel vous demande par e-mail de vous connecter avec votre mot de passe. Vous pouvez choisir de 4 à 6 rappels.',
  schedule: "Les rappels sont envoyés aux jours {0} sans connexion. Une décision est prise au jour {1}, après le dernier rappel, si vous ne vous êtes toujours pas connecté.",
  consent: 'Si je n\'ouvre pas l\'application avec mon e-mail et mon mot de passe pendant la durée choisie, malgré tous les rappels, j\'accepte que mes lettres, vidéos et mon journal soient envoyés aux personnes que j\'ai choisies.',
  consentNeeded: 'Cochez la case pour continuer.',
  save: 'Enregistrer et continuer',
  saved: 'Paramètres enregistrés.',
  settingsTitle: 'Rappels de connexion',
  settingsHelp: "Choisissez la durée d'absence autorisée et le nombre de rappels reçus."
};

const ru: SetupStrings = {
  title: 'Настроим вашу учётную запись',
  intro: 'Перед началом выберите язык и напоминания о входе. Позже их можно изменить в настройках.',
  language: 'Язык',
  period: 'Период без входа',
  periodHelp: 'Если вы не войдёте в приложение в течение этого срока, начнутся напоминания.',
  d15: '15 дней',
  d30: '1 месяц',
  d60: '2 месяца',
  d90: '3 месяца',
  warnings: 'Количество напоминаний',
  warningsHelp: 'Каждое напоминание просит по электронной почте войти с паролем. Можно выбрать от 4 до 6 напоминаний.',
  schedule: 'Напоминания отправляются на дни без входа: {0}. На {1}-й день после последнего напоминания принимается решение, если вы всё ещё не вошли.',
  consent: 'Если в выбранный срок, несмотря на все напоминания, я не открою приложение с помощью почты и пароля, я согласен(на), что мои письма, видео и дневник будут отправлены выбранным мной людям.',
  consentNeeded: 'Поставьте галочку, чтобы продолжить.',
  save: 'Сохранить и продолжить',
  saved: 'Настройки сохранены.',
  settingsTitle: 'Напоминания о входе',
  settingsHelp: 'Выберите, как долго вы можете отсутствовать и сколько напоминаний получать.'
};

const zh: SetupStrings = {
  title: '设置您的账户',
  intro: '开始之前，请选择语言和登录提醒。之后可在设置中修改。',
  language: '语言',
  period: '未登录期限',
  periodHelp: '如果您在此期限内没有登录应用，提醒将开始发送。',
  d15: '15 天',
  d30: '1 个月',
  d60: '2 个月',
  d90: '3 个月',
  warnings: '提醒次数',
  warningsHelp: '每次提醒都会通过电子邮件请您用密码登录。可选择 4 至 6 次提醒。',
  schedule: '在未登录的第 {0} 天发送提醒。第 {1} 天，若最后一次提醒后您仍未登录，系统将作出判定。',
  consent: '如果在我选择的期限内，尽管收到所有提醒，我仍未用邮箱和密码打开应用，我同意将我的信件、视频和日记发送给我选择的人。',
  consentNeeded: '请勾选复选框以继续。',
  save: '保存并继续',
  saved: '设置已保存。',
  settingsTitle: '登录提醒',
  settingsHelp: '选择您可离开多久以及接收多少次提醒。'
};

const ar: SetupStrings = {
  title: 'لنُعدّ حسابك',
  intro: 'قبل البدء، اختر لغتك وتذكيرات تسجيل الدخول. يمكنك تغييرها لاحقًا من الإعدادات.',
  language: 'اللغة',
  period: 'مدة عدم النشاط',
  periodHelp: 'إذا لم تسجّل الدخول إلى التطبيق خلال هذه المدة تبدأ التذكيرات.',
  d15: '15 يومًا',
  d30: 'شهر واحد',
  d60: 'شهران',
  d90: '3 أشهر',
  warnings: 'عدد التذكيرات',
  warningsHelp: 'يطلب منك كل تذكير عبر البريد الإلكتروني تسجيل الدخول بكلمة المرور. يمكنك اختيار من 4 إلى 6 تذكيرات.',
  schedule: 'تُرسل التذكيرات في الأيام {0} دون تسجيل دخول. يُتخذ القرار في اليوم {1} بعد آخر تذكير إن لم تسجّل الدخول بعد.',
  consent: 'إذا لم أفتح التطبيق ببريدي وكلمة مروري خلال المدة التي اخترتها رغم كل التذكيرات، فإنني أوافق على إرسال رسائلي ومقاطع الفيديو ومذكراتي إلى الأشخاص الذين اخترتهم.',
  consentNeeded: 'ضع علامة في المربع للمتابعة.',
  save: 'حفظ ومتابعة',
  saved: 'تم حفظ الإعدادات.',
  settingsTitle: 'تذكيرات تسجيل الدخول',
  settingsHelp: 'اختر المدة التي يمكنك الغياب فيها وعدد التذكيرات.'
};

export const setupStrings: Record<string, SetupStrings> = { tr, en, de, fr, ru, zh, ar };
