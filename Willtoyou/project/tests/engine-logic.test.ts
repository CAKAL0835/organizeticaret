import test from 'node:test';
import assert from 'node:assert/strict';
import { decide, nextMilestone, settingsFor, DEFAULT_SETTINGS as S } from '../supabase/functions/_shared/logic.ts';
import type { ProfileState, Checks } from '../supabase/functions/_shared/logic.ts';

const DAY = 86_400_000;
const T0 = new Date('2026-01-01T00:00:00Z');
const at = (days: number) => new Date(T0.getTime() + days * DAY);
const noChecks: Checks = { trustedCount: 0, alive: false, confirmed: false };

const base = (over: Partial<ProfileState> = {}): ProfileState => ({
  engineStatus: 'active',
  warningsSent: 0,
  lastSeenAt: T0,
  lastWarningAt: null,
  pendingSince: null,
  pausedUntil: null,
  ...over
});

test('7 günden önce hiçbir şey olmaz', () => {
  assert.deepEqual(decide(base(), noChecks, S, at(6.9)), { type: 'none' });
});

test('7. günde 1. uyarı gider', () => {
  const a = decide(base(), noChecks, S, at(7));
  assert.equal(a.type, 'warn');
  assert.equal((a as { number: number }).number, 1);
});

test('uyarılar sırayla: 14. günde 2., 28. günde 4.', () => {
  const two = decide(base({ warningsSent: 1, lastWarningAt: at(7) }), noChecks, S, at(14));
  assert.equal((two as { number: number }).number, 2);
  const four = decide(base({ warningsSent: 3, lastWarningAt: at(21) }), noChecks, S, at(28));
  assert.equal((four as { number: number }).number, 4);
});

test('kesinti sonrası uyarılar yığılmaz: 24 saat arayla gider', () => {
  // 40 gün sonra ilk tick: yalnızca 1. uyarı
  const first = decide(base(), noChecks, S, at(40));
  assert.equal(first.type, 'warn');
  // hemen ardından (1 saat sonra) ikinci uyarı gitmez
  const second = decide(base({ warningsSent: 1, lastWarningAt: at(40) }), noChecks, S, new Date(at(40).getTime() + 3_600_000));
  assert.deepEqual(second, { type: 'none' });
  // 25 saat sonra gider
  const third = decide(base({ warningsSent: 1, lastWarningAt: at(40) }), noChecks, S, new Date(at(40).getTime() + 25 * 3_600_000));
  assert.equal(third.type, 'warn');
});

test('4 uyarıdan sonra 30. gün + 48 saat dolmadan karar verilmez', () => {
  const p = base({ warningsSent: 4, lastWarningAt: at(28) });
  assert.deepEqual(decide(p, noChecks, S, at(29.9)), { type: 'none' }); // 48 saat dolmadı
  assert.deepEqual(decide(p, noChecks, S, at(30)).type, 'deceased');
});

test('güvenilir kişi yoksa doğrudan vefat; varsa bekleme durumuna geçer', () => {
  const p = base({ warningsSent: 4, lastWarningAt: at(28) });
  assert.deepEqual(decide(p, noChecks, S, at(31)), { type: 'deceased', reason: 'no_trusted_contacts' });
  assert.deepEqual(decide(p, { ...noChecks, trustedCount: 2 }, S, at(31)), { type: 'enter_pending' });
});

test('bekleme: hayatta denirse sıfırlanır, doğrulanırsa vefat, süre dolarsa vefat', () => {
  const p = base({ engineStatus: 'pending', warningsSent: 4, lastWarningAt: at(28), pendingSince: at(31) });
  assert.deepEqual(decide(p, { trustedCount: 1, alive: true, confirmed: false }, S, at(32)), { type: 'vouched' });
  assert.deepEqual(decide(p, { trustedCount: 1, alive: false, confirmed: true }, S, at(32)), { type: 'deceased', reason: 'trusted_confirmed' });
  assert.deepEqual(decide(p, { trustedCount: 1, alive: false, confirmed: false }, S, at(37.9)), { type: 'none' });
  assert.deepEqual(decide(p, { trustedCount: 1, alive: false, confirmed: false }, S, at(38)), { type: 'deceased', reason: 'wait_elapsed' });
});

test('"hayatta" cevabı "vefat" cevabından önceliklidir (güvenli taraf)', () => {
  const p = base({ engineStatus: 'pending', warningsSent: 4, lastWarningAt: at(28), pendingSince: at(31) });
  assert.deepEqual(decide(p, { trustedCount: 2, alive: true, confirmed: true }, S, at(32)), { type: 'vouched' });
});

test('tatil modunda hiçbir şey olmaz; bitince sayaç tatil bitişinden başlar', () => {
  const p = base({ pausedUntil: at(60) });
  assert.deepEqual(decide(p, noChecks, S, at(50)), { type: 'none' });
  // tatil bitti ama sayaç henüz başlamadı
  assert.deepEqual(decide(p, noChecks, S, at(61)), { type: 'none' });
  // tatilden 7 gün sonra 1. uyarı
  assert.equal(decide(p, noChecks, S, at(67)).type, 'warn');
});

test('vefat etmiş hesap için tekrar karar verilmez', () => {
  assert.deepEqual(decide(base({ engineStatus: 'deceased' }), noChecks, S, at(400)), { type: 'none' });
});

test('nextMilestone: sıradaki uyarıyı ve kararı hesaplar', () => {
  const m1 = nextMilestone(base(), S)!;
  assert.equal(m1.kind, 'warning');
  assert.equal(m1.at.getTime(), at(7).getTime());
  const m2 = nextMilestone(base({ warningsSent: 4, lastWarningAt: at(28) }), S)!;
  assert.equal(m2.kind, 'decision');
  assert.equal(m2.at.getTime(), at(30).getTime());
  assert.equal(nextMilestone(base({ engineStatus: 'pending' }), S), null);
});

test('kullanıcı ayarı: 30 gün / 4 uyarı eski varsayılanla aynıdır', () => {
  const u = settingsFor(S, 30, 4);
  assert.deepEqual(u.warningDays, [7, 14, 21, 28]);
  assert.equal(u.decisionDays, 30);
});

test('kullanıcı ayarı: her seçimde uyarılar artan sırada ve kararın öncesindedir', () => {
  for (const days of [15, 30, 60, 90]) {
    for (const count of [4, 5, 6]) {
      const u = settingsFor(S, days, count);
      assert.equal(u.warningDays.length, count);
      for (let i = 1; i < count; i++) assert.ok(u.warningDays[i] - u.warningDays[i - 1] >= 1, `${days}/${count}`);
      assert.ok(u.warningDays[count - 1] <= days - 2);
      assert.equal(u.decisionDays, days);
    }
  }
});

test('kullanıcı ayarı: geçersiz değerler güvenli sınırlara çekilir', () => {
  assert.equal(settingsFor(S, 7, 99).decisionDays, 30);
  assert.equal(settingsFor(S, 90, 99).warningDays.length, 6);
  assert.equal(settingsFor(S, 90, 1).warningDays.length, 4);
});
