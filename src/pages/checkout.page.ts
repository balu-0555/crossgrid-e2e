import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface CheckoutFormInput {
  fullName: string;
  email: string;
  postalCode: string;
}

export class CheckoutPage extends BasePage {
  readonly heading: Locator;
  readonly fullNameInput: Locator;
  readonly emailInput: Locator;
  readonly postalCodeInput: Locator;
  readonly placeOrderButton: Locator;
  readonly backToCartButton: Locator;
  readonly errorAlert: Locator;
  readonly confirmationHeading: Locator;
  readonly orderId: Locator;
  readonly backToCatalogButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Checkout' });
    this.fullNameInput = page.getByLabel('Full name');
    this.emailInput = page.getByLabel('Contact email');
    this.postalCodeInput = page.getByLabel('Postal code');
    this.placeOrderButton = page.getByRole('button', { name: 'Place order' });
    this.backToCartButton = page.getByRole('button', { name: 'Back to cart' });
    this.errorAlert = page.getByTestId('checkout-error');
    this.confirmationHeading = page.getByRole('heading', { name: 'Order Confirmed' });
    this.orderId = page.getByTestId('order-id');
    this.backToCatalogButton = page.getByRole('button', { name: 'Back to catalog' });
  }

  async expectVisible(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }

  async fillAndSubmit(input: CheckoutFormInput): Promise<void> {
    await this.fullNameInput.fill(input.fullName);
    await this.emailInput.fill(input.email);
    await this.postalCodeInput.fill(input.postalCode);
    await this.placeOrderButton.click();
  }
}
