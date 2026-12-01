import test from 'node:test';
import assert from 'node:assert/strict';
import { runTick } from '../supabase/functions/_shared/tick.ts';
import type { Mail } from '../supabase/functions/_shared/templates.ts';
import { FakeDb } from './fakeSupabase.ts';

const DAY = 86_400_000;
const T0 = new Date('2026-03-01T09:00:00Z');
const at = (days: number) => new Date(T0.getTime() + days * DAY);

function setup(opts: { trusted?: boolean; content?: boolean; sendAtDays?: number | null } = {}) {
  const db = new FakeDb();
  const sent: { to: string; mail: Mail }[] = [];
  const state = { fail: false };
  const send = async (to: string, mail: Mail) => {
    if (state.fail) return { ok: false, error: 'boom' };
    sent.push({ to, mail });
    return { ok: true };
  };
  db.tables.profiles.push({
    id: 'u1', email: 'owner@test.com', full_name: 'Ayşe Demir', language: 'tr', role: 'user',
    engine_status: 'active', warnings_sent: 0, last_seen_at: T0.toISOString(), last_warning_at: null,
    pending_since: null, paused_until: null, deceased_at: null
  });
  db.tables.contacts.push({ id: 'c1', user_id: 'u1', kind: 'family', name: 'Mehmet', email: 'mehmet@test.com', is_trusted: !!opts.trusted });
  db.tables.contacts.push({ id: 'c2', user_id: 'u1', kind: 'friend', name: 'Zeynep', email: 'zeynep@test.com', is_trusted: false });
  if (opts.content !== false) {
    db.tables.messages.push({ id: 'm1', user_id: 'u1', contact_id: 'c1', recipient_name: 'Mehmet', title: 'Sana', content: 'Seni seviyorum', delivery_options: [], send_at: null });
    db.tables.messages.push({
      id: 'm2', user_id: 'u1', contact_id: 'c2', recipient_name: 'Zeynep', title: 'Doğum günün', content: '...', delivery_options: ['email', 'sms'],
      send_at: opts.sendAtDays != null ? at(opts.sendAtDays).toISOString() : null
    });
    db.tables.diary_entries.push({ id: 'd1', user_id: 'u1', entry_date: '2026-02-01', content: 'bugün', recipient_ids: ['c2'] });
    db.tables.diary_recipients.push({ user_id: 'u1', contact_id: 'c2' });
  }
  const tick = async (days: number, canEmail = true) => {
    db.now = at(days);
    return runTick({ sb: db, now: at(days), canEmail, send, fallbackAppUrl: 'https://fallback.test' });
  };
  return { db, sent, tick, state };
}

test('hareketsizlik 7 günü geçince 1. uyarı e-postası gider', async () => {
  const { db, sent, tick } = setup();
  const s0 = await tick(6);
  assert.equal(s0.warned, 0);
  const s1 = await tick(7.1);
  assert.equal(s1.warned, 1);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'owner@test.com');
  assert.match(sent[0].mail.subject, /1\/4/);
  assert.equal(db.tables.profiles[0].warnings_sent, 1);
  assert.equal(db.tables.engine_events.at(-1)!.kind, 'warning');
  // aynı turda yeniden çalışırsa ikinci uyarı gitmez
  assert.equal((await tick(7.2)).warned, 0);
});

test('içeriği olmayan hesaba uyarı gönderilmez', async () => {
  const { sent, tick } = setup({ content: false });
  await tick(40);
  assert.equal(sent.length, 0);
});

test('e-posta yapılandırılmamışsa hiçbir şey kaydedilmez (sonra tekrar denenir)', async () => {
  const { db, sent, tick } = setup();
  const s = await tick(8, false);
  assert.equal(s.skipped_no_email, true);
  assert.equal(sent.length, 0);
  assert.equal(db.tables.profiles[0].warnings_sent, 0);
});

test('e-posta gönderimi başarısız olursa uyarı sayılmaz', async () => {
  const { db, tick, state } = setup();
  state.fail = true;
  const s = await tick(8);
  assert.equal(s.warned, 0);
  assert.equal(s.errors.length, 1);
  assert.equal(db.tables.profiles[0].warnings_sent, 0);
  state.fail = false;
  assert.equal((await tick(8.1)).warned, 1);
});

