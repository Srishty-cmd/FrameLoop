import { test, expect } from '@playwright/test';

test('backend health endpoint responds', async ({ request }) => {
  const res = await request.get('http://localhost:5000/health');
  expect(res.ok()).toBeTruthy();
  expect((await res.json()).data.status).toBe('ok');
});

test('customer landing page renders', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('guest is redirected from the customer dashboard to login', async ({ page }) => {
  await page.goto('http://localhost:3000/dashboard');
  await expect(page).toHaveURL(/\/login/);
});

test('admin guest is redirected to admin login', async ({ page }) => {
  await page.goto('http://localhost:3001/');
  await expect(page).toHaveURL(/\/login/);
});
