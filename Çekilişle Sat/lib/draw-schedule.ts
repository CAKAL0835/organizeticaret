import { currentLocale } from '@/lib/i18n';
import type { Settings } from '@/lib/settings';

// Otomatik çekiliş zamanlaması: satıcı "biletler tükendikten kaç gün sonra" seçer; çekiliş o gün sabit saatte
// (yönetim panelindeki draw_hour, draw_timezone saatiyle) sistem tarafından yapılır. Hesap sunucuda yapılır (016);
// burada yalnızca gösterim için kullanılır.

type DrawSettings = Pick<Settings, 'draw_days_min' | 'draw_days_max' | 'draw_hour' | 'draw_timezone'>;

export function drawDayRange(s: Pick<Settings, 'draw_days_min' | 'draw_days_max'>): { min: number; max: number } {
  const min = Math.max(0, Math.min(365, parseInt(s.draw_days_min, 10) || 5));
  const max = Math.max(min, Math.min(365, parseInt(s.draw_days_max, 10) || 30));
  return { min, max };
}

const TZ_LABEL: Record<string, string> = { 'Europe/Istanbul': 'TSİ' };

/** Örn. "14:00 (TSİ)" */
export function drawHourLabel(s: Pick<Settings, 'draw_hour' | 'draw_timezone'>): string {
  const h = Math.max(0, Math.min(23, parseInt(s.draw_hour, 10) || 14));
  const tz = s.draw_timezone?.trim() || 'Europe/Istanbul';
  return `${String(h).padStart(2, '0')}:00 (${TZ_LABEL[tz] ?? tz})`;
}

export interface Schedulable {
  status: string;
  draw_at?: string | null;
  draw_delay_days?: number | null;
}

/** Listede/detayda gösterilecek tek satırlık çekiliş zamanı bilgisi. */
export function drawScheduleText(l: Schedulable, s: DrawSettings & { draw_auto?: string }): string {
  if (l.draw_at) {
    const d = new Date(l.draw_at);
    if (!Number.isNaN(d.getTime())) {
      return `${d.toLocaleString(currentLocale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
    }
  }
  if (l.status === 'sold_out') return 'Yakında duyurulacak';
  if (l.draw_delay_days != null && s.draw_auto !== '0') return `Biletler bitince ${l.draw_delay_days}. gün, ${drawHourLabel(s)}`;
  return 'Biletler bitince belirlenir';
}
