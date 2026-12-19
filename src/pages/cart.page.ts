import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  readonly heading: Locator;
  readonly emptyState: Locator;
  readonly totalAmount: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Your Cart' });
    this.emptyState = page.getByTestId('cart-empty');
    this.totalAmount = page.getByTestId('cart-total');
    this.proceedToCheckoutButton = page.getByRole('button', { name: 'Proceed to checkout' });
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue shopping' });
  }

  async expectVisible(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }

  getItemRow(productId: string): Locator {
    return this.page.getByTestId(`cart-item-${productId}`);
  }

  getItemQuantity(productId: string): Locator {
    return this.page.getByTestId(`qty-${productId}`);
  }

  async increaseQuantity(productId: string): Promise<void> {
    await this.getItemRow(productId).getByRole('button', { name: /Increase quantity/i }).click();
  }

  async decreaseQuantity(productId: string): Promise<void> {
    await this.getItemRow(productId).getByRole('button', { name: /Decrease quantity/i }).click();
  }

  async removeItem(productId: string): Promise<void> {
    await this.getItemRow(productId).getByRole('button', { name: /Remove/i }).click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton.click();
  }
}
