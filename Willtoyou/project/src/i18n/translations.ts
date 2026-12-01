export interface Translation {
  // Header
  appName: string;
  appDescription: string;
  premium: string;
  trial: string;
  expired: string;

  // Navigation
  dashboard: string;
  family: string;
  friends: string;
  messages: string;
  videos: string;
  profile: string;
  opportunities: string;
  subscription: string;
  security: string;
  settings: string;

  // Dashboard
  welcomeBack: string;
  manageDigitalLegacy: string;
  subscriptionAlert: string;
  subscriptionExpires: string;
  familyMembers: string;
  addFamilyMember: string;
  recordVideo: string;
  writeMessage: string;
  recentActivity: string;
  lastLogin: string;
  premiumMembership: string;
  daysRemaining: string;
  securityStatus: string;
  activeAndSecure: string;

  // Family Panel
  familyMembersTitle: string;
  familyMembersRegistered: string;
  newFamilyMember: string;
  fullName: string;
  email: string;
  phone: string;
  relationship: string;
  selectRelationship: string;
  spouse: string;
  mother: string;
  father: string;
  son: string;
  daughter: string;
  sibling: string;
  other: string;
  cancel: string;
  add: string;
  edit: string;
  delete: string;
  recordVideoFor: string;
  writeLetterFor: string;
  canAddMore: string;

  // Friends Panel
  myFriends: string;
  friendsRegistered: string;
  newFriend: string;
  friend: string;
  addNewFriend: string;

  // Messages Panel
  myLetters: string;
  lettersWritten: string;
  newLetter: string;
  editLetter: string;
  writeNewLetter: string;
  recipient: string;
  familyMember: string;
  letterTitle: string;
  letterContent: string;
  dear: string;
  save: string;
  update: string;
  preview: string;
  created: string;
  updated: string;
  leaveSpecialMessages: string;

  // Videos Panel
  myVideoMessages: string;
  videosRecorded: string;
  newVideo: string;
  editVideo: string;
  recordNewVideo: string;
  videoTitle: string;
  description: string;
  videoFile: string;
  dragDropVideo: string;
  maxSize: string;
  selectFile: string;
  watch: string;
  leaveVideoMessages: string;

  // Profile Panel
  referFriends: string;
  earnFreeMonths: string;
  referralsCount: string;
  freeMonthsEarned: string;
  referralCode: string;
  copyLink: string;
  shareReferralCode: string;
  shareVia: string;

  // Delivery Options
  deliveryOptions: string;
  selectDeliveryMethods: string;

  // Subscription Panel
  subscriptionStatus: string;
  managePremiumMembership: string;
  membership: string;
  renewMembership: string;
  viewInvoice: string;
  membershipPlans: string;
  mostPopular: string;
  monthsFree: string;
  getStarted: string;
  choosePlan: string;
  paymentHistory: string;
  successful: string;
  creditCard: string;

  // Admin Panel
  adminPanel: string;
  administrator: string;
  manageUsers: string;
  userManagement: string;
  searchUsers: string;
  allStatus: string;
  active: string;
  user: string;
  status: string;
  warnings: string;
  content: string;
  actions: string;
  userContentManagement: string;
  searchContent: string;
  allContent: string;
  view: string;
  details: string;
  creator: string;
  type: string;
  deleteContent: string;
  notificationTemplates: string;
  triggeredAfter: string;
  emailSubject: string;
  emailContent: string;
  smsContent: string;
  editTemplate: string;
  daysAfterLastLogin: string;
  saveChanges: string;
  systemStatistics: string;
  totalUsers: string;
  activeSubscriptions: string;
  usersAtRisk: string;
  totalContent: string;

  // Admin Login
  adminPanelTitle: string;
  administration: string;
  username: string;
  password: string;
  enterUsername: string;
  enterPassword: string;
  invalidCredentials: string;
  signIn: string;
  authorizedPersonnel: string;

  // Promo Video
  welcomeVideo: string;
  dontShowAgain: string;

  // Contact & Legal
  contactForm: string;
  contactEmail: string;
  contactMessage: string;
  sendMessage: string;
  userAgreement: string;
  privacyPolicy: string;
  termsOfService: string;
  agreeToTerms: string;

  // Diary Feature
  diary: string;
  dailyDiary: string;
  writeDiary: string;
  diaryEntry: string;
  diaryDate: string;
  diaryContent: string;
  saveDiary: string;
  diaryRecipients: string;
  selectDiaryRecipients: string;
  diarySubscription: string;

  // New Subscription Plans
  silverPlan: string;
  platinumPlan: string;
  goldPlan: string;
  silverFeatures: string;
  platinumFeatures: string;
  goldFeatures: string;

  // Message Cover
  messageCover: string;
  coverTemplate: string;
  editCover: string;
  coverPreview: string;

  // Common
  yes: string;
  no: string;
  close: string;
  confirm: string;
  warning: string;
  error: string;
  success: string;
  loading: string;
  pleaseWait: string;
  areYouSure: string;
  deleteConfirmation: string;
  language: string;
}

