import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveryMail, trustedCheckMail, warningMail, pickLang } from '../supabase/functions/_shared/templates.ts';

test('kullanıcı adındaki HTML kaçırılır (e-posta içine kod enjekte edilemez)', () => {
  const evil = '<script>alert(1)</script>"&';
  const m = deliveryMail('tr', { recipientName: evil, senderName: evil, kind: 'message', title: evil, viewUrl: 'https://x.test/?view=a' });
  assert.ok(!m.html.includes('<script>'));
  assert.match(m.html, /&lt;script&gt;/);
  const w = warningMail('en', { name: evil, number: 1, total: 4, daysInactive: 7, loginUrl: 'https://x.test', remainingDays: 23 });
  assert.ok(!w.html.includes('<script>'));
  const t = trustedCheckMail('tr', { trustedName: evil, userName: evil, aliveUrl: 'https://x.test/a', confirmUrl: 'https://x.test/c', waitDays: 7 });
  assert.ok(!t.html.includes('<script>'));
});

test('bağlantılar e-postada bulunur; dil seçimi tr/en', () => {
  const m = warningMail('tr', { name: 'Ayşe', number: 2, total: 4, daysInactive: 14, loginUrl: 'https://app.test', remainingDays: 16 });
  assert.match(m.subject, /2\/4/);
  assert.ok(m.html.includes('https://app.test'));
  assert.ok(m.text.includes('https://app.test'));
  assert.equal(pickLang('tr'), 'tr');
  assert.equal(pickLang('de'), 'en');
  assert.equal(pickLang(null), 'en');
});

test('teslimat konusu içerik türüne göre değişir', () => {
  assert.match(deliveryMail('tr', { recipientName: 'A', senderName: 'B', kind: 'video', title: '', viewUrl: 'u' }).subject, /video/);
  assert.match(deliveryMail('en', { recipientName: 'A', senderName: 'B', kind: 'diary', title: '', viewUrl: 'u' }).subject, /diary/);
});
