import type { Page } from '@playwright/test';
import { test, expect } from '../src/fixtures/test.fixture';
import { LoginPage } from '../src/pages/login.page';
import { CatalogPage } from '../src/pages/catalog.page';
import { CartPage } from '../src/pages/cart.page';
import { CheckoutPage } from '../src/pages/checkout.page';
import checkoutCases from '../src/fixtures/data/checkout.json';

test.describe.serial('End-to-End Purchase Flow @serial', () => {
  let sharedPage: Page;
  let loginPage: LoginPage;
  let catalogPage: CatalogPage;
  let cartPage: CartPage;
  let checkoutPage: CheckoutPage;

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    sharedPage = await context.newPage();
    loginPage = new LoginPage(sharedPage);
    catalogPage = new CatalogPage(sharedPage);
    cartPage = new CartPage(sharedPage);
    checkoutPage = new CheckoutPage(sharedPage);
  });

  test.afterAll(async () => {
    await sharedPage.context().close();
  });

  test('Step 1: authenticate user and land on catalog @smoke', async () => {
    await loginPage.goto();
    await loginPage.login('qa.user@crossgrid.io', 'Password@123');
    await catalogPage.expectVisible();
  });

  test('Step 2: add products and update cart quantity', async () => {
    await catalogPage.addProductToCartById('cg-001');
    await catalogPage.addProductToCartById('cg-003');
    await expect(catalogPage.cartBadge).toHaveText('2');

    await catalogPage.openCart();
    await cartPage.expectVisible();
    await cartPage.increaseQuantity('cg-001');
    await expect(cartPage.getItemQuantity('cg-001')).toHaveText('2');
    await expect(catalogPage.cartBadge).toHaveText('3');
    await expect(cartPage.totalAmount).toHaveText('$339.48');
  });

  test('Step 3: validate negative, boundary, and positive checkout submissions', async () => {
    await cartPage.proceedToCheckout();
    await checkoutPage.expectVisible();

    for (const scenario of checkoutCases) {
      await checkoutPage.fillAndSubmit({
        fullName: scenario.fullName,
        email: scenario.email,
        postalCode: scenario.postalCode,
      });

      if (scenario.expectedSuccess) {
        await expect(checkoutPage.confirmationHeading).toBeVisible();
        await expect(checkoutPage.orderId).toHaveText(/^CG-\d{6}$/);
        await expect(catalogPage.cartBadge).toHaveText('0');
      } else {
        await expect(checkoutPage.errorAlert).toBeVisible();
        await expect(checkoutPage.errorAlert).toHaveText(scenario.expectedError!);
      }
    }
  });
});
