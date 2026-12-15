import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

/**
 * Real end-to-end auth flows through both UIs. Requires a working backend connected to a real
 * Supabase (or local GoTrue) project and database. Set E2E_AUTH=1 to enable.
 * Admin checks additionally need E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD (an account created via npm run admin:provision).
 */
test.skip(!process.env.E2E_AUTH, 'set E2E_AUTH=1 with a real backend to run auth e2e tests');

const email = `e2e-${randomUUID().slice(0, 8)}@example.com`;
const password = 'Passw0rd1';

test('customer can register, update profile, log out and log back in', async ({ page }) => {
  await page.goto('http://localhost:3000/register');
  await page.getByLabel('Full name').fill('E2E Customer');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: /create account/i }).click();
  await expect(page).toHaveURL(/\/marketplace/);

  await page.goto('http://localhost:3000/dashboard/profile');
  await page.getByLabel('City').fill('Pune');
  await page.getByRole('button', { name: /save/i }).click();
  await expect(page.getByText('Profile saved.')).toBeVisible();

  await page.getByRole('button', { name: /log out/i }).click();
  await page.goto('http://localhost:3000/dashboard');
  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: /log in/i }).click();
  await expect(page).toHaveURL(/\/marketplace/);
});

test('customer credentials are rejected by the admin app', async ({ page }) => {
  await page.goto('http://localhost:3001/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page.getByRole('alert')).toContainText(/not authorized/i);
  await expect(page).toHaveURL(/\/login/);
});

test('admin can sign in to the admin app and see the overview', async ({ page }) => {
  test.skip(!process.env.E2E_ADMIN_EMAIL, 'admin credentials not provided');
  await page.goto('http://localhost:3001/login');
  await page.getByLabel('Email').fill(process.env.E2E_ADMIN_EMAIL!);
  await page.getByLabel('Password', { exact: true }).fill(process.env.E2E_ADMIN_PASSWORD!);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await expect(page.getByText('Customers')).toBeVisible();
});
