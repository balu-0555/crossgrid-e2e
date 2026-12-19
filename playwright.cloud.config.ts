import { defineConfig } from '@playwright/test';
import { buildCloudWsEndpoint } from './src/utils/capabilities';
import { env } from './src/utils/env';

/**
 * Cloud Playwright Grid configuration (LambdaTest / BrowserStack).
 * Requires credentials in .env or CI secrets:
 * - LambdaTest: LT_USERNAME, LT_ACCESS_KEY
 * - BrowserStack: BROWSERSTACK_USERNAME, BROWSERSTACK_ACCESS_KEY
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: 1,
  workers: 3,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results', detail: true, suiteTitle: true }],
  ],
  use: {
    baseURL: env.baseUrl,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'cloud-chromium',
      use: {
        connectOptions: {
          wsEndpoint: buildCloudWsEndpoint({
            browserName: 'Chrome',
            testName: 'CrossGrid E2E - Chromium',
          }),
        },
      },
    },
    {
      name: 'cloud-firefox',
      use: {
        connectOptions: {
          wsEndpoint: buildCloudWsEndpoint({
            browserName: 'pw-firefox',
            testName: 'CrossGrid E2E - Firefox',
          }),
        },
      },
    },
    {
      name: 'cloud-webkit',
      use: {
        connectOptions: {
          wsEndpoint: buildCloudWsEndpoint({
            browserName: 'pw-webkit',
            platform: 'macOS Sonoma',
            testName: 'CrossGrid E2E - WebKit',
          }),
        },
      },
    },
  ],
});
