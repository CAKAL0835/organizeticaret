// Ayarlar > gizlilik seçeneği ve root uyarısı metinleri (7 dil).
export interface PrivacyStrings {
  title: string;
  secureLabel: string;
  secureHelp: string;
  rooted: string;
}

const tr: PrivacyStrings = {
  title: 'Gizlilik',
  secureLabel: 'Ekran görüntüsünü ve ekran kaydını engelle',
  secureHelp: 'Açıkken mektuplarınız ve videolarınız ekran görüntüsüne alınamaz, son uygulamalar ekranında da gizlenir.',
  rooted: 'Bu cihaz root\'lu görünüyor. Başka uygulamalar verilerinize erişebilir; özel içerikleriniz için güvenilir bir cihaz kullanmanızı öneririz.'
};
const en: PrivacyStrings = {
  title: 'Privacy',
  secureLabel: 'Block screenshots and screen recording',
  secureHelp: 'When on, your letters and videos cannot be captured in screenshots and are hidden in the recent apps screen.',
  rooted: 'This device appears to be rooted. Other apps may be able to access your data; we recommend using a trusted device for private content.'
};
const de: PrivacyStrings = {
  title: 'Datenschutz',
  secureLabel: 'Screenshots und Bildschirmaufnahme blockieren',
  secureHelp: 'Wenn aktiv, können Ihre Briefe und Videos nicht per Screenshot erfasst werden und sind in der App-Übersicht verborgen.',
  rooted: 'Dieses Gerät scheint gerootet zu sein. Andere Apps könnten auf Ihre Daten zugreifen; für private Inhalte empfehlen wir ein vertrauenswürdiges Gerät.'
};
const fr: PrivacyStrings = {
  title: 'Confidentialité',
  secureLabel: 'Bloquer les captures et l’enregistrement d’écran',
  secureHelp: 'Activé, vos lettres et vidéos ne peuvent pas être capturées et sont masquées dans les applications récentes.',
  rooted: 'Cet appareil semble rooté. D’autres applications pourraient accéder à vos données ; nous recommandons un appareil de confiance pour vos contenus privés.'
};
const ru: PrivacyStrings = {
  title: 'Конфиденциальность',
  secureLabel: 'Запретить скриншоты и запись экрана',
  secureHelp: 'Когда включено, ваши письма и видео нельзя снять на скриншот, а в списке недавних приложений они скрыты.',
  rooted: 'Похоже, на этом устройстве есть root-доступ. Другие приложения могут получить доступ к данным; для личного содержимого рекомендуем надёжное устройство.'
};
const zh: PrivacyStrings = {
  title: '隐私',
  secureLabel: '禁止截屏和录屏',
  secureHelp: '开启后，您的信件和视频无法被截屏，并在最近任务界面中隐藏。',
  rooted: '此设备似乎已获取 root 权限。其他应用可能访问您的数据；建议使用可信设备处理私密内容。'
};
const ar: PrivacyStrings = {
  title: 'الخصوصية',
  secureLabel: 'منع لقطات الشاشة وتسجيل الشاشة',
  secureHelp: 'عند التفعيل لا يمكن التقاط رسائلك ومقاطعك بلقطة شاشة وتُخفى في شاشة التطبيقات الأخيرة.',
  rooted: 'يبدو أن هذا الجهاز مفتوح الجذر (root). قد تصل تطبيقات أخرى إلى بياناتك؛ ننصح باستخدام جهاز موثوق للمحتوى الخاص.'
};

export const privacyStrings: Record<string, PrivacyStrings> = { tr, en, de, fr, ru, zh, ar };
