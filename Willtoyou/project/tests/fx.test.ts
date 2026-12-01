import test from 'node:test';
import assert from 'node:assert/strict';
import { planCharge } from '../supabase/functions/_shared/paytr.ts';
import { usdRates, usdTryRate } from '../supabase/functions/_shared/fx.ts';

// Sunucu fonksiyonları Deno'da çalışır; burada yalnızca ortam okumasını taklit ediyoruz.
const env: Record<string, string> = {};
(globalThis as unknown as { Deno: unknown }).Deno = { env: { get: (k: string) => env[k] } };

/** app_config'i bellekte taklit eden sahte istemci */
function fakeSb(rows: Record<string, unknown>) {
  const upserts: { key: string; value: unknown }[] = [];
  const sb = {
    from: () => ({
      select: () => ({ eq: (_c: string, key: string) => ({ maybeSingle: async () => ({ data: key in rows ? { value: rows[key] } : null }) }) }),
      upsert: async (r: { key: string; value: unknown }) => {
        upserts.push(r);
        rows[r.key] = r.value;
      }
    })
  };
  return { sb: sb as never, upserts };
}

function mockFetch(rate: number | null) {
  let calls = 0;
  globalThis.fetch = (async () => {
    calls++;
    if (rate === null) throw new Error('network');
    return new Response(JSON.stringify({ amount: 1, base: 'USD', date: '2026-11-03', rates: { TRY: rate, EUR: 0.9 } }), { status: 200 });
  }) as typeof fetch;
  return () => calls;
}

const pricing = { silver: { current: 3 }, gold: { current: 10 } };

test('dolar paketi güncel kurla TL kuruşuna çevrilir', async () => {
  mockFetch(50);
  const { sb } = fakeSb({ pricing });
  const c = await planCharge(sb, 'gold');
  assert.deepEqual([c?.currency, c?.amountCents, c?.usdCents, c?.rate], ['TRY', 50000, 1000, 50]);
});

test('kur 6 saatten yeniyse API tekrar sorulmaz', async () => {
  const calls = mockFetch(50);
  const { sb } = fakeSb({ pricing, fx_usd_rates: { rates: { TRY: 48 }, date: '2026-11-03', fetched_at: new Date().toISOString() } });
  const c = await planCharge(sb, 'silver');
  assert.equal(c?.rate, 48);
  assert.equal(c?.amountCents, 14400);
  assert.equal(calls(), 0);
});

test('API yokken 3 günden yeni son kur kullanılır, eskiyse ödeme başlatılmaz', async () => {
  mockFetch(null);
  const old = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
  assert.equal((await usdTryRate(fakeSb({ fx_usd_rates: { rates: { TRY: 48 }, date: 'x', fetched_at: old(1) } }).sb))?.rate, 48);
  assert.equal(await usdTryRate(fakeSb({ fx_usd_rates: { rates: { TRY: 48 }, date: 'x', fetched_at: old(4) } }).sb), null);
  assert.equal(await usdTryRate(fakeSb({}).sb), null);
});

test('önceki kurdan %15’ten fazla sapan yeni kur reddedilir (hatalı veri koruması)', async () => {
  mockFetch(80);
  const { sb, upserts } = fakeSb({ fx_usd_rates: { rates: { TRY: 50 }, date: 'x', fetched_at: new Date(Date.now() - 7 * 3600_000).toISOString() } });
  const r = await usdTryRate(sb);
  assert.equal(r?.rate, 50);
  assert.equal(upserts.length, 0);
});

test('PAYTR_PLAN_CURRENCY=USD iken dolar doğrudan tahsil edilir, kur sorulmaz', async () => {
  const calls = mockFetch(50);
  env.PAYTR_PLAN_CURRENCY = 'USD';
  const c = await planCharge(fakeSb({ pricing }).sb, 'silver');
  delete env.PAYTR_PLAN_CURRENCY;
  assert.deepEqual([c?.currency, c?.amountCents, c?.rate], ['USD', 300, null]);
  assert.equal(calls(), 0);
});

test('kurlar USD bazlı tüm para birimlerini döner (gösterim için)', async () => {
  mockFetch(50);
  const r = await usdRates(fakeSb({}).sb);
  assert.deepEqual([r?.rates.TRY, r?.rates.EUR], [50, 0.9]);
});
