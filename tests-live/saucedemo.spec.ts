import { test, expect } from '@playwright/test';
import { SauceDemoPage } from '../src/pages/saucedemo.page';

test.describe('Live Site Check — SauceDemo (https://www.saucedemo.com)', () => {
  test('SD-AUTH-01: logs in with valid standard_user credentials', async ({ page }) => {
    const app = new SauceDemoPage(page);
    await app.goto();
    await app.login('standard_user', 'secret_sauce');

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(app.inventoryItems).toHaveCount(6);
  });

  test('SD-AUTH-02: blocks locked_out_user with proper error banner', async ({ page }) => {
    const app = new SauceDemoPage(page);
    await app.goto();
    await app.login('locked_out_user', 'secret_sauce');

    await expect(app.errorBanner).toBeVisible();
    await expect(app.errorBanner).toContainText('Sorry, this user has been locked out.');
  });

  test('SD-AUTH-03: rejects wrong password', async ({ page }) => {
    const app = new SauceDemoPage(page);
    await app.goto();
    await app.login('standard_user', 'wrong_password');

    await expect(app.errorBanner).toBeVisible();
    await expect(app.errorBanner).toContainText('Username and password do not match');
  });

  test('SD-AUTH-04: rejects empty credentials', async ({ page }) => {
    const app = new SauceDemoPage(page);
    await app.goto();
    await app.login('', '');

    await expect(app.errorBanner).toBeVisible();
    await expect(app.errorBanner).toContainText('Username is required');
  });

  test('SD-CAT-01: sorts products by price low-to-high and high-to-low', async ({ page }) => {
    const app = new SauceDemoPage(page);
    await app.goto();
    await app.login('standard_user', 'secret_sauce');

    await app.sortDropdown.selectOption('lohi');
    const ascPrices = await app.getPrices();
    expect(ascPrices).toEqual([...ascPrices].sort((a, b) => a - b));

    await app.sortDropdown.selectOption('hilo');
    const descPrices = await app.getPrices();
    expect(descPrices).toEqual([...descPrices].sort((a, b) => b - a));
  });

  test('SD-E2E-01: completes cart update, negative checkout check, and full order', async ({ page }) => {
    const app = new SauceDemoPage(page);
    await app.goto();
    await app.login('standard_user', 'secret_sauce');

    await app.addProductBySlug('sauce-labs-backpack');
    await app.addProductBySlug('sauce-labs-bike-light');
    await expect(app.cartBadge).toHaveText('2');

    await app.cartLink.click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await app.removeProductBySlug('sauce-labs-bike-light');
    await expect(app.cartBadge).toHaveText('1');

    await app.checkoutButton.click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);

    // Negative check: submit blank form
    await app.continueButton.click();
    await expect(app.errorBanner).toContainText('First Name is required');

    // Positive checkout
    await app.firstNameInput.fill('Jane');
    await app.lastNameInput.fill('Doe');
    await app.postalCodeInput.fill('560001');
    await app.continueButton.click();
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);

    await app.finishButton.click();
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(app.confirmationHeader).toHaveText('Thank you for your order!');
  });

  test('SD-BUG-01: detects duplicate broken product images for problem_user', async ({ page }, testInfo) => {
    const app = new SauceDemoPage(page);
    await app.goto();
    await app.login('problem_user', 'secret_sauce');
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(app.inventoryItems).toHaveCount(6);

    const imgSources = await app.getImageSources();
    const uniqueImages = new Set(imgSources);

    // Known defect on SauceDemo's problem_user: all 6 product cards reuse the same wrong image
    testInfo.annotations.push({
      type: 'finding',
      description: `problem_user shows ${uniqueImages.size} unique image(s) across ${imgSources.length} products (expected 6 unique). Image: ${imgSources[0] ?? 'none'}`,
    });

    expect(imgSources.length).toBe(6);
    expect(uniqueImages.size).toBe(1);
  });
});
