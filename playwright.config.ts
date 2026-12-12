import { defineConfig, devices } from '@playwright/test';

import { existsSync } from 'node:fs';

/* Carga las variables de .env (no se sube a git; ver .env.example). En CI no existe. */
if (existsSync('.env')) process.loadEnvFile('.env');

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Bloque 2 se prueba en la versión con bugs de Toolshop. */
    baseURL: process.env.BASE_URL ?? 'https://with-bugs.practicesoftwaretesting.com',
    /* Toolshop marca sus elementos con data-test, no data-testid. */
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    /* SLOWMO=800 espera 800 ms entre acciones, para ver el navegador con --headed. */
    launchOptions: { slowMo: Number(process.env.SLOWMO ?? 0) },
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  
});
