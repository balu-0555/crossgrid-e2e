import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CatalogPage extends BasePage {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly categorySelect: Locator;
  readonly sortSelect: Locator;
  readonly clearFiltersButton: Locator;
  readonly errorAlert: Locator;
  readonly countLabel: Locator;
  readonly productGrid: Locator;
  readonly productCards: Locator;
  readonly noResultsMessage: Locator;
  readonly cartNavButton: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Hardware Catalog' });
    this.searchInput = page.getByLabel('Search products');
    this.categorySelect = page.getByLabel('Filter by category');
    this.sortSelect = page.getByLabel('Sort products');
    this.clearFiltersButton = page.getByRole('button', { name: 'Clear' });
    this.errorAlert = page.getByTestId('catalog-error');
    this.countLabel = page.getByTestId('catalog-count');
    this.productGrid = page.getByTestId('product-grid');
    this.productCards = this.productGrid.locator('article.product-card');
    this.noResultsMessage = page.getByTestId('no-results');
    this.cartNavButton = page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('button', { name: /^Cart/i });
    this.cartBadge = page.getByTestId('cart-count');
  }

  async expectVisible(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }

  async search(query: string): Promise<void> {
    const responsePromise = this.page.waitForResponse((res) =>
      res.url().includes('/api/products'),
    );
    await this.searchInput.fill(query);
    await responsePromise;
  }

  async filterByCategory(category: string): Promise<void> {
    const responsePromise = this.page.waitForResponse((res) =>
      res.url().includes('/api/products'),
    );
    await this.categorySelect.selectOption(category);
    await responsePromise;
  }

  async sortBy(optionValue: string): Promise<void> {
    const responsePromise = this.page.waitForResponse((res) =>
      res.url().includes('/api/products'),
    );
    await this.sortSelect.selectOption(optionValue);
    await responsePromise;
  }

  async clearFilters(): Promise<void> {
    const responsePromise = this.page.waitForResponse((res) =>
      res.url().includes('/api/products'),
    );
    await this.clearFiltersButton.click();
    await responsePromise;
  }

  async addProductToCartById(productId: string): Promise<void> {
    const card = this.page.getByTestId(`product-${productId}`);
    await card.getByRole('button', { name: 'Add to cart' }).click();
  }

  async openCart(): Promise<void> {
    await this.cartNavButton.click();
  }

  async getDisplayedPrices(): Promise<number[]> {
    const texts = await this.productCards.locator('.price').allTextContents();
    return texts.map((t) => Number(t.replace('$', '').trim()));
  }
}
