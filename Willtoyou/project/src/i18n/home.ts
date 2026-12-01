// Ana sayfa metinleri (7 dil): slogan, giriş karşılaması, atama düğmesi, varsayılan kaydırıcı mesajları.
export interface HomeStrings {
  tagline: string;
  welcome: string; // {0} ad
  assignTitle: string;
  assignSub: string;
  slide1: string;
  slide2: string;
  slide3: string;
}

const tr: HomeStrings = {
  tagline: 'Hatıralarda kalıcı olun. Sevdiklerinize mesajlar bırakın.',
  welcome: 'Tekrar hoş geldiniz, {0}',
  assignTitle: 'Mektup ve Video Ata',
  assignSub: 'Kime, neyin, ne zaman gideceğini seçin',
  slide1: 'Hatıralarda kalıcı olun.',
  slide2: 'Söyleyemediklerinizi yarına saklayın.',
  slide3: 'Sevdikleriniz için bir sevgi köprüsü.'
};
const en: HomeStrings = {
  tagline: 'Live on in memories. Leave messages for your loved ones.',
  welcome: 'Welcome back, {0}',
  assignTitle: 'Assign Letters & Videos',
  assignSub: 'Choose who gets what, and when',
  slide1: 'Live on in memories.',
  slide2: 'Save what you could not say for tomorrow.',
  slide3: 'A bridge of love for your dear ones.'
};
const de: HomeStrings = {
  tagline: 'Bleiben Sie in Erinnerung. Hinterlassen Sie Ihren Liebsten Nachrichten.',
  welcome: 'Willkommen zurück, {0}',
  assignTitle: 'Briefe und Videos zuweisen',
  assignSub: 'Wählen Sie, wer was und wann erhält',
  slide1: 'Bleiben Sie in Erinnerung.',
  slide2: 'Bewahren Sie auf, was Sie nicht sagen konnten.',
  slide3: 'Eine Brücke der Liebe für Ihre Liebsten.'
};
const fr: HomeStrings = {
  tagline: 'Restez dans les mémoires. Laissez des messages à vos proches.',
  welcome: 'Bon retour, {0}',
  assignTitle: 'Attribuer lettres et vidéos',
  assignSub: 'Choisissez qui reçoit quoi, et quand',
  slide1: 'Restez dans les mémoires.',
  slide2: 'Gardez pour demain ce que vous n’avez pu dire.',
  slide3: 'Un pont d’amour pour vos proches.'
};
const ru: HomeStrings = {
  tagline: 'Останьтесь в памяти. Оставьте сообщения близким.',
  welcome: 'С возвращением, {0}',
  assignTitle: 'Назначить письма и видео',
  assignSub: 'Выберите, кому, что и когда отправить',
  slide1: 'Останьтесь в памяти.',
  slide2: 'Сохраните на завтра то, что не успели сказать.',
  slide3: 'Мост любви для ваших близких.'
};
const zh: HomeStrings = {
  tagline: '留在记忆中，为亲人留下话语。',
  welcome: '欢迎回来，{0}',
  assignTitle: '分配信件和视频',
  assignSub: '选择谁在何时收到什么',
  slide1: '永留记忆。',
  slide2: '把没能说出口的话留给明天。',
  slide3: '为亲人架起爱的桥梁。'
};
const ar: HomeStrings = {
  tagline: 'ابقَ في الذاكرة. اترك رسائل لأحبائك.',
  welcome: 'مرحبًا بعودتك، {0}',
  assignTitle: 'تعيين الرسائل والفيديو',
  assignSub: 'اختر من يتلقى ماذا ومتى',
  slide1: 'ابقَ في الذاكرة.',
  slide2: 'احفظ لغد ما لم تستطع قوله.',
  slide3: 'جسر محبة لأحبائك.'
};

export const homeStrings: Record<string, HomeStrings> = { tr, en, de, fr, ru, zh, ar };
