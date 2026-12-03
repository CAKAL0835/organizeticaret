// Hukuki metinler. DİKKAT: Bunlar TASLAKTIR; yayına almadan önce avukat/KVKK danışmanı onayından geçirin,
// MERSİS numarası öğrenilince CONTACT_TR / CONTACT_EN satırlarına eklenebilir.

export type LegalKind = 'contract' | 'kvkk';
export interface LegalDoc { title: string; sections: { h: string; p: string }[] }

const CONTACT_TR = 'Organize Ticaret A.Ş., İnönü Mah. 6715 Sk. Soyak Toplu Konut No: 159 B1 İç Kapı No: 4, 35000 Karşıyaka/İzmir, e-posta: info@organizeticaret.com';
const CONTACT_EN = 'Organize Ticaret A.Ş., İnönü Mah. 6715 Sk. Soyak Toplu Konut No: 159 B1 Unit: 4, 35000 Karşıyaka/İzmir, Türkiye, e-mail: info@organizeticaret.com';

const TR: Record<LegalKind, LegalDoc> = {
  contract: {
    title: 'Bağımsız Kurye Üyelik Sözleşmesi',
    sections: [
      { h: '1. Taraflar ve Konu', p: `Bu sözleşme, FastBird platformunu işleten ${CONTACT_TR} ("FastBird") ile platforma kurye olarak üye olan kişi ("Kurye") arasındadır. Konusu, Kuryenin aylık abonelik karşılığında platformdaki teslimat çağrılarına erişmesidir.` },
      { h: '2. Hizmetin Niteliği', p: 'FastBird bir aracı teknoloji platformudur; taşıma hizmetini kendisi vermez. Kurye bağımsız çalışır; FastBird ile aralarında işçi–işveren, ortaklık veya temsil ilişkisi yoktur. Kurye çalışma saatlerini, bölgesini ve hangi çağrıyı kabul edeceğini kendisi belirler.' },
      { h: '3. Üyelik ve Ücret', p: 'Üyelik, seçilen araç paketine göre aylık abonelik ücreti karşılığındadır. Ücret, her yenileme gününde tahsil edilir. FastBird, esnaf veya müşteriden komisyon almaz; Kurye de çağrı başına komisyon ödemez. Fiyat değişiklikleri önceden bildirilir ve mevcut dönemi etkilemez.' },
      { h: '4. İptal ve İade', p: 'Kurye aboneliğini dilediği an iptal edebilir; iptal, içinde bulunulan dönemin sonunda geçerli olur ve ücret yenilenmez. Cayma ve iade hakları, Mesafeli Sözleşmeler Mevzuatı ve dijital hizmetlere ilişkin kurallar çerçevesinde uygulanır.' },
      { h: '5. Kuryenin Yükümlülükleri', p: 'Kurye; geçerli kimlik, ehliyet ve (gerekliyse) araç ruhsatı sunmayı, bilgilerini doğru ve güncel tutmayı, trafik ve ilgili mevzuata uymayı, teslimatları özenle yapmayı ve platformu kötüye kullanmamayı kabul eder. Vergi, sigorta ve diğer yasal yükümlülükler Kuryeye aittir.' },
      { h: '6. Konum ve Belgeler', p: 'Çevrimiçi iken yakındaki çağrıları eşleştirmek için konum bilgisi işlenir. Belgeler, doğrulama amacıyla incelenir; ön kontrolde yapay zekâ kullanılması halinde nihai karar yetkili ekip tarafından verilir.' },
      { h: '7. Sorumluluk', p: 'FastBird, taşınan mal, teslimat sırasında oluşabilecek kaza veya zararlardan, kasıt ve ağır kusur dışında sorumlu değildir. Kurye kendi aracı ve faaliyeti için gerekli sigortaları yaptırmaktan sorumludur.' },
      { h: '8. Fesih', p: 'FastBird, sözleşmeye veya mevzuata aykırı kullanım, sahte belge ya da hatalı beyan halinde üyeliği askıya alabilir veya sona erdirebilir.' },
      { h: '9. Uyuşmazlık', p: 'Uyuşmazlıklarda Türkiye Cumhuriyeti hukuku uygulanır; tüketici mevzuatından doğan haklar saklıdır.' },
    ],
  },
  kvkk: {
    title: 'KVKK Aydınlatma Metni',
    sections: [
      { h: 'Veri Sorumlusu', p: `6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca veri sorumlusu: ${CONTACT_TR}.` },
      { h: 'İşlenen Veriler', p: 'Kimlik ve iletişim bilgileri (ad, soyad, e-posta, telefon), hesap bilgileri, konum verisi, kimlik/ehliyet/ruhsat belgeleri ve araç fotoğrafı, ödeme ve abonelik kayıtları, cihaz ve kullanım bilgileri.' },
      { h: 'İşleme Amaçları', p: 'Üyelik ve hesap yönetimi, çağrıların kurye ile eşleştirilmesi, kimlik ve belge doğrulama, ödeme ve abonelik işlemleri, güvenlik ve dolandırıcılığın önlenmesi, müşteri desteği ve yasal yükümlülüklerin yerine getirilmesi.' },
      { h: 'Hukuki Sebepler', p: 'Sözleşmenin kurulması ve ifası, hukuki yükümlülük, meşru menfaat ve gerekli hallerde açık rıza (örneğin belgelerin yapay zekâ ile ön analizi).' },
      { h: 'Aktarım', p: 'Veriler; barındırma, ödeme, e-posta ve yapay zekâ analizi gibi hizmet sağlayıcılarına, yasal zorunluluk halinde yetkili kurumlara ve yurt dışındaki sunucu sağlayıcılarına KVKK madde 8-9 şartlarında aktarılabilir. Çağrı sırasında konumunuz ve iletişim bilginiz, eşleşilen taraf ile paylaşılır.' },
      { h: 'Saklama', p: 'Veriler, işleme amacı ve yasal saklama süreleri boyunca tutulur; süre sonunda silinir, yok edilir veya anonim hale getirilir.' },
      { h: 'Haklarınız (madde 11)', p: `Verinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltme, silme/yok etme, aktarım yapılan kişileri öğrenme, itiraz etme ve zarara uğramanız halinde tazminat talep etme haklarına sahipsiniz. Başvuru: ${CONTACT_TR}.` },
    ],
  },
};

