/**
 * Fırsatlar & Yatırımlar — turlar artık Supabase `investment_rounds` tablosundan gelir
 * (admin uygulaması düzenler). Bu dosya yalnızca tip tanımlarını ve avantaj listesini tutar.
 */
export interface InvestmentRound {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  status: 'open' | 'completed';
  badge?: string;
  imageUrl?: string | null;
  targetValuation?: string | null;
  minInvestment?: string | null;
  fundedPercent?: number | null;
  closesInDays?: number | null;
  perks?: string[];
  investorCount?: number | null;
  highlight?: string | null;
}

/** Kurye/kullanıcı avantajları. Doğrulanmış anlaşmalar eklendikçe doldurulur. */
export const PERKS: { id: string; badge: string; title: string; text: string }[] = [];
