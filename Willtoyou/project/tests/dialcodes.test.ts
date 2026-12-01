import test from 'node:test';
import assert from 'node:assert/strict';
import { dialOptions, dialOf, splitPhone, withDial } from '../src/lib/dialCodes.ts';

test('ülke listesi dünyayı kapsar, Türkiye başta, tekrar yok', () => {
  for (const lang of ['tr', 'en', 'de', 'fr', 'ru', 'zh', 'ar']) {
    const o = dialOptions(lang);
    assert.ok(o.length >= 235, `${lang}: ${o.length}`);
    assert.equal(o[0].iso, 'TR');
    assert.equal(new Set(o.map((x) => x.iso)).size, o.length);
    assert.ok(o.every((x) => /^\+\d{1,4}$/.test(x.dial)));
  }
});

test('numaranın başına seçilen ülke kodu eklenir', () => {
  assert.equal(withDial('TR', '501 234 56 78'), '+90 501 234 56 78');
  assert.equal(withDial('DE', '  151 2345 '), '+49 151 2345');
  assert.equal(withDial('TR', '+44 20 7946 0000'), '+44 20 7946 0000');
  assert.equal(withDial('TR', '   '), '');
  assert.equal(dialOf('US'), '+1');
});

test('rehberden gelen numara ülke ve yerel numaraya ayrılır', () => {
  assert.deepEqual(splitPhone('+90 501 605 35 08'), { iso: 'TR', national: '5016053508' });
  assert.deepEqual(splitPhone('0501 605 35 08'), { iso: null, national: '5016053508' });
  assert.equal(splitPhone('+49 151 2345678').iso, 'DE');
  assert.equal(splitPhone('+353 1 234 5678').iso, 'IE');
  assert.equal(splitPhone('+1 415 555 2671').national, '4155552671');
});