const EN: Record<LegalKind, LegalDoc> = {
  contract: {
    title: 'Independent Courier Membership Agreement',
    sections: [
      { h: '1. Parties and Subject', p: `This agreement is between ${CONTACT_EN} ("FastBird"), operator of the platform, and the person joining as a courier ("Courier"). It covers the Courier's access to delivery requests on the platform in return for a monthly subscription.` },
      { h: '2. Nature of the Service', p: 'FastBird is an intermediary technology platform and does not provide transport itself. The Courier works independently; there is no employment, partnership or agency relationship. The Courier chooses hours, area and which requests to accept.' },
      { h: '3. Membership and Fees', p: 'Membership is a monthly subscription based on the chosen vehicle package, charged on each renewal date. FastBird takes no commission from merchants or customers, and the Courier pays no per-request commission. Price changes are announced in advance and do not affect the current period.' },
      { h: '4. Cancellation and Refunds', p: 'The Courier may cancel at any time; cancellation takes effect at the end of the current period and the fee is not renewed. Withdrawal and refund rights apply under distance-contract and digital-service rules.' },
      { h: '5. Courier Obligations', p: 'The Courier provides a valid ID, driving licence and (where required) vehicle registration, keeps information accurate, follows traffic and applicable laws, delivers with care and does not misuse the platform. Taxes, insurance and other legal duties are the Courier\'s own.' },
      { h: '6. Location and Documents', p: 'While online, location is processed to match nearby requests. Documents are reviewed for verification; where AI is used for pre-checks, the final decision is made by an authorised team.' },
      { h: '7. Liability', p: 'Except for intent or gross negligence, FastBird is not liable for goods carried or accidents or damage during delivery. The Courier is responsible for insuring their own vehicle and activity.' },
      { h: '8. Termination', p: 'FastBird may suspend or end membership for misuse, forged documents or false statements.' },
      { h: '9. Disputes', p: 'Turkish law applies; consumer rights under mandatory law are reserved.' },
    ],
  },
  kvkk: {
    title: 'Privacy Notice (KVKK)',
    sections: [
      { h: 'Data Controller', p: `Under Law No. 6698 on the Protection of Personal Data ("KVKK"), the data controller is: ${CONTACT_EN}.` },
      { h: 'Data Processed', p: 'Identity and contact details (name, e-mail, phone), account data, location, ID/licence/registration documents and vehicle photo, payment and subscription records, device and usage data.' },
      { h: 'Purposes', p: 'Membership and account management, matching requests with couriers, identity and document verification, payments and subscriptions, security and fraud prevention, support and legal obligations.' },
      { h: 'Legal Bases', p: 'Contract, legal obligation, legitimate interest and, where needed, explicit consent (e.g. AI pre-analysis of documents).' },
      { h: 'Transfers', p: 'Data may be shared with service providers (hosting, payment, e-mail, AI analysis), competent authorities when legally required, and overseas server providers under KVKK articles 8-9. During a request, location and contact details are shared with the matched party.' },
      { h: 'Retention', p: 'Data is kept for the processing purpose and legal retention periods, then deleted, destroyed or anonymised.' },
      { h: 'Your Rights (article 11)', p: `You may ask whether your data is processed, request information, correction, deletion, learn the recipients, object, and claim compensation for damage. Apply at: ${CONTACT_EN}.` },
    ],
  },
};

export function getLegal(kind: LegalKind, lang: string): LegalDoc {
  return (lang === 'tr' ? TR : EN)[kind];
}

export const LEGAL_LINKS: Record<string, { contract: string; kvkk: string }> = {
  tr: { contract: 'Üyelik Sözleşmesi\'ni oku', kvkk: 'KVKK Aydınlatma Metni\'ni oku' },
  en: { contract: 'Read the Membership Agreement', kvkk: 'Read the Privacy Notice (KVKK)' },
};
