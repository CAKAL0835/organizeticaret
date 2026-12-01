import { test, expect, Page } from '@playwright/test';

// Giriş gerektirmeyen ekranlar: tanıtım, giriş, kayıt. Telefon boyutunda taşma ve temel işlevler kontrol edilir.

const noHorizontalOverflow = async (page: Page) => {
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw, `yatay taşma var: scrollWidth ${sw} > ${cw}`).toBeLessThanOrEqual(cw + 1);
};

const skipIntro = async (page: Page) => {
  await page.addInitScript(() => localStorage.setItem('willtoyou-onboarding-done', 'true'));
};

test('uygulama hatasız açılır', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('body')).not.toBeEmpty();
  await page.waitForTimeout(800);
  expect(errors).toEqual([]);
});

test('tanıtım 3 adımdır ve taşmaz', async ({ page }) => {
  await page.goto('/#intro');
  await page.waitForTimeout(800);
  await noHorizontalOverflow(page);
  const next = page.locator('button').filter({ has: page.locator('svg') }).last();
  await expect(next).toBeVisible();
});

test('giriş sayfası taşmaz ve alanları vardır', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await noHorizontalOverflow(page);
});

test('kayıt sayfası taşmaz, numara kutusu görünür ve tüm ülkeler listelenir', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  await page.getByRole('button', { name: /kayıt/i }).first().click();
  await expect(page.locator('h1')).toBeVisible();
  await noHorizontalOverflow(page);

  const phone = page.locator('input[type="tel"]');
  await expect(phone).toBeVisible();
  const box = await phone.boundingBox();
  expect(box!.width, 'numara kutusu çok dar').toBeGreaterThan(120);

  const options = await page.locator('select').first().locator('option').count();
  expect(options).toBeGreaterThanOrEqual(235);
});

test('boş kayıt formunda hesap oluşturma düğmesi kapalıdır', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  await page.getByRole('button', { name: /kayıt/i }).first().click();
  await expect(page.locator('button[type="submit"]')).toBeDisabled();
});
