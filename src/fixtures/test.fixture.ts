import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { CatalogPage } from '../pages/catalog.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { attachPageTelemetry } from '../utils/logger';

type AppFixtures = {
  loginPage: LoginPage;
  catalogPage: CatalogPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  telemetry: void;
};

export const test = base.extend<AppFixtures>({
  telemetry: [
    async ({ page }, use, testInfo) => {
      const collector = attachPageTelemetry(page);
      await use();
      await collector.flushToTestInfo(testInfo);

      if (testInfo.status !== testInfo.expectedStatus && !page.isClosed()) {
        const screenshot = await page.screenshot({ fullPage: true });
        await testInfo.attach('failure-screenshot', {
          body: screenshot,
          contentType: 'image/png',
        });
      }
    },
    { auto: true },
  ],
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
});

export { expect };
