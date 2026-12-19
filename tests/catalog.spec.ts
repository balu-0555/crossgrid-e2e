import { test, expect } from '../src/fixtures/test.fixture';
import catalogCases from '../src/fixtures/data/catalog.json';

test.describe('Catalog Search, Filtering & Sorting @catalog', () => {
  test.beforeEach(async ({ loginPage, catalogPage }) => {
    await loginPage.goto();
    await loginPage.login('qa.user@crossgrid.io', 'Password@123');
    await catalogPage.expectVisible();
  });

  for (const data of catalogCases) {
    test(`${data.id}: ${data.title} (${data.type})`, async ({ catalogPage }) => {
      const query = data.queryLength ? 'x'.repeat(data.queryLength) : data.query || '';

      if (data.category && data.category !== 'All') {
        await catalogPage.filterByCategory(data.category);
      }

      if (query.length > 0) {
        await catalogPage.search(query);
      }

      if (data.expectedError) {
        await expect(catalogPage.errorAlert).toBeVisible();
        await expect(catalogPage.errorAlert).toHaveText(data.expectedError);
        return;
      }

      await expect(catalogPage.productCards).toHaveCount(data.expectedCount!);
      if (data.expectNoResults) {
        await expect(catalogPage.noResultsMessage).toBeVisible();
      }
    });
  }

  test('CAT-POS-03: sorts products by price ascending and descending @smoke', async ({
    catalogPage,
  }) => {
    await catalogPage.sortBy('price-asc');
    const ascPrices = await catalogPage.getDisplayedPrices();
    expect(ascPrices.length).toBeGreaterThan(1);
    expect(ascPrices).toEqual([...ascPrices].sort((a, b) => a - b));

    await catalogPage.sortBy('price-desc');
    const descPrices = await catalogPage.getDisplayedPrices();
    expect(descPrices).toEqual([...descPrices].sort((a, b) => b - a));

    await catalogPage.clearFilters();
    await expect(catalogPage.productCards).toHaveCount(8);
  });
});
