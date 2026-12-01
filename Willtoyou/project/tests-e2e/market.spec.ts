import { test, expect, Page, Route } from '@playwright/test';

// Hediye marketi: sahte (yerel) bir Supabase ile uçtan uca akış. Gerçek sunucuya hiçbir istek gitmez.
// Oturum yerel depolamaya yazılır; veri istekleri sayfa içinde yanıtlanır.

const REF = 'wjoymbjnixcqtweipnxc';
const USER = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'test@example.com', app_metadata: {}, user_metadata: {}, created_at: '2024-01-01T00:00:00Z' };

const profile = {
  id: USER.id, email: USER.email, full_name: 'Test Kullanıcı', phone: '', role: 'user', plan: 'free', subscription_end: null,
  last_seen_at: new Date().toISOString(), created_at: '2024-01-01T00:00:00Z', language: 'tr', engine_status: 'active',
  warnings_sent: 0, paused_until: null, inactivity_days: 60, warning_count: 5, consent_at: '2024-01-01T00:00:00Z', setup_done: true
};
const contact = {
  id: '22222222-2222-4222-8222-222222222222', user_id: USER.id, kind: 'family', name: 'Ayşe Yılmaz', email: 'ayse@example.com', phone: '',
  relationship: 'anne', whatsapp: '', telegram: '', facebook: '', instagram: '', is_trusted: false, created_at: '2024-01-01T00:00:00Z'
};
const products = [
  { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', titles: { tr: 'Çiçek buketi', en: 'Flower bouquet' }, descriptions: { tr: 'Mevsim çiçekleri.' }, category: 'flowers', price_cents: 45000, currency: 'TRY', image_url: '', needs_design: false },
  { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', titles: { tr: 'Kişiye özel kupa', en: 'Personalised mug' }, descriptions: { tr: 'Fotoğraflı kupa.' }, category: 'personalized', price_cents: 35000, currency: 'TRY', image_url: '', needs_design: true }
];

async function mockBackend(page: Page) {
  const orders: Record<string, unknown>[] = [];
  const calls = { posts: [] as Record<string, unknown>[], deletes: 0 };

  await page.addInitScript(
    ({ ref, user }) => {
      localStorage.setItem('willtoyou-onboarding-done', 'true');
      localStorage.setItem('willtoyou-privacy-accepted', 'true');
      localStorage.setItem('willtoyou-language', 'tr');
      const now = Math.floor(Date.now() / 1000);
      localStorage.setItem(
        `sb-${ref}-auth-token`,
        JSON.stringify({ access_token: 'x.y.z', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, user })
      );
    },
    { ref: REF, user: USER }
  );

  const json = (route: Route, body: unknown, status = 200, headers: Record<string, string> = {}) =>
    route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', ...headers }, body: JSON.stringify(body) });

  await page.route('**/*.supabase.co/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (url.pathname.startsWith('/auth/v1/user')) return json(route, USER);
    if (!url.pathname.startsWith('/rest/v1/')) return json(route, {});
    const table = url.pathname.replace('/rest/v1/', '');
    const single = (req.headers()['accept'] ?? '').includes('pgrst.object');
    const pick = (rows: unknown[]) => (single ? (rows[0] ?? null) : rows);

    if (req.method() === 'HEAD') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-range': '*/0' } });
    if (table === 'profiles') return json(route, pick([profile]));
    if (table === 'contacts') return json(route, pick([contact]));
    if (table === 'gift_products') return json(route, pick(products));
    if (table === 'gift_orders') {
      if (req.method() === 'POST') {
        const body = req.postDataJSON() as Record<string, unknown>;
        calls.posts.push(body);
        const row = { id: crypto.randomUUID(), ...body, unit_price_cents: 45000, currency: 'TRY', status: 'selected', created_at: new Date().toISOString() };
        orders.push(row);
        return json(route, single ? row : [row], 201);
      }
      if (req.method() === 'DELETE') {
        calls.deletes++;
        orders.length = 0;
        return json(route, [], 200);
      }
      return json(route, pick(orders));
    }
    return json(route, pick([]));
  });

  return calls;
}

// Ödeme açılınca (MARKET_OPEN=true) bu iki akış testi yeniden etkinleştirilir.
test.skip('market: ürünleri gösterir, hediye ekler ve kaldırır', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const calls = await mockBackend(page);

  await page.goto('/');
  await expect(page.getByText('Hediye Marketi').first()).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: /Hediye Marketi/ }).first().click();

  await expect(page.getByRole('heading', { name: 'Hediye Marketi' })).toBeVisible();
  await expect(page.getByText('Çiçek buketi')).toBeVisible();
  await expect(page.getByText('Kişiye özel kupa')).toBeVisible();
  await expect(page.getByText('Kişiye özel: tasarım gerekir')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ödeme yakında' })).toBeDisabled();

  // kategori süzgeci
  await page.getByRole('button', { name: 'Çiçek', exact: true }).click();
  await expect(page.getByText('Kişiye özel kupa')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tümü' }).click();

  // kişi seçmeden eklenemez
  await page.getByRole('button', { name: 'Hediye seç' }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Hediyelerime ekle' }).click();
  await expect(dialog.getByText('Lütfen hediyenin kime gideceğini seçin.')).toBeVisible();

  // kişi seç ve ekle
  await dialog.locator('select').first().selectOption({ label: 'Ayşe Yılmaz' });
  await dialog.locator('textarea').first().fill('Doğum günün kutlu olsun');
  await dialog.getByRole('button', { name: 'Hediyelerime ekle' }).click();

  await expect(page.getByText('Hediye listenize eklendi.')).toBeVisible();
  await expect(page.getByText('Ayşe Yılmaz için')).toBeVisible();
  await expect(page.getByText('Seçildi, ödeme bekliyor')).toBeVisible();
  expect(calls.posts).toHaveLength(1);
  expect(calls.posts[0]).toMatchObject({ contact_id: contact.id, product_id: products[0].id, quantity: 1, gift_note: 'Doğum günün kutlu olsun', delivery_mode: 'on_death' });

  // taşma yok
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw).toBeLessThanOrEqual(cw + 1);

  // kaldır
  await page.getByRole('button', { name: 'Kaldır' }).click();
  await expect(page.getByText('Henüz hediye seçmediniz.')).toBeVisible();
  expect(calls.deletes).toBe(1);
  expect(errors).toEqual([]);
});

test.skip('market: atama sayfasından markete geçilir', async ({ page }) => {
  await mockBackend(page);
  await page.goto('/');
  await expect(page.getByText('Hediye Marketi').first()).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: /Mektup ve Video Ata/ }).first().click();
  await page.locator('select').first().selectOption({ label: 'Ayşe Yılmaz' });
  await page.getByRole('button', { name: 'Hediye ekle' }).click();
  await expect(page.getByRole('heading', { name: 'Hediye Marketi' })).toBeVisible();
  await page.getByRole('button', { name: 'Hediye seç' }).first().click();
  // seçili kişi önceden dolu gelir
  await expect(page.getByRole('dialog').locator('select').first()).toHaveValue(contact.id);
});

test('market: ödeme hazır olana kadar "yakında" sayfası gösterilir', async ({ page }) => {
  await mockBackend(page);
  await page.goto('/');
  await expect(page.getByText('Hediye Marketi').first()).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: /Hediye Marketi/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Hediye Marketi çok yakında' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Hediye seç' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ödeme yakında' })).toHaveCount(0);
});
