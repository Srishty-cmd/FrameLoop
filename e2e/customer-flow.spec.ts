import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

const listingId = '11111111-1111-4111-8111-111111111111';
const product = {
  id: listingId, category: 'rx-spectacles', categoryLabel: 'Spectacles', modes: ['buy'],
  title: 'Classic Wayfarer Eyeglasses', description: 'Synthetic development listing used only for interface testing.',
  brand: 'Ray-Ban', model: 'Wayfarer', frameMaterial: 'Acetate', frameShape: 'Square', frameSize: '52-20-145 mm',
  lensType: 'Single vision', colour: 'Black', condition: 'B', conditionLabel: 'Great Condition',
  conditionNotes: 'Light surface wear.', accessories: 'Case', deliveryOptions: 'Shipping',
  pricePaise: 129900, originalPricePaise: 199900, imageUrl: '/images/marketplace/classic-square.webp',
  images: ['/images/marketplace/classic-square.webp'], publishedAt: '2026-12-10T10:00:00.000Z',
  seller: { displayName: 'Synthetic Seller', city: 'Pune' }, prescription: null,
};
const email = `flow-${randomUUID().slice(0, 8)}@example.com`;
const password = 'Passw0rd1';

test('landing → sign in → marketplace → product details, never the old dashboard', async ({ page }) => {
  await page.goto('http://localhost:3000/register');
  await page.getByLabel('Full name').fill('Flow Customer');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: /create account/i }).click();
  await expect(page).toHaveURL(/\/marketplace/);
  await page.context().clearCookies();

  await page.route(`**/api/v1/marketplace/${listingId}`, (route) => route.fulfill({ json: { success: true, data: product } }));
  await page.route('**/api/v1/marketplace?**', (route) => route.fulfill({ json: { success: true, data: { items: [product], pagination: { page: 1, limit: 12, total: 1, totalPages: 1 } } } }));

  await page.goto('http://localhost:3000/');
  await page.getByRole('link', { name: /sign in/i }).first().click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: /log in|sign in/i }).click();
  await expect(page).toHaveURL(/\/marketplace/);
  await expect(page.getByText(/coming in later phases/i)).toHaveCount(0);

  const rail = page.getByRole('complementary', { name: 'Customer navigation' });
  await expect(rail.getByRole('link', { name: 'Home' })).toHaveCount(0);
  await expect(rail.getByRole('link').first()).toHaveAttribute('href', '/marketplace');

  await page.getByRole('link', { name: 'Classic Wayfarer Eyeglasses', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/marketplace/${listingId}`));

  await page.goto('http://localhost:3000/dashboard');
  await expect(page).toHaveURL(/\/marketplace/);
  await page.goto('http://localhost:3000/login');
  await expect(page).toHaveURL(/\/marketplace/, { timeout: 20_000 });
});