export const translations: Record<string, Translation> = {
  tr: {
    // Header
    appName: "WillToYou",
    appDescription: "Dijital Miras Platformu",
    premium: "Premium",
    trial: "Deneme",
    expired: "Süresi Dolmuş",

    // Navigation
    dashboard: "Ana Sayfa",
    family: "Aile",
    friends: "Arkadaşlar",
    messages: "Mektuplar",
    videos: "Videolar",
    profile: "Profil",
    opportunities: "Fırsatlar",
    subscription: "Abonelik",
    security: "Güvenlik",
    settings: "Ayarlar",

    // Dashboard
    welcomeBack: "Tekrar Hoş Geldiniz",
    manageDigitalLegacy: "Dijital mirasınızı yönetin ve sevdiklerinize mesajlar bırakın",
    subscriptionAlert: "Abonelik Uyarısı",
    subscriptionExpires: "Premium aboneliğinizin süresi",
    familyMembers: "Aile Üyeleri",
    addFamilyMember: "Aile Üyesi Ekle",
    recordVideo: "Video Kaydet",
    writeMessage: "Mektup Yaz",
    recentActivity: "Son Aktiviteler",
    lastLogin: "Son Giriş",
    premiumMembership: "Premium Üyelik",
    daysRemaining: "gün sonra doluyor",
    securityStatus: "Güvenlik Durumu",
    activeAndSecure: "Aktif ve Güvenli",

    // Family Panel
    familyMembersTitle: "Aile Üyeleri",
    familyMembersRegistered: "aile üyesi kayıtlı",
    newFamilyMember: "Yeni Aile Üyesi",
    fullName: "Ad Soyad",
    email: "E-posta",
    phone: "Telefon",
    relationship: "Yakınlık",
    selectRelationship: "Yakınlık Seçin",
    spouse: "Eş",
    mother: "Anne",
    father: "Baba",
    son: "Oğul",
    daughter: "Kız",
    sibling: "Kardeş",
    other: "Diğer",
    cancel: "İptal",
    add: "Ekle",
    edit: "Düzenle",
    delete: "Sil",
    recordVideoFor: "Video Kaydet",
    writeLetterFor: "Mektup Yaz",
    canAddMore: "Daha ekleyebilirsiniz",

    // Friends Panel
    myFriends: "Arkadaşlarım",
    friendsRegistered: "arkadaş kayıtlı",
    newFriend: "Yeni Arkadaş",
    friend: "Arkadaş",
    addNewFriend: "Yeni Arkadaş Ekle",

    // Messages Panel
    myLetters: "Mektuplarım",
    lettersWritten: "mektup yazıldı",
    newLetter: "Yeni Mektup",
    editLetter: "Mektubu Düzenle",
    writeNewLetter: "Yeni Mektup Yaz",
    recipient: "Alıcı",
    familyMember: "Aile Üyesi",
    letterTitle: "Mektup Başlığı",
    letterContent: "Mektup İçeriği",
    dear: "Sevgili...",
    save: "Kaydet",
    update: "Güncelle",
    preview: "Önizleme",
    created: "Oluşturuldu",
    updated: "Güncellendi",
    leaveSpecialMessages: "Sevdiklerinize özel mesajlar bırakın",

    // Videos Panel
    myVideoMessages: "Video Mesajlarım",
    videosRecorded: "video kaydedildi",
    newVideo: "Yeni Video",
    editVideo: "Videoyu Düzenle",
    recordNewVideo: "Yeni Video Kaydet",
    videoTitle: "Video Başlığı",
    description: "Açıklama",
    videoFile: "Video Dosyası",
    dragDropVideo: "Video dosyanızı buraya sürükleyin veya seçin",
    maxSize: "MP4, MOV, AVI (Maks: 100MB)",
    selectFile: "Dosya Seç",
    watch: "İzle",
    leaveVideoMessages: "Sevdiklerinize özel video mesajları bırakın",

    // Profile Panel
    referFriends: "Arkadaşlarınızı davet edin",
    earnFreeMonths: "ücretsiz aylar kazanın",
    referralsCount: "Referans Sayısı",
    freeMonthsEarned: "Kazanılan Ücretsiz Ay",
    referralCode: "Referans Kodunuz",
    copyLink: "Linki Kopyala",
    shareReferralCode: "Referans Kodunu Paylaş",
    shareVia: "Şununla Paylaş",

    // Delivery Options
    deliveryOptions: "Gönderim Seçenekleri",
    selectDeliveryMethods: "Gönderim yöntemlerini seçin",

    // Subscription Panel
    subscriptionStatus: "Abonelik Durumu",
    managePremiumMembership: "Premium üyeliğinizi yönetin ve planınızı güncelleyin",
    membership: "Üyelik",
    renewMembership: "Üyeliği Yenile",
    viewInvoice: "Faturayı Görüntüle",
    membershipPlans: "Üyelik Planları",
    mostPopular: "En Popüler",
    monthsFree: "ay ücretsiz",
    getStarted: "Başlayın",
    choosePlan: "Plan Seç",
    paymentHistory: "Ödeme Geçmişi",
    successful: "Başarılı",
    creditCard: "Kredi Kartı",

    // Admin Panel
    adminPanel: "Yönetici Paneli",
    administrator: "Yönetici",
    manageUsers: "Kullanıcıları, içerikleri, bildirimleri ve sistem ayarlarını yönetin",
    userManagement: "Kullanıcı Yönetimi",
    searchUsers: "Kullanıcı ara...",
    allStatus: "Tüm Durumlar",
    active: "Aktif",
    user: "Kullanıcı",
    status: "Durum",
    warnings: "Uyarılar",
    content: "İçerik",
    actions: "İşlemler",
    userContentManagement: "Kullanıcı İçerik Yönetimi",
    searchContent: "İçerik ara...",
    allContent: "Tüm İçerikler",
    view: "Görüntüle",
    details: "Detaylar",
    creator: "Oluşturan",
    type: "Tür",
    deleteContent: "İçeriği Sil",
    notificationTemplates: "Bildirim Şablonları",
    triggeredAfter: "Sonra tetiklenir",
    emailSubject: "E-posta Konusu",
    emailContent: "E-posta İçeriği",
    smsContent: "SMS İçeriği",
    editTemplate: "Şablonu Düzenle",
    daysAfterLastLogin: "Son girişten sonraki günler",
    saveChanges: "Değişiklikleri Kaydet",
    systemStatistics: "Sistem İstatistikleri",
    totalUsers: "Toplam Kullanıcı",
    activeSubscriptions: "Aktif Abonelikler",
    usersAtRisk: "Risk Altındaki Kullanıcılar",
    totalContent: "Toplam İçerik",

    // Admin Login
    adminPanelTitle: "Yönetici Paneli",
    administration: "WillToYou Yönetimi",
    username: "Kullanıcı Adı",
    password: "Şifre",
    enterUsername: "Kullanıcı adını girin",
    enterPassword: "Şifreyi girin",
    invalidCredentials: "Geçersiz kullanıcı adı veya şifre",
    signIn: "Giriş Yap",
    authorizedPersonnel: "Sadece yetkili personel. Tüm erişimler kaydedilir ve izlenir.",

    // Promo Video
    welcomeVideo: "Hoş Geldin Videosu",
    dontShowAgain: "Bir daha gösterme",

    // Contact & Legal
    contactForm: "İletişim Formu",
    contactEmail: "İletişim E-postası",
    contactMessage: "Mesajınız",
    sendMessage: "Mesaj Gönder",
    userAgreement: "Kullanıcı Sözleşmesi",
    privacyPolicy: "Gizlilik Politikası",
    termsOfService: "Hizmet Şartları",
    agreeToTerms: "Sözleşmeleri kabul ediyorum",

    // Diary Feature
    diary: "Günlük",
    dailyDiary: "Günlük Yazılarım",
    writeDiary: "Günlük Yaz",
    diaryEntry: "Günlük Girişi",
    diaryDate: "Tarih",
    diaryContent: "Günlük İçeriği",
    saveDiary: "Günlüğü Kaydet",
    diaryRecipients: "Günlük Alıcıları",
    selectDiaryRecipients: "3 kişi seçin",
    diarySubscription: "Günlük Aboneliği (+5$/ay)",

    // New Subscription Plans
    silverPlan: "Gümüş Plan",
    platinumPlan: "Platin Plan",
    goldPlan: "Altın Plan",
    silverFeatures: "3 kişiye sadece mektup",
    platinumFeatures: "3 mektup + 2 video",
    goldFeatures: "10 mektup + 10 video",

    // Message Cover
    messageCover: "Mesaj Kapağı",
    coverTemplate: "Kapak Şablonu",
    editCover: "Kapağı Düzenle",
    coverPreview: "Kapak Önizlemesi",

    // Common
    yes: "Evet",
    no: "Hayır",
    close: "Kapat",
    confirm: "Onayla",
    warning: "Uyarı",
    error: "Hata",
    success: "Başarılı",
    loading: "Yükleniyor",
    pleaseWait: "Lütfen bekleyin",
    areYouSure: "Emin misiniz?",
    deleteConfirmation: "Bunu silmek istediğinizden emin misiniz?",
    language: "Dil",
  },

  en: {
    // Header
    appName: "WillToYou",
    appDescription: "Digital Legacy Platform",
    premium: "Premium",
    trial: "Trial",
    expired: "Expired",

    // Navigation
    dashboard: "Dashboard",
    family: "Family",
    friends: "Friends",
    messages: "Messages",
    videos: "Videos",
    profile: "Profile",
    opportunities: "Opportunities",
    subscription: "Subscription",
    security: "Security",
    settings: "Settings",

    // Dashboard
    welcomeBack: "Welcome Back",
    manageDigitalLegacy: "Manage your digital legacy and leave messages for your loved ones",
    subscriptionAlert: "Subscription Alert",
    subscriptionExpires: "Your premium subscription expires in",
    familyMembers: "Family Members",
    addFamilyMember: "Add Family Member",
    recordVideo: "Record Video",
    writeMessage: "Write Letter",
    recentActivity: "Recent Activity",
    lastLogin: "Last Login",
    premiumMembership: "Premium Membership",
    daysRemaining: "days remaining",
    securityStatus: "Security Status",
    activeAndSecure: "Active and Secure",

    // Family Panel
    familyMembersTitle: "Family Members",
    familyMembersRegistered: "family members registered",
    newFamilyMember: "New Family Member",
    fullName: "Full Name",
    email: "Email",
    phone: "Phone",
    relationship: "Relationship",
    selectRelationship: "Select Relationship",
    spouse: "Spouse",
    mother: "Mother",
    father: "Father",
    son: "Son",
    daughter: "Daughter",
    sibling: "Sibling",
    other: "Other",
    cancel: "Cancel",
    add: "Add",
    edit: "Edit",
    delete: "Delete",
    recordVideoFor: "Record Video",
    writeLetterFor: "Write Letter",
    canAddMore: "You can add",

    // Friends Panel
    myFriends: "My Friends",
    friendsRegistered: "friends registered",
    newFriend: "New Friend",
    friend: "Friend",
    addNewFriend: "Add New Friend",

    // Messages Panel
    myLetters: "My Letters",
    lettersWritten: "letters written",
    newLetter: "New Letter",
    editLetter: "Edit Letter",
    writeNewLetter: "Write New Letter",
    recipient: "Recipient",
    familyMember: "Family Member",
    letterTitle: "Letter Title",
    letterContent: "Letter Content",
    dear: "Dear...",
    save: "Save",
    update: "Update",
    preview: "Preview",
    created: "Created",
    updated: "Updated",
    leaveSpecialMessages: "Leave special messages for your loved ones",

    // Videos Panel
    myVideoMessages: "My Video Messages",
    videosRecorded: "videos recorded",
    newVideo: "New Video",
    editVideo: "Edit Video",
    recordNewVideo: "Record New Video",
    videoTitle: "Video Title",
    description: "Description",
    videoFile: "Video File",
    dragDropVideo: "Drag and drop your video file here or select",
    maxSize: "MP4, MOV, AVI (Max: 100MB)",
    selectFile: "Select File",
    watch: "Watch",
    leaveVideoMessages: "Leave special video messages for your loved ones",

    // Profile Panel
    referFriends: "Refer friends",
    earnFreeMonths: "and earn free months",
    referralsCount: "Referrals Count",
    freeMonthsEarned: "Free Months Earned",
    referralCode: "Your Referral Code",
    copyLink: "Copy Link",
    shareReferralCode: "Share Referral Code",
    shareVia: "Share Via",

    // Delivery Options
    deliveryOptions: "Delivery Options",
    selectDeliveryMethods: "Select delivery methods",

    // Subscription Panel
    subscriptionStatus: "Subscription Status",
    managePremiumMembership: "Manage your premium membership and update your plan",
    membership: "Membership",
    renewMembership: "Renew Membership",
    viewInvoice: "View Invoice",
    membershipPlans: "Membership Plans",
    mostPopular: "Most Popular",
    monthsFree: "months free",
    getStarted: "Get Started",
    choosePlan: "Choose Plan",
    paymentHistory: "Payment History",
    successful: "Successful",
    creditCard: "Credit Card",

    // Admin Panel
    adminPanel: "Admin Panel",
    administrator: "Administrator",
    manageUsers: "Manage users, content, notifications, and system settings",
    userManagement: "User Management",
    searchUsers: "Search users...",
    allStatus: "All Status",
    active: "Active",
    user: "User",
    status: "Status",
    warnings: "Warnings",
    content: "Content",
    actions: "Actions",
    userContentManagement: "User Content Management",
    searchContent: "Search content...",
    allContent: "All Content",
    view: "View",
    details: "Details",
    creator: "Creator",
    type: "Type",
    deleteContent: "Delete Content",
    notificationTemplates: "Notification Templates",
    triggeredAfter: "Triggered after",
    emailSubject: "Email Subject",
    emailContent: "Email Content",
    smsContent: "SMS Content",
    editTemplate: "Edit Template",
    daysAfterLastLogin: "Days After Last Login",
    saveChanges: "Save Changes",
    systemStatistics: "System Statistics",
    totalUsers: "Total Users",
    activeSubscriptions: "Active Subscriptions",
    usersAtRisk: "Users at Risk",
    totalContent: "Total Content",

    // Admin Login
    adminPanelTitle: "Admin Panel",
    administration: "WillToYou Administration",
    username: "Username",
    password: "Password",
    enterUsername: "Enter username",
    enterPassword: "Enter password",
    invalidCredentials: "Invalid username or password",
    signIn: "Sign In",
    authorizedPersonnel: "Authorized personnel only. All access is logged and monitored.",

    // Promo Video
    welcomeVideo: "Welcome Video",
    dontShowAgain: "Don't show again",

    // Contact & Legal
    contactForm: "Contact Form",
    contactEmail: "Contact Email",
    contactMessage: "Your Message",
    sendMessage: "Send Message",
    userAgreement: "User Agreement",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    agreeToTerms: "I agree to the terms",

    // Diary Feature
    diary: "Diary",
    dailyDiary: "Daily Diary",
    writeDiary: "Write Diary",
    diaryEntry: "Diary Entry",
    diaryDate: "Date",
    diaryContent: "Diary Content",
    saveDiary: "Save Diary",
    diaryRecipients: "Diary Recipients",
    selectDiaryRecipients: "Select 3 people",
    diarySubscription: "Diary Subscription (+$5/month)",

    // New Subscription Plans
    silverPlan: "Silver Plan",
    platinumPlan: "Platinum Plan",
    goldPlan: "Gold Plan",
    silverFeatures: "3 people, letters only",
    platinumFeatures: "3 letters + 2 videos",
    goldFeatures: "10 letters + 10 videos",

    // Message Cover
    messageCover: "Message Cover",
    coverTemplate: "Cover Template",
    editCover: "Edit Cover",
    coverPreview: "Cover Preview",

    // Common
    yes: "Yes",
    no: "No",
    close: "Close",
    confirm: "Confirm",
    warning: "Warning",
    error: "Error",
    success: "Success",
    loading: "Loading",
    pleaseWait: "Please wait",
    areYouSure: "Are you sure?",
    deleteConfirmation: "Are you sure you want to delete this?",
    language: "Language",
  },

  de: {
    // Header
    appName: "WillToYou",
    appDescription: "Digitale Vermächtnis-Plattform",
    premium: "Premium",
    trial: "Testversion",
    expired: "Abgelaufen",

    // Navigation
    dashboard: "Dashboard",
    family: "Familie",
    friends: "Freunde",
    messages: "Nachrichten",
    videos: "Videos",
    profile: "Profil",
    opportunities: "Möglichkeiten",
    subscription: "Abonnement",
    security: "Sicherheit",
    settings: "Einstellungen",

    // Dashboard
    welcomeBack: "Willkommen zurück",
    manageDigitalLegacy: "Verwalten Sie Ihr digitales Vermächtnis und hinterlassen Sie Nachrichten für Ihre Lieben",
    subscriptionAlert: "Abonnement-Warnung",
    subscriptionExpires: "Ihr Premium-Abonnement läuft ab in",
    familyMembers: "Familienmitglieder",
    addFamilyMember: "Familienmitglied hinzufügen",
    recordVideo: "Video aufnehmen",
    writeMessage: "Brief schreiben",
    recentActivity: "Letzte Aktivität",
    lastLogin: "Letzte Anmeldung",
    premiumMembership: "Premium-Mitgliedschaft",
    daysRemaining: "Tage verbleibend",
    securityStatus: "Sicherheitsstatus",
    activeAndSecure: "Aktiv und sicher",

    // Family Panel
    familyMembersTitle: "Familienmitglieder",
    familyMembersRegistered: "Familienmitglieder registriert",
    newFamilyMember: "Neues Familienmitglied",
    fullName: "Vollständiger Name",
    email: "E-Mail",
    phone: "Telefon",
    relationship: "Beziehung",
    selectRelationship: "Beziehung auswählen",
    spouse: "Ehepartner",
    mother: "Mutter",
    father: "Vater",
    son: "Sohn",
    daughter: "Tochter",
    sibling: "Geschwister",
    other: "Andere",
    cancel: "Abbrechen",
    add: "Hinzufügen",
    edit: "Bearbeiten",
    delete: "Löschen",
    recordVideoFor: "Video aufnehmen",
    writeLetterFor: "Brief schreiben",
    canAddMore: "Sie können hinzufügen",

    // Friends Panel
    myFriends: "Meine Freunde",
    friendsRegistered: "Freunde registriert",
    newFriend: "Neuer Freund",
    friend: "Freund",
    addNewFriend: "Neuen Freund hinzufügen",

    // Messages Panel
    myLetters: "Meine Briefe",
    lettersWritten: "Briefe geschrieben",
    newLetter: "Neuer Brief",
    editLetter: "Brief bearbeiten",
    writeNewLetter: "Neuen Brief schreiben",
    recipient: "Empfänger",
    familyMember: "Familienmitglied",
    letterTitle: "Brief-Titel",
    letterContent: "Brief-Inhalt",
    dear: "Liebe/r...",
    save: "Speichern",
    update: "Aktualisieren",
    preview: "Vorschau",
    created: "Erstellt",
    updated: "Aktualisiert",
    leaveSpecialMessages: "Hinterlassen Sie besondere Nachrichten für Ihre Lieben",

    // Videos Panel
    myVideoMessages: "Meine Video-Nachrichten",
    videosRecorded: "Videos aufgenommen",
    newVideo: "Neues Video",
    editVideo: "Video bearbeiten",
    recordNewVideo: "Neues Video aufnehmen",
    videoTitle: "Video-Titel",
    description: "Beschreibung",
    videoFile: "Video-Datei",
    dragDropVideo: "Ziehen Sie Ihre Video-Datei hierher oder wählen Sie",
    maxSize: "MP4, MOV, AVI (Max: 100MB)",
    selectFile: "Datei auswählen",
    watch: "Ansehen",
    leaveVideoMessages: "Hinterlassen Sie besondere Video-Nachrichten für Ihre Lieben",

    // Profile Panel
    referFriends: "Freunde empfehlen",
    earnFreeMonths: "und kostenlose Monate verdienen",
    referralsCount: "Empfehlungsanzahl",
    freeMonthsEarned: "Verdiente kostenlose Monate",
    referralCode: "Ihr Empfehlungscode",
    copyLink: "Link kopieren",
    shareReferralCode: "Empfehlungscode teilen",
    shareVia: "Teilen über",

    // Delivery Options
    deliveryOptions: "Zustellungsoptionen",
    selectDeliveryMethods: "Zustellungsmethoden auswählen",

    // Subscription Panel
    subscriptionStatus: "Abonnement-Status",
    managePremiumMembership: "Verwalten Sie Ihre Premium-Mitgliedschaft und aktualisieren Sie Ihren Plan",
    membership: "Mitgliedschaft",
    renewMembership: "Mitgliedschaft erneuern",
    viewInvoice: "Rechnung anzeigen",
    membershipPlans: "Mitgliedschaftspläne",
    mostPopular: "Am beliebtesten",
    monthsFree: "Monate kostenlos",
    getStarted: "Loslegen",
    choosePlan: "Plan wählen",
    paymentHistory: "Zahlungshistorie",
    successful: "Erfolgreich",
    creditCard: "Kreditkarte",

    // Admin Panel
    adminPanel: "Admin-Panel",
    administrator: "Administrator",
    manageUsers: "Benutzer, Inhalte, Benachrichtigungen und Systemeinstellungen verwalten",
    userManagement: "Benutzerverwaltung",
    searchUsers: "Benutzer suchen...",
    allStatus: "Alle Status",
    active: "Aktiv",
    user: "Benutzer",
    status: "Status",
    warnings: "Warnungen",
    content: "Inhalt",
    actions: "Aktionen",
    userContentManagement: "Benutzerinhalts-Verwaltung",
    searchContent: "Inhalt suchen...",
    allContent: "Alle Inhalte",
    view: "Anzeigen",
    details: "Details",
    creator: "Ersteller",
    type: "Typ",
    deleteContent: "Inhalt löschen",
    notificationTemplates: "Benachrichtigungsvorlagen",
    triggeredAfter: "Ausgelöst nach",
    emailSubject: "E-Mail-Betreff",
    emailContent: "E-Mail-Inhalt",
    smsContent: "SMS-Inhalt",
    editTemplate: "Vorlage bearbeiten",
    daysAfterLastLogin: "Tage nach letzter Anmeldung",
    saveChanges: "Änderungen speichern",
    systemStatistics: "Systemstatistiken",
    totalUsers: "Gesamte Benutzer",
    activeSubscriptions: "Aktive Abonnements",
    usersAtRisk: "Benutzer in Gefahr",
    totalContent: "Gesamter Inhalt",

    // Admin Login
    adminPanelTitle: "Admin-Panel",
    administration: "WillToYou Administration",
    username: "Benutzername",
    password: "Passwort",
    enterUsername: "Benutzername eingeben",
    enterPassword: "Passwort eingeben",
    invalidCredentials: "Ungültiger Benutzername oder Passwort",
    signIn: "Anmelden",
    authorizedPersonnel: "Nur autorisiertes Personal. Alle Zugriffe werden protokolliert und überwacht.",

    // Promo Video
    welcomeVideo: "Willkommensvideo",
    dontShowAgain: "Nicht mehr anzeigen",

    // Contact & Legal
    contactForm: "Kontaktformular",
    contactEmail: "Kontakt E-Mail",
    contactMessage: "Ihre Nachricht",
    sendMessage: "Nachricht senden",
    userAgreement: "Benutzervereinbarung",
    privacyPolicy: "Datenschutzrichtlinie",
    termsOfService: "Nutzungsbedingungen",
    agreeToTerms: "Ich stimme den Bedingungen zu",

    // Diary Feature
    diary: "Tagebuch",
    dailyDiary: "Tägliches Tagebuch",
    writeDiary: "Tagebuch schreiben",
    diaryEntry: "Tagebucheintrag",
    diaryDate: "Datum",
    diaryContent: "Tagebuchinhalt",
    saveDiary: "Tagebuch speichern",
    diaryRecipients: "Tagebuch-Empfänger",
    selectDiaryRecipients: "3 Personen auswählen",
    diarySubscription: "Tagebuch-Abonnement (+5$/Monat)",

    // New Subscription Plans
    silverPlan: "Silber-Plan",
    platinumPlan: "Platin-Plan",
    goldPlan: "Gold-Plan",
    silverFeatures: "3 Personen, nur Briefe",
    platinumFeatures: "3 Briefe + 2 Videos",
    goldFeatures: "10 Briefe + 10 Videos",

    // Message Cover
    messageCover: "Nachrichten-Cover",
    coverTemplate: "Cover-Vorlage",
    editCover: "Cover bearbeiten",
    coverPreview: "Cover-Vorschau",

    // Common
    yes: "Ja",
    no: "Nein",
    close: "Schließen",
    confirm: "Bestätigen",
    warning: "Warnung",
    error: "Fehler",
    success: "Erfolg",
    loading: "Laden",
    pleaseWait: "Bitte warten",
    areYouSure: "Sind Sie sicher?",
    deleteConfirmation: "Sind Sie sicher, dass Sie dies löschen möchten?",
    language: "Sprache",
  },

  ru: {
    // Header
    appName: "WillToYou",
    appDescription: "Платформа цифрового наследия",
    premium: "Премиум",
    trial: "Пробная версия",
    expired: "Истёк",

    // Navigation
    dashboard: "Панель управления",
    family: "Семья",
    friends: "Друзья",
    messages: "Сообщения",
    videos: "Видео",
    profile: "Профиль",
    opportunities: "Возможности",
    subscription: "Подписка",
    security: "Безопасность",
    settings: "Настройки",

    // Dashboard
    welcomeBack: "Добро пожаловать",
    manageDigitalLegacy: "Управляйте своим цифровым наследием и оставляйте сообщения для близких",
    subscriptionAlert: "Уведомление о подписке",
    subscriptionExpires: "Ваша премиум подписка истекает через",
    familyMembers: "Члены семьи",
    addFamilyMember: "Добавить члена семьи",
    recordVideo: "Записать видео",
    writeMessage: "Написать письмо",
    recentActivity: "Последняя активность",
    lastLogin: "Последний вход",
    premiumMembership: "Премиум членство",
    daysRemaining: "дней осталось",
    securityStatus: "Статус безопасности",
    activeAndSecure: "Активно и безопасно",

    // Family Panel
    familyMembersTitle: "Члены семьи",
    familyMembersRegistered: "членов семьи зарегистрировано",
    newFamilyMember: "Новый член семьи",
    fullName: "Полное имя",
    email: "Электронная почта",
    phone: "Телефон",
    relationship: "Отношение",
    selectRelationship: "Выберите отношение",
    spouse: "Супруг(а)",
    mother: "Мать",
    father: "Отец",
    son: "Сын",
    daughter: "Дочь",
    sibling: "Брат/Сестра",
    other: "Другое",
    cancel: "Отмена",
    add: "Добавить",
    edit: "Редактировать",
    delete: "Удалить",
    recordVideoFor: "Записать видео",
    writeLetterFor: "Написать письмо",
    canAddMore: "Вы можете добавить",

    // Friends Panel
    myFriends: "Мои друзья",
    friendsRegistered: "друзей зарегистрировано",
    newFriend: "Новый друг",
    friend: "Друг",
    addNewFriend: "Добавить нового друга",

    // Messages Panel
    myLetters: "Мои письма",
    lettersWritten: "писем написано",
    newLetter: "Новое письмо",
    editLetter: "Редактировать письмо",
    writeNewLetter: "Написать новое письмо",
    recipient: "Получатель",
    familyMember: "Член семьи",
    letterTitle: "Заголовок письма",
    letterContent: "Содержание письма",
    dear: "Дорогой(ая)...",
    save: "Сохранить",
    update: "Обновить",
    preview: "Предпросмотр",
    created: "Создано",
    updated: "Обновлено",
    leaveSpecialMessages: "Оставьте особые сообщения для ваших близких",

    // Videos Panel
    myVideoMessages: "Мои видео сообщения",
    videosRecorded: "видео записано",
    newVideo: "Новое видео",
    editVideo: "Редактировать видео",
    recordNewVideo: "Записать новое видео",
    videoTitle: "Название видео",
    description: "Описание",
    videoFile: "Видео файл",
    dragDropVideo: "Перетащите ваш видео файл сюда или выберите",
    maxSize: "MP4, MOV, AVI (Макс: 100МБ)",
    selectFile: "Выбрать файл",
    watch: "Смотреть",
    leaveVideoMessages: "Оставьте особые видео сообщения для ваших близких",

    // Profile Panel
    referFriends: "Пригласить друзей",
    earnFreeMonths: "и заработать бесплатные месяцы",
    referralsCount: "Количество рефералов",
    freeMonthsEarned: "Заработанные бесплатные месяцы",
    referralCode: "Ваш реферальный код",
    copyLink: "Копировать ссылку",
    shareReferralCode: "Поделиться реферальным кодом",
    shareVia: "Поделиться через",

    // Delivery Options
    deliveryOptions: "Варианты доставки",
    selectDeliveryMethods: "Выберите способы доставки",

    // Subscription Panel
    subscriptionStatus: "Статус подписки",
    managePremiumMembership: "Управляйте вашим премиум членством и обновляйте ваш план",
    membership: "Членство",
    renewMembership: "Продлить членство",
    viewInvoice: "Посмотреть счёт",
    membershipPlans: "Планы членства",
    mostPopular: "Самый популярный",
    monthsFree: "месяцев бесплатно",
    getStarted: "Начать",
    choosePlan: "Выбрать план",
    paymentHistory: "История платежей",
    successful: "Успешно",
    creditCard: "Кредитная карта",

    // Admin Panel
    adminPanel: "Панель администратора",
    administrator: "Администратор",
    manageUsers: "Управление пользователями, контентом, уведомлениями и системными настройками",
    userManagement: "Управление пользователями",
    searchUsers: "Поиск пользователей...",
    allStatus: "Все статусы",
    active: "Активный",
    user: "Пользователь",
    status: "Статус",
    warnings: "Предупреждения",
    content: "Контент",
    actions: "Действия",
    userContentManagement: "Управление пользовательским контентом",
    searchContent: "Поиск контента...",
    allContent: "Весь контент",
    view: "Просмотр",
    details: "Детали",
    creator: "Создатель",
    type: "Тип",
    deleteContent: "Удалить контент",
    notificationTemplates: "Шаблоны уведомлений",
    triggeredAfter: "Срабатывает через",
    emailSubject: "Тема письма",
    emailContent: "Содержание письма",
    smsContent: "Содержание SMS",
    editTemplate: "Редактировать шаблон",
    daysAfterLastLogin: "Дней после последнего входа",
    saveChanges: "Сохранить изменения",
    systemStatistics: "Системная статистика",
    totalUsers: "Всего пользователей",
    activeSubscriptions: "Активные подписки",
    usersAtRisk: "Пользователи в зоне риска",
    totalContent: "Всего контента",

    // Admin Login
    adminPanelTitle: "Панель администратора",
    administration: "Администрирование WillToYou",
    username: "Имя пользователя",
    password: "Пароль",
    enterUsername: "Введите имя пользователя",
    enterPassword: "Введите пароль",
    invalidCredentials: "Неверное имя пользователя или пароль",
    signIn: "Войти",
    authorizedPersonnel: "Только для авторизованного персонала. Все доступы регистрируются и отслеживаются.",

    // Promo Video
    welcomeVideo: "Приветственное видео",
    dontShowAgain: "Больше не показывать",

    // Contact & Legal
    contactForm: "Контактная форма",
    contactEmail: "Контактный email",
    contactMessage: "Ваше сообщение",
    sendMessage: "Отправить сообщение",
    userAgreement: "Пользовательское соглашение",
    privacyPolicy: "Политика конфиденциальности",
    termsOfService: "Условия обслуживания",
    agreeToTerms: "Я согласен с условиями",

    // Diary Feature
    diary: "Дневник",
    dailyDiary: "Ежедневный дневник",
    writeDiary: "Написать дневник",
    diaryEntry: "Запись в дневнике",
    diaryDate: "Дата",
    diaryContent: "Содержание дневника",
    saveDiary: "Сохранить дневник",
    diaryRecipients: "Получатели дневника",
    selectDiaryRecipients: "Выберите 3 человек",
    diarySubscription: "Подписка на дневник (+5$/месяц)",

    // New Subscription Plans
    silverPlan: "Серебряный план",
    platinumPlan: "Платиновый план",
    goldPlan: "Золотой план",
    silverFeatures: "3 человека, только письма",
    platinumFeatures: "3 письма + 2 видео",
    goldFeatures: "10 писем + 10 видео",

    // Message Cover
    messageCover: "Обложка сообщения",
    coverTemplate: "Шаблон обложки",
    editCover: "Редактировать обложку",
    coverPreview: "Предпросмотр обложки",

    // Common
    yes: "Да",
    no: "Нет",
    close: "Закрыть",
    confirm: "Подтвердить",
    warning: "Предупреждение",
    error: "Ошибка",
    success: "Успех",
    loading: "Загрузка",
    pleaseWait: "Пожалуйста, подождите",
    areYouSure: "Вы уверены?",
    deleteConfirmation: "Вы уверены, что хотите это удалить?",
    language: "Язык",
  },

  zh: {
    // Header
    appName: "WillToYou",
    appDescription: "数字遗产平台",
    premium: "高级版",
    trial: "试用版",
    expired: "已过期",

    // Navigation
    dashboard: "仪表板",
    family: "家庭",
    friends: "朋友",
    messages: "消息",
    videos: "视频",
    profile: "个人资料",
    opportunities: "机会",
    subscription: "订阅",
    security: "安全",
    settings: "设置",

    // Dashboard
    welcomeBack: "欢迎回来",
    manageDigitalLegacy: "管理您的数字遗产并为您的亲人留下消息",
    subscriptionAlert: "订阅提醒",
    subscriptionExpires: "您的高级订阅将在",
    familyMembers: "家庭成员",
    addFamilyMember: "添加家庭成员",
    recordVideo: "录制视频",
    writeMessage: "写信",
    recentActivity: "最近活动",
    lastLogin: "最后登录",
    premiumMembership: "高级会员",
    daysRemaining: "天后到期",
    securityStatus: "安全状态",
    activeAndSecure: "活跃且安全",

    // Family Panel
    familyMembersTitle: "家庭成员",
    familyMembersRegistered: "位家庭成员已注册",
    newFamilyMember: "新家庭成员",
    fullName: "全名",
    email: "电子邮件",
    phone: "电话",
    relationship: "关系",
    selectRelationship: "选择关系",
    spouse: "配偶",
    mother: "母亲",
    father: "父亲",
    son: "儿子",
    daughter: "女儿",
    sibling: "兄弟姐妹",
    other: "其他",
    cancel: "取消",
    add: "添加",
    edit: "编辑",
    delete: "删除",
    recordVideoFor: "录制视频",
    writeLetterFor: "写信",
    canAddMore: "您可以添加",

    // Friends Panel
    myFriends: "我的朋友",
    friendsRegistered: "位朋友已注册",
    newFriend: "新朋友",
    friend: "朋友",
    addNewFriend: "添加新朋友",

    // Messages Panel
    myLetters: "我的信件",
    lettersWritten: "封信已写",
    newLetter: "新信件",
    editLetter: "编辑信件",
    writeNewLetter: "写新信件",
    recipient: "收件人",
    familyMember: "家庭成员",
    letterTitle: "信件标题",
    letterContent: "信件内容",
    dear: "亲爱的...",
    save: "保存",
    update: "更新",
    preview: "预览",
    created: "创建时间",
    updated: "更新时间",
    leaveSpecialMessages: "为您的亲人留下特别的消息",

    // Videos Panel
    myVideoMessages: "我的视频消息",
    videosRecorded: "个视频已录制",
    newVideo: "新视频",
    editVideo: "编辑视频",
    recordNewVideo: "录制新视频",
    videoTitle: "视频标题",
    description: "描述",
    videoFile: "视频文件",
    dragDropVideo: "将您的视频文件拖放到此处或选择",
    maxSize: "MP4, MOV, AVI (最大: 100MB)",
    selectFile: "选择文件",
    watch: "观看",
    leaveVideoMessages: "为您的亲人留下特别的视频消息",

    // Profile Panel
    referFriends: "推荐朋友",
    earnFreeMonths: "并赚取免费月份",
    referralsCount: "推荐数量",
    freeMonthsEarned: "获得的免费月份",
    referralCode: "您的推荐码",
    copyLink: "复制链接",
    shareReferralCode: "分享推荐码",
    shareVia: "通过分享",

    // Delivery Options
    deliveryOptions: "投递选项",
    selectDeliveryMethods: "选择投递方式",

    // Subscription Panel
    subscriptionStatus: "订阅状态",
    managePremiumMembership: "管理您的高级会员并更新您的计划",
    membership: "会员",
    renewMembership: "续费会员",
    viewInvoice: "查看发票",
    membershipPlans: "会员计划",
    mostPopular: "最受欢迎",
    monthsFree: "个月免费",
    getStarted: "开始使用",
    choosePlan: "选择计划",
    paymentHistory: "付款历史",
    successful: "成功",
    creditCard: "信用卡",

    // Admin Panel
    adminPanel: "管理面板",
    administrator: "管理员",
    manageUsers: "管理用户、内容、通知和系统设置",
    userManagement: "用户管理",
    searchUsers: "搜索用户...",
    allStatus: "所有状态",
    active: "活跃",
    user: "用户",
    status: "状态",
    warnings: "警告",
    content: "内容",
    actions: "操作",
    userContentManagement: "用户内容管理",
    searchContent: "搜索内容...",
    allContent: "所有内容",
    view: "查看",
    details: "详情",
    creator: "创建者",
    type: "类型",
    deleteContent: "删除内容",
    notificationTemplates: "通知模板",
    triggeredAfter: "触发时间",
    emailSubject: "邮件主题",
    emailContent: "邮件内容",
    smsContent: "短信内容",
    editTemplate: "编辑模板",
    daysAfterLastLogin: "最后登录后天数",
    saveChanges: "保存更改",
    systemStatistics: "系统统计",
    totalUsers: "总用户数",
    activeSubscriptions: "活跃订阅",
    usersAtRisk: "风险用户",
    totalContent: "总内容数",

    // Admin Login
    adminPanelTitle: "管理面板",
    administration: "WillToYou 管理",
    username: "用户名",
    password: "密码",
    enterUsername: "输入用户名",
    enterPassword: "输入密码",
    invalidCredentials: "用户名或密码无效",
    signIn: "登录",
    authorizedPersonnel: "仅限授权人员。所有访问都会被记录和监控。",

    // Promo Video
    welcomeVideo: "欢迎视频",
    dontShowAgain: "不再显示",

    // Contact & Legal
    contactForm: "联系表单",
    contactEmail: "联系邮箱",
    contactMessage: "您的消息",
    sendMessage: "发送消息",
    userAgreement: "用户协议",
    privacyPolicy: "隐私政策",
    termsOfService: "服务条款",
    agreeToTerms: "我同意条款",

    // Diary Feature
    diary: "日记",
    dailyDiary: "每日日记",
    writeDiary: "写日记",
    diaryEntry: "日记条目",
    diaryDate: "日期",
    diaryContent: "日记内容",
    saveDiary: "保存日记",
    diaryRecipients: "日记接收者",
    selectDiaryRecipients: "选择3个人",
    diarySubscription: "日记订阅 (+$5/月)",

    // New Subscription Plans
    silverPlan: "银牌计划",
    platinumPlan: "白金计划",
    goldPlan: "金牌计划",
    silverFeatures: "3人，仅信件",
    platinumFeatures: "3封信 + 2个视频",
    goldFeatures: "10封信 + 10个视频",

    // Message Cover
    messageCover: "消息封面",
    coverTemplate: "封面模板",
    editCover: "编辑封面",
    coverPreview: "封面预览",

    // Common
    yes: "是",
    no: "否",
    close: "关闭",
    confirm: "确认",
    warning: "警告",
    error: "错误",
    success: "成功",
    loading: "加载中",
    pleaseWait: "请稍候",
    areYouSure: "您确定吗？",
    deleteConfirmation: "您确定要删除这个吗？",
    language: "语言",
  },

  ar: {
    // Header
    appName: "WillToYou",
    appDescription: "منصة الإرث الرقمي",
    premium: "مميز",
    trial: "تجريبي",
    expired: "منتهي الصلاحية",

    // Navigation
    dashboard: "لوحة التحكم",
    family: "العائلة",
    friends: "الأصدقاء",
    messages: "الرسائل",
    videos: "الفيديوهات",
    profile: "الملف الشخصي",
    opportunities: "الفرص",
    subscription: "الاشتراك",
    security: "الأمان",
    settings: "الإعدادات",

    // Dashboard
    welcomeBack: "مرحباً بعودتك",
    manageDigitalLegacy: "إدارة إرثك الرقمي وترك رسائل لأحبائك",
    subscriptionAlert: "تنبيه الاشتراك",
    subscriptionExpires: "اشتراكك المميز ينتهي خلال",
    familyMembers: "أفراد العائلة",
    addFamilyMember: "إضافة فرد من العائلة",
    recordVideo: "تسجيل فيديو",
    writeMessage: "كتابة رسالة",
    recentActivity: "النشاط الأخير",
    lastLogin: "آخر تسجيل دخول",
    premiumMembership: "العضوية المميزة",
    daysRemaining: "يوم متبقي",
    securityStatus: "حالة الأمان",
    activeAndSecure: "نشط وآمن",

    // Family Panel
    familyMembersTitle: "أفراد العائلة",
    familyMembersRegistered: "فرد من العائلة مسجل",
    newFamilyMember: "فرد جديد من العائلة",
    fullName: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    relationship: "العلاقة",
    selectRelationship: "اختر العلاقة",
    spouse: "الزوج/الزوجة",
    mother: "الأم",
    father: "الأب",
    son: "الابن",
    daughter: "الابنة",
    sibling: "الأخ/الأخت",
    other: "أخرى",
    cancel: "إلغاء",
    add: "إضافة",
    edit: "تعديل",
    delete: "حذف",
    recordVideoFor: "تسجيل فيديو",
    writeLetterFor: "كتابة رسالة",
    canAddMore: "يمكنك إضافة",

    // Friends Panel
    myFriends: "أصدقائي",
    friendsRegistered: "صديق مسجل",
    newFriend: "صديق جديد",
    friend: "صديق",
    addNewFriend: "إضافة صديق جديد",

    // Messages Panel
    myLetters: "رسائلي",
    lettersWritten: "رسالة مكتوبة",
    newLetter: "رسالة جديدة",
    editLetter: "تعديل الرسالة",
    writeNewLetter: "كتابة رسالة جديدة",
    recipient: "المستقبل",
    familyMember: "فرد من العائلة",
    letterTitle: "عنوان الرسالة",
    letterContent: "محتوى الرسالة",
    dear: "عزيزي/عزيزتي...",
    save: "حفظ",
    update: "تحديث",
    preview: "معاينة",
    created: "تم الإنشاء",
    updated: "تم التحديث",
    leaveSpecialMessages: "اترك رسائل خاصة لأحبائك",

    // Videos Panel
    myVideoMessages: "رسائل الفيديو الخاصة بي",
    videosRecorded: "فيديو مسجل",
    newVideo: "فيديو جديد",
    editVideo: "تعديل الفيديو",
    recordNewVideo: "تسجيل فيديو جديد",
    videoTitle: "عنوان الفيديو",
    description: "الوصف",
    videoFile: "ملف الفيديو",
    dragDropVideo: "اسحب وأفلت ملف الفيديو هنا أو اختر",
    maxSize: "MP4, MOV, AVI (الحد الأقصى: 100 ميجابايت)",
    selectFile: "اختر ملف",
    watch: "مشاهدة",
    leaveVideoMessages: "اترك رسائل فيديو خاصة لأحبائك",

    // Profile Panel
    referFriends: "ادع الأصدقاء",
    earnFreeMonths: "واكسب شهور مجانية",
    referralsCount: "عدد الإحالات",
    freeMonthsEarned: "الشهور المجانية المكتسبة",
    referralCode: "رمز الإحالة الخاص بك",
    copyLink: "نسخ الرابط",
    shareReferralCode: "مشاركة رمز الإحالة",
    shareVia: "مشاركة عبر",

    // Delivery Options
    deliveryOptions: "خيارات التسليم",
    selectDeliveryMethods: "اختر طرق التسليم",

    // Subscription Panel
    subscriptionStatus: "حالة الاشتراك",
    managePremiumMembership: "إدارة عضويتك المميزة وتحديث خطتك",
    membership: "العضوية",
    renewMembership: "تجديد العضوية",
    viewInvoice: "عرض الفاتورة",
    membershipPlans: "خطط العضوية",
    mostPopular: "الأكثر شعبية",
    monthsFree: "شهر مجاني",
    getStarted: "ابدأ",
    choosePlan: "اختر الخطة",
    paymentHistory: "تاريخ الدفع",
    successful: "ناجح",
    creditCard: "بطاقة ائتمان",

    // Admin Panel
    adminPanel: "لوحة الإدارة",
    administrator: "المدير",
    manageUsers: "إدارة المستخدمين والمحتوى والإشعارات وإعدادات النظام",
    userManagement: "إدارة المستخدمين",
    searchUsers: "البحث عن المستخدمين...",
    allStatus: "جميع الحالات",
    active: "نشط",
    user: "المستخدم",
    status: "الحالة",
    warnings: "التحذيرات",
    content: "المحتوى",
    actions: "الإجراءات",
    userContentManagement: "إدارة محتوى المستخدم",
    searchContent: "البحث في المحتوى...",
    allContent: "جميع المحتويات",
    view: "عرض",
    details: "التفاصيل",
    creator: "المنشئ",
    type: "النوع",
    deleteContent: "حذف المحتوى",
    notificationTemplates: "قوالب الإشعارات",
    triggeredAfter: "يتم تشغيله بعد",
    emailSubject: "موضوع البريد الإلكتروني",
    emailContent: "محتوى البريد الإلكتروني",
    smsContent: "محتوى الرسالة النصية",
    editTemplate: "تعديل القالب",
    daysAfterLastLogin: "أيام بعد آخر تسجيل دخول",
    saveChanges: "حفظ التغييرات",
    systemStatistics: "إحصائيات النظام",
    totalUsers: "إجمالي المستخدمين",
    activeSubscriptions: "الاشتراكات النشطة",
    usersAtRisk: "المستخدمون المعرضون للخطر",
    totalContent: "إجمالي المحتوى",

    // Admin Login
    adminPanelTitle: "لوحة الإدارة",
    administration: "إدارة WillToYou",
    username: "اسم المستخدم",
    password: "كلمة المرور",
    enterUsername: "أدخل اسم المستخدم",
    enterPassword: "أدخل كلمة المرور",
    invalidCredentials: "اسم المستخدم أو كلمة المرور غير صحيحة",
    signIn: "تسجيل الدخول",
    authorizedPersonnel: "للموظفين المخولين فقط. جميع الوصولات مسجلة ومراقبة.",

    // Promo Video
    welcomeVideo: "فيديو الترحيب",
    dontShowAgain: "لا تظهر مرة أخرى",

    // Contact & Legal
    contactForm: "نموذج الاتصال",
    contactEmail: "بريد الاتصال",
    contactMessage: "رسالتك",
    sendMessage: "إرسال الرسالة",
    userAgreement: "اتفاقية المستخدم",
    privacyPolicy: "سياسة الخصوصية",
    termsOfService: "شروط الخدمة",
    agreeToTerms: "أوافق على الشروط",

    // Diary Feature
    diary: "المذكرات",
    dailyDiary: "المذكرات اليومية",
    writeDiary: "كتابة مذكرة",
    diaryEntry: "إدخال مذكرة",
    diaryDate: "التاريخ",
    diaryContent: "محتوى المذكرة",
    saveDiary: "حفظ المذكرة",
    diaryRecipients: "مستقبلو المذكرات",
    selectDiaryRecipients: "اختر 3 أشخاص",
    diarySubscription: "اشتراك المذكرات (+5$/شهر)",

    // New Subscription Plans
    silverPlan: "الخطة الفضية",
    platinumPlan: "الخطة البلاتينية",
    goldPlan: "الخطة الذهبية",
    silverFeatures: "3 أشخاص، رسائل فقط",
    platinumFeatures: "3 رسائل + 2 فيديو",
    goldFeatures: "10 رسائل + 10 فيديو",

    // Message Cover
    messageCover: "غلاف الرسالة",
    coverTemplate: "قالب الغلاف",
    editCover: "تعديل الغلاف",
    coverPreview: "معاينة الغلاف",

    // Common
    yes: "نعم",
    no: "لا",
    close: "إغلاق",
    confirm: "تأكيد",
    warning: "تحذير",
    error: "خطأ",
    success: "نجح",
    loading: "جاري التحميل",
    pleaseWait: "يرجى الانتظار",
    areYouSure: "هل أنت متأكد؟",
    deleteConfirmation: "هل أنت متأكد من أنك تريد حذف هذا؟",
    language: "اللغة",
  },

  fr: {
    // Header
    appName: "WillToYou",
    appDescription: "Plateforme d'héritage numérique",
    premium: "Premium",
    trial: "Essai",
    expired: "Expiré",

    // Navigation
    dashboard: "Tableau de bord",
    family: "Famille",
    friends: "Amis",
    messages: "Messages",
    videos: "Vidéos",
    profile: "Profil",
    opportunities: "Opportunités",
    subscription: "Abonnement",
    security: "Sécurité",
    settings: "Paramètres",

    // Dashboard
    welcomeBack: "Bon retour",
    manageDigitalLegacy: "Gérez votre héritage numérique et laissez des messages à vos proches",
    subscriptionAlert: "Alerte d'abonnement",
    subscriptionExpires: "Votre abonnement premium expire dans",
    familyMembers: "Membres de la famille",
    addFamilyMember: "Ajouter un membre de la famille",
    recordVideo: "Enregistrer une vidéo",
    writeMessage: "Écrire une lettre",
    recentActivity: "Activité récente",
    lastLogin: "Dernière connexion",
    premiumMembership: "Adhésion premium",
    daysRemaining: "jours restants",
    securityStatus: "Statut de sécurité",
    activeAndSecure: "Actif et sécurisé",

    // Family Panel
    familyMembersTitle: "Membres de la famille",
    familyMembersRegistered: "membres de la famille enregistrés",
    newFamilyMember: "Nouveau membre de la famille",
    fullName: "Nom complet",
    email: "E-mail",
    phone: "Téléphone",
    relationship: "Relation",
    selectRelationship: "Sélectionner la relation",
    spouse: "Conjoint(e)",
    mother: "Mère",
    father: "Père",
    son: "Fils",
    daughter: "Fille",
    sibling: "Frère/Sœur",
    other: "Autre",
    cancel: "Annuler",
    add: "Ajouter",
    edit: "Modifier",
    delete: "Supprimer",
    recordVideoFor: "Enregistrer une vidéo",
    writeLetterFor: "Écrire une lettre",
    canAddMore: "Vous pouvez ajouter",

    // Friends Panel
    myFriends: "Mes amis",
    friendsRegistered: "amis enregistrés",
    newFriend: "Nouvel ami",
    friend: "Ami",
    addNewFriend: "Ajouter un nouvel ami",

    // Messages Panel
    myLetters: "Mes lettres",
    lettersWritten: "lettres écrites",
    newLetter: "Nouvelle lettre",
    editLetter: "Modifier la lettre",
    writeNewLetter: "Écrire une nouvelle lettre",
    recipient: "Destinataire",
    familyMember: "Membre de la famille",
    letterTitle: "Titre de la lettre",
    letterContent: "Contenu de la lettre",
    dear: "Cher/Chère...",
    save: "Enregistrer",
    update: "Mettre à jour",
    preview: "Aperçu",
    created: "Créé",
    updated: "Mis à jour",
    leaveSpecialMessages: "Laissez des messages spéciaux à vos proches",

    // Videos Panel
    myVideoMessages: "Mes messages vidéo",
    videosRecorded: "vidéos enregistrées",
    newVideo: "Nouvelle vidéo",
    editVideo: "Modifier la vidéo",
    recordNewVideo: "Enregistrer une nouvelle vidéo",
    videoTitle: "Titre de la vidéo",
    description: "Description",
    videoFile: "Fichier vidéo",
    dragDropVideo: "Glissez et déposez votre fichier vidéo ici ou sélectionnez",
    maxSize: "MP4, MOV, AVI (Max: 100MB)",
    selectFile: "Sélectionner un fichier",
    watch: "Regarder",
    leaveVideoMessages: "Laissez des messages vidéo spéciaux à vos proches",

    // Profile Panel
    referFriends: "Parrainer des amis",
    earnFreeMonths: "et gagner des mois gratuits",
    referralsCount: "Nombre de parrainages",
    freeMonthsEarned: "Mois gratuits gagnés",
    referralCode: "Votre code de parrainage",
    copyLink: "Copier le lien",
    shareReferralCode: "Partager le code de parrainage",
    shareVia: "Partager via",

    // Delivery Options
    deliveryOptions: "Options de livraison",
    selectDeliveryMethods: "Sélectionner les méthodes de livraison",

    // Subscription Panel
    subscriptionStatus: "Statut de l'abonnement",
    managePremiumMembership: "Gérez votre adhésion premium et mettez à jour votre plan",
    membership: "Adhésion",
    renewMembership: "Renouveler l'adhésion",
    viewInvoice: "Voir la facture",
    membershipPlans: "Plans d'adhésion",
    mostPopular: "Le plus populaire",
    monthsFree: "mois gratuits",
    getStarted: "Commencer",
    choosePlan: "Choisir un plan",
    paymentHistory: "Historique des paiements",
    successful: "Réussi",
    creditCard: "Carte de crédit",

    // Admin Panel
    adminPanel: "Panneau d'administration",
    administrator: "Administrateur",
    manageUsers: "Gérer les utilisateurs, le contenu, les notifications et les paramètres système",
    userManagement: "Gestion des utilisateurs",
    searchUsers: "Rechercher des utilisateurs...",
    allStatus: "Tous les statuts",
    active: "Actif",
    user: "Utilisateur",
    status: "Statut",
    warnings: "Avertissements",
    content: "Contenu",
    actions: "Actions",
    userContentManagement: "Gestion du contenu utilisateur",
    searchContent: "Rechercher du contenu...",
    allContent: "Tout le contenu",
    view: "Voir",
    details: "Détails",
    creator: "Créateur",
    type: "Type",
    deleteContent: "Supprimer le contenu",
    notificationTemplates: "Modèles de notification",
    triggeredAfter: "Déclenché après",
    emailSubject: "Sujet de l'e-mail",
    emailContent: "Contenu de l'e-mail",
    smsContent: "Contenu SMS",
    editTemplate: "Modifier le modèle",
    daysAfterLastLogin: "Jours après la dernière connexion",
    saveChanges: "Enregistrer les modifications",
    systemStatistics: "Statistiques du système",
    totalUsers: "Total des utilisateurs",
    activeSubscriptions: "Abonnements actifs",
    usersAtRisk: "Utilisateurs à risque",
    totalContent: "Contenu total",

    // Admin Login
    adminPanelTitle: "Panneau d'administration",
    administration: "Administration WillToYou",
    username: "Nom d'utilisateur",
    password: "Mot de passe",
    enterUsername: "Entrez le nom d'utilisateur",
    enterPassword: "Entrez le mot de passe",
    invalidCredentials: "Nom d'utilisateur ou mot de passe invalide",
    signIn: "Se connecter",
    authorizedPersonnel: "Personnel autorisé uniquement. Tous les accès sont enregistrés et surveillés.",

    // Promo Video
    welcomeVideo: "Vidéo de bienvenue",
    dontShowAgain: "Ne plus afficher",

    // Contact & Legal
    contactForm: "Formulaire de contact",
    contactEmail: "Email de contact",
    contactMessage: "Votre message",
    sendMessage: "Envoyer le message",
    userAgreement: "Accord utilisateur",
    privacyPolicy: "Politique de confidentialité",
    termsOfService: "Conditions de service",
    agreeToTerms: "J'accepte les conditions",

    // Diary Feature
    diary: "Journal",
    dailyDiary: "Journal quotidien",
    writeDiary: "Écrire un journal",
    diaryEntry: "Entrée de journal",
    diaryDate: "Date",
    diaryContent: "Contenu du journal",
    saveDiary: "Sauvegarder le journal",
    diaryRecipients: "Destinataires du journal",
    selectDiaryRecipients: "Sélectionner 3 personnes",
    diarySubscription: "Abonnement journal (+5$/mois)",

    // New Subscription Plans
    silverPlan: "Plan Argent",
    platinumPlan: "Plan Platine",
    goldPlan: "Plan Or",
    silverFeatures: "3 personnes, lettres seulement",
    platinumFeatures: "3 lettres + 2 vidéos",
    goldFeatures: "10 lettres + 10 vidéos",

    // Message Cover
    messageCover: "Couverture de message",
    coverTemplate: "Modèle de couverture",
    editCover: "Modifier la couverture",
    coverPreview: "Aperçu de la couverture",

    // Common
    yes: "Oui",
    no: "Non",
    close: "Fermer",
    confirm: "Confirmer",
    warning: "Avertissement",
    error: "Erreur",
    success: "Succès",
    loading: "Chargement",
    pleaseWait: "Veuillez patienter",
    areYouSure: "Êtes-vous sûr ?",
    deleteConfirmation: "Êtes-vous sûr de vouloir supprimer ceci ?",
    language: "Langue",
  },
};