import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright foundation. Smoke tests only in Phase 1.
 * Start the apps first (`npm run dev`) or let Playwright start them via webServer.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { trace: 'retain-on-failure' },
  projects: [
    {
      name: 'chromium',
      // Set PW_CHANNEL=msedge (or chrome) to use an installed browser if the bundled Chromium cannot launch.
      use: { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL },
    },
  ],
  webServer: [
    {
      command: 'npm run dev -w backend',
      url: 'http://localhost:5000/health',
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: 'npm run dev -w users',
      url: 'http://localhost:3000',
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npm run dev -w admin',
      url: 'http://localhost:3001',
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
});
