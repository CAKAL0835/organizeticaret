import test from 'node:test';
import assert from 'node:assert/strict';
import { pickText, formatPrice } from '../src/lib/marketText.ts';
import { marketStrings } from '../src/i18n/market.ts';

test('ürün metni: seçili dil, yoksa İngilizce, yoksa Türkçe, yoksa ilk bulunan', () => {
  assert.equal(pickText({ tr: 'Çiçek', en: 'Flower', de: 'Blume' }, 'de'), 'Blume');
  assert.equal(pickText({ tr: 'Çiçek', en: 'Flower' }, 'fr'), 'Flower');
  assert.equal(pickText({ tr: 'Çiçek' }, 'fr'), 'Çiçek');
  assert.equal(pickText({ ru: 'Цветы' }, 'ar'), 'Цветы');
  assert.equal(pickText({}, 'tr'), '');
});

test('fiyat kuruştan biçimlenir ve geçersiz para birimi çökertmez', () => {
  assert.match(formatPrice(45000, 'TRY', 'tr-TR'), /450,00/);
  assert.match(formatPrice(1999, 'USD', 'en-US'), /19\.99/);
  assert.match(formatPrice(500, 'XX', 'en-US'), /5\.00/);
});

test('market metinleri 7 dilde aynı anahtarlara sahiptir ve boş değildir', () => {
  const keys = Object.keys(marketStrings.tr).sort();
  for (const lang of ['tr', 'en', 'de', 'fr', 'ru', 'zh', 'ar']) {
    const m = marketStrings[lang] as unknown as Record<string, string>;
    assert.deepEqual(Object.keys(m).sort(), keys, lang);
    for (const k of keys) assert.ok(m[k].trim().length > 0, `${lang}.${k} boş`);
  }
  assert.ok(marketStrings.tr.forPerson.includes('{0}'));
  for (const lang of ['tr', 'en', 'de', 'fr', 'ru', 'zh', 'ar']) assert.ok(marketStrings[lang].forPerson.includes('{0}'), lang);
});
