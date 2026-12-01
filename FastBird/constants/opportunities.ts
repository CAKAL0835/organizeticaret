/**
 * Fırsatlar & Yatırımlar içeriği.
 *
 * ÖNEMLİ: Değerleme, minimum yatırım, kalan pay oranı ve yatırımcı ayrıcalıkları gibi
 * rakamlar yalnızca resmi/doğrulanmış bilgiler olduğunda doldurulmalıdır.
 * `null` bırakılan alanlar ekranda gösterilmez.
 */

export interface InvestmentRound {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  status: 'open' | 'completed';
  badge?: string;
  imageUrl?: string | null;
  targetValuation?: string | null;   // ör. '₺48.500.000'
  minInvestment?: string | null;     // ör. '₺2.500 / Pay'
  fundedPercent?: number | null;     // 0-100
  closesInDays?: number | null;
  perks?: string[];
  investorCount?: number | null;
  highlight?: string | null;
}

export const ROUNDS: InvestmentRound[] = [
  {
    id: 'to-you',
    title: 'To You',
    subtitle: 'Ekosistem Büyüme Fırsatı',
    description:
      'FastBird ekosisteminin yeni uygulaması To You için hisse satışı fırsatı. FastBird kullanıcılarına ve kuryelerine özel erken yatırım ortaklığı.',
    status: 'open',
    badge: 'Hisse Satışı Aktif',
    imageUrl: null,
    targetValuation: null,
    minInvestment: null,
    fundedPercent: null,
    closesInDays: null,
    perks: [],
  },
  {
    id: 'acil-destek',
    title: 'Acil Destek',
    subtitle: 'Fonlama Tamamlandı',
    description: 'Acil Destek hisse turu başarıyla tamamlandı.',
    status: 'completed',
    investorCount: 204,
    highlight: 'Dünya çapında 204 yatırımcı hisselerini satın aldı!',
  },
];

/** Kurye/kullanıcı avantajları (akaryakıt indirimi vb.). Doğrulanmış anlaşmalar eklendikçe doldurulur. */
export const PERKS: { id: string; badge: string; title: string; text: string }[] = [];
