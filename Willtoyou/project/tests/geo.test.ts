import test from 'node:test';
import assert from 'node:assert/strict';
import { geoDefaults } from '../supabase/functions/_shared/geo.ts';

const supported = ['EUR', 'GBP', 'CHF', 'JPY', 'CAD'];

test('Türkiye: Türkçe ve dolar gösterilir', () => {
  assert.deepEqual(geoDefaults('TR', supported), { country: 'TR', language: 'tr', currency: 'USD' });
});

test('diğer ülkelerde yerel para birimi ve dil seçilir', () => {
  assert.deepEqual(geoDefaults('DE', supported), { country: 'DE', language: 'de', currency: 'EUR' });
  assert.deepEqual(geoDefaults('gb', supported), { country: 'GB', language: 'en', currency: 'GBP' });
  assert.deepEqual(geoDefaults('JP', supported), { country: 'JP', language: 'en', currency: 'JPY' });
});

test('kuru olmayan para birimi USD’ye düşer (örn. Suudi Arabistan, Rusya)', () => {
  assert.deepEqual(geoDefaults('SA', supported), { country: 'SA', language: 'ar', currency: 'USD' });
  assert.equal(geoDefaults('JP', []).currency, 'USD');
});

test('bilinmeyen ya da geçersiz ülke: İngilizce ve USD', () => {
  assert.deepEqual(geoDefaults(null, supported), { country: null, language: 'en', currency: 'USD' });
  assert.deepEqual(geoDefaults('ZZ', supported), { country: 'ZZ', language: 'en', currency: 'USD' });
  assert.equal(geoDefaults('<script>', supported).country, null);
});
