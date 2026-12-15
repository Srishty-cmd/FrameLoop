import { expect, test, type Page } from '@playwright/test';

const listingId = '11111111-1111-4111-8111-111111111111';
const product = {
  id: listingId, category: 'rx-spectacles', categoryLabel: 'Spectacles', modes: ['buy', 'exchange'],
  title: 'Classic Wayfarer Eyeglasses', description: 'Synthetic development listing used only for interface testing.',
  brand: 'Ray-Ban', model: 'Wayfarer', frameMaterial: 'Acetate', frameShape: 'Square', frameSize: '52-20-145 mm',
  lensType: 'Single vision', colour: 'Black', condition: 'B', conditionLabel: 'Great Condition',
  conditionNotes: 'Light surface wear disclosed on the temple.', accessories: 'Protective case', deliveryOptions: 'Shipping or local pickup',
  pricePaise: 129900, originalPricePaise: 199900, imageUrl: '/images/marketplace/classic-square.webp',
  images: ['/images/marketplace/classic-square.webp', '/images/marketplace/polarized-sunglasses.webp', '/images/marketplace/tortoiseshell.webp', '/images/marketplace/round-eyewear.webp'],
  publishedAt: '2026-12-10T10:00:00.000Z', seller: { displayName: 'Synthetic Seller', city: 'Pune' },
  prescription: { right: { sph: '-1.50', cyl: '-0.75', axis: 180, add: null, prism: null, base: null }, left: { sph: '-1.75', cyl: '-0.50', axis: 170, add: null, prism: null, base: null }, pupillaryDistance: '63.0', source: 'seller-declared' },
};

async function stubCustomer(page: Page) {
  await page.route('**/api/v1/auth/me', (route) => route.fulfill({ json: { success: true, data: { user: { id: '22222222-2222-4222-8222-222222222222', email: 'customer@example.test', fullName: 'Demo Customer', phone: null, city: 'Pune', state: 'Maharashtra', role: 'CUSTOMER', status: 'ACTIVE', createdAt: '2026-12-01T00:00:00.000Z' } } } }));
  await page.route(`**/api/v1/marketplace/${listingId}`, (route) => route.fulfill({ json: { success: true, data: product } }));
  await page.route('**/api/v1/marketplace?**', (route) => route.fulfill({ json: { success: true, data: { items: [product], pagination: { page: 1, limit: 12, total: 1, totalPages: 1 } } } }));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => undefined } });
  });
}

test('marketplace card opens the dynamic product detail and preserves browse state', async ({ page }) => {
  await stubCustomer(page);
  await page.goto('http://localhost:3000/marketplace?q=wayfarer&sort=relevance');
  await page.getByRole('link', { name: 'Classic Wayfarer Eyeglasses', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/marketplace/${listingId}`));
  await expect(page.getByRole('heading', { name: 'Classic Wayfarer Eyeglasses' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/marketplace?q=wayfarer&sort=relevance');
});

test('product gallery, seller-declared prescription, share, and scoped actions work', async ({ page }) => {
  await stubCustomer(page);
  await page.goto(`http://localhost:3000/marketplace/${listingId}`);
  await expect(page.getByText('Seller-declared prescription data')).toBeVisible();
  await expect(page.getByRole('button', { name: /Buy Now/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: /Offer Exchange/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: /Request Donation/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Show product image 2' }).click();
  await expect(page.getByRole('button', { name: 'Enlarge image 2 of 4' })).toBeVisible();
  await page.getByRole('button', { name: 'Enlarge image 2 of 4' }).click();
  await expect(page.getByRole('dialog', { name: 'Enlarged product image' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Enlarged product image' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Share product' }).click();
  await expect(page.getByRole('status')).toContainText('Product link copied');
  await page.getByRole('link', { name: 'View Full Prescription' }).click();
  await expect(page.getByRole('heading', { name: 'Right Eye (OD)' })).toBeVisible();
  await expect(page.getByText('not physically verified')).toBeVisible();
  await expect(page.getByText(/Related Eyewear/i)).toHaveCount(0);
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 768, height: 1024 }, { width: 360, height: 800 }]) {
  test(`product details have no horizontal overflow at ${viewport.width}px`, async ({ page }) => {
    await stubCustomer(page);
    await page.setViewportSize(viewport);
    await page.goto(`http://localhost:3000/marketplace/${listingId}`);
    await expect(page.getByRole('heading', { name: product.title })).toBeVisible();
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
    if (viewport.width === 1440) await page.screenshot({ path: 'test-results/ui-audit/product-details-desktop.png', fullPage: true });
    if (viewport.width === 360) await page.screenshot({ path: 'test-results/ui-audit/product-details-mobile.png', fullPage: true });
  });
}