test('güvenilir kişi yok: 4 uyarı → karar → teslimatlar oluşur ve zamanı gelenler gider', async () => {
  const { db, sent, tick } = setup({ sendAtDays: 100 });
  for (const day of [7.1, 14.1, 21.1, 28.1]) await tick(day);
  assert.equal(db.tables.profiles[0].warnings_sent, 4);
  assert.equal(db.tables.profiles[0].engine_status, 'active');

  await tick(29); // 48 saat dolmadı
  assert.equal(db.tables.profiles[0].engine_status, 'active');

  const s = await tick(30.2);
  assert.equal(s.deceased, 1);
  assert.equal(db.tables.profiles[0].engine_status, 'deceased');

  const dl = db.tables.deliveries;
  // m1 → email (Mehmet); m2 → email (Zeynep) + sms (atlanır); günlük → Zeynep
  assert.equal(dl.filter((x) => x.status === 'skipped').length, 1);
  assert.equal(dl.find((x) => x.status === 'skipped')!.channel, 'sms');

  // m1 ve günlük hemen, m2 (100. gün) henüz değil
  const toMehmet = sent.filter((x) => x.to === 'mehmet@test.com');
  assert.equal(toMehmet.length, 1);
  assert.match(toMehmet[0].mail.html, /https:\/\/app\.test\/\?view=[a-f0-9]{48}/);
  assert.match(toMehmet[0].mail.subject, /Ayşe Demir/);
  const zeynepNow = sent.filter((x) => x.to === 'zeynep@test.com');
  assert.equal(zeynepNow.length, 1, 'yalnızca günlük gitmeli');
  assert.equal(dl.find((x) => x.item_id === 'm2' && x.channel === 'email')!.status, 'pending');

  // 100. gün gelince m2 gider
  const s2 = await tick(100.1);
  assert.equal(s2.delivered, 1);
  assert.equal(dl.find((x) => x.item_id === 'm2' && x.channel === 'email')!.status, 'sent');
  assert.equal(sent.filter((x) => x.to === 'zeynep@test.com').length, 2);

  // tekrar çalıştırmak çift gönderim yapmaz
  const before = sent.length;
  await tick(101);
  await tick(102);
  assert.equal(sent.length, before);
});

test('güvenilir kişi var: bekleme → "hayatta" cevabı süreci sıfırlar', async () => {
  const { db, sent, tick } = setup({ trusted: true });
  for (const day of [7.1, 14.1, 21.1, 28.1]) await tick(day);
  const s = await tick(30.2);
  assert.equal(s.pending, 1);
  assert.equal(db.tables.profiles[0].engine_status, 'pending');
  assert.equal(db.tables.death_checks.length, 1);
  const check = sent.find((x) => x.to === 'mehmet@test.com')!;
  assert.match(check.mail.html, /\?check=[a-f0-9]{48}&amp;action=alive|\?check=[a-f0-9]{48}&action=alive/);
  assert.equal(db.tables.deliveries.length, 0, 'bekleme sırasında teslimat oluşmaz');

  // güvenilir kişi "hayatta" der
  db.tables.death_checks[0].status = 'alive';
  const s2 = await tick(31);
  assert.equal(s2.vouched, 1);
  assert.equal(db.tables.profiles[0].engine_status, 'active');
  assert.equal(db.tables.profiles[0].warnings_sent, 0);
  assert.equal(db.tables.deliveries.length, 0);
  assert.equal(db.tables.death_checks.length, 0);
});

test('güvenilir kişi var: doğrulama gelirse vefat kabul edilir; cevap yoksa 7 gün sonra', async () => {
  // doğrulama
  {
    const { db, tick } = setup({ trusted: true });
    for (const day of [7.1, 14.1, 21.1, 28.1, 30.2]) await tick(day);
    db.tables.death_checks[0].status = 'confirmed';
    const s = await tick(31);
    assert.equal(s.deceased, 1);
    assert.ok(db.tables.deliveries.length > 0);
  }
  // cevap yok
  {
    const { db, tick } = setup({ trusted: true });
    for (const day of [7.1, 14.1, 21.1, 28.1, 30.2]) await tick(day);
    assert.equal((await tick(36)).deceased, 0);
    const s = await tick(37.3);
    assert.equal(s.deceased, 1);
    assert.equal(db.tables.profiles[0].engine_status, 'deceased');
  }
});

test('tatil modunda hiçbir şey gönderilmez', async () => {
  const { db, sent, tick } = setup();
  db.tables.profiles[0].paused_until = at(60).toISOString();
  await tick(40);
  await tick(59);
  assert.equal(sent.length, 0);
});

test('e-postası olmayan alıcıya teslimat atlanır (hata değil)', async () => {
  const { db, tick } = setup();
  db.tables.contacts[0].email = '';
  for (const day of [7.1, 14.1, 21.1, 28.1, 30.2]) await tick(day);
  const d1 = db.tables.deliveries.find((x) => x.item_id === 'm1')!;
  assert.equal(d1.status, 'skipped');
});

test('teslimat başarısız olursa 5 denemeden sonra "failed" olur', async () => {
  const { db, tick, state } = setup();
  for (const day of [7.1, 14.1, 21.1, 28.1]) await tick(day);
  state.fail = true;
  await tick(30.2); // karar + ilk deneme
  const d1 = () => db.tables.deliveries.find((x) => x.item_id === 'm1')!;
  assert.equal(d1().status, 'pending');
  for (let i = 0; i < 5; i++) await tick(31 + i);
  assert.equal(d1().status, 'failed');
  assert.equal(d1().attempts, 5);
});
