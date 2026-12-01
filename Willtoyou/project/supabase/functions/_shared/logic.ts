// Ölüm tespiti kararının saf (yan etkisiz) mantığı.
// Hem Edge Function'lar (Deno) hem arayüz hem de testler (Node) aynı dosyayı kullanır.

export type EngineStatus = 'active' | 'pending' | 'deceased';

export interface EngineSettings {
  /** Son girişten kaç gün sonra kaçıncı uyarının gideceği (uzunluk = uyarı sayısı). */
  warningDays: number[];
  /** Karar için gereken toplam hareketsizlik günü. */
  decisionDays: number;
  /** Son uyarıdan sonra karar vermeden önce beklenecek saat. */
  minHoursAfterLastWarning: number;
  /** Güvenilir kişilerin itiraz edebileceği bekleme süresi (gün). */
  trustedWaitDays: number;
  /** İki uyarı arasındaki en kısa süre (kesinti sonrası uyarı yağmurunu önler). */
  minHoursBetweenWarnings: number;
}

export const DEFAULT_SETTINGS: EngineSettings = {
  warningDays: [7, 14, 21, 28],
  decisionDays: 30,
  minHoursAfterLastWarning: 48,
  trustedWaitDays: 7,
  minHoursBetweenWarnings: 24
};

/** Kullanıcının seçtiği izin değerleri (arayüzde bu seçenekler sunulur). */
export const INACTIVITY_CHOICES = [15, 30, 60, 90] as const;
export const WARNING_COUNT_MIN = 4;
export const WARNING_COUNT_MAX = 6;

/**
 * Kullanıcının seçtiği süre ve uyarı sayısına göre uyarı takvimi.
 * Uyarılar karardan 2 gün öncesine kadar eşit aralıkla dağılır (30 gün / 4 uyarı = 7, 14, 21, 28. günler).
 */
export function settingsFor(base: EngineSettings, inactivityDays: number, warningCount: number): EngineSettings {
  const days = (INACTIVITY_CHOICES as readonly number[]).includes(inactivityDays) ? inactivityDays : base.decisionDays;
  const count = Math.min(WARNING_COUNT_MAX, Math.max(WARNING_COUNT_MIN, Math.round(warningCount) || base.warningDays.length));
  const span = days - 2;
  const warningDays = Array.from({ length: count }, (_, i) => Math.max(1, Math.round((span * (i + 1)) / count)));
  return { ...base, decisionDays: days, warningDays };
}

export interface ProfileState {
  engineStatus: EngineStatus;
  warningsSent: number;
  lastSeenAt: Date;
  lastWarningAt: Date | null;
  pendingSince: Date | null;
  pausedUntil: Date | null;
}

export interface Checks {
  /** E-postası olan güvenilir kişi sayısı. */
  trustedCount: number;
  /** Bir güvenilir kişi "hayatta" dedi. */
  alive: boolean;
  /** Bir güvenilir kişi vefatı doğruladı. */
  confirmed: boolean;
}

export type Action =
  | { type: 'none' }
  | { type: 'warn'; number: number; daysInactive: number }
  | { type: 'enter_pending' }
  | { type: 'deceased'; reason: 'no_trusted_contacts' | 'trusted_confirmed' | 'wait_elapsed' }
  | { type: 'vouched' };

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Sayaç başlangıcı: son giriş ya da (daha geç ise) tatil bitişi. */
export function referenceTime(p: Pick<ProfileState, 'lastSeenAt' | 'pausedUntil'>): Date {
  if (p.pausedUntil && p.pausedUntil.getTime() > p.lastSeenAt.getTime()) return p.pausedUntil;
  return p.lastSeenAt;
}

export function decide(p: ProfileState, checks: Checks, s: EngineSettings, now: Date): Action {
  if (p.engineStatus === 'deceased') return { type: 'none' };
  if (p.pausedUntil && p.pausedUntil.getTime() > now.getTime()) return { type: 'none' };

  if (p.engineStatus === 'pending') {
    if (checks.alive) return { type: 'vouched' };
    if (checks.confirmed) return { type: 'deceased', reason: 'trusted_confirmed' };
    if (p.pendingSince && now.getTime() - p.pendingSince.getTime() >= s.trustedWaitDays * DAY) {
      return { type: 'deceased', reason: 'wait_elapsed' };
    }
    return { type: 'none' };
  }

  const daysInactive = (now.getTime() - referenceTime(p).getTime()) / DAY;

  if (p.warningsSent < s.warningDays.length) {
    const due = daysInactive >= s.warningDays[p.warningsSent];
    const spaced = !p.lastWarningAt || now.getTime() - p.lastWarningAt.getTime() >= s.minHoursBetweenWarnings * HOUR;
    if (due && spaced) return { type: 'warn', number: p.warningsSent + 1, daysInactive: Math.floor(daysInactive) };
    return { type: 'none' };
  }

  const waited = !!p.lastWarningAt && now.getTime() - p.lastWarningAt.getTime() >= s.minHoursAfterLastWarning * HOUR;
  if (daysInactive >= s.decisionDays && waited) {
    return checks.trustedCount > 0 ? { type: 'enter_pending' } : { type: 'deceased', reason: 'no_trusted_contacts' };
  }
  return { type: 'none' };
}

/** Arayüz için: bir sonraki kilometre taşı (uyarı ya da karar) ne zaman? */
export function nextMilestone(
  p: ProfileState,
  s: EngineSettings
): { kind: 'warning' | 'decision'; at: Date; number?: number } | null {
  if (p.engineStatus !== 'active') return null;
  const ref = referenceTime(p).getTime();
  if (p.warningsSent < s.warningDays.length) {
    return { kind: 'warning', at: new Date(ref + s.warningDays[p.warningsSent] * DAY), number: p.warningsSent + 1 };
  }
  const byDays = ref + s.decisionDays * DAY;
  const byWarn = p.lastWarningAt ? p.lastWarningAt.getTime() + s.minHoursAfterLastWarning * HOUR : byDays;
  return { kind: 'decision', at: new Date(Math.max(byDays, byWarn)) };
}
