import { test, expect } from '../src/fixtures/test.fixture';
import authCases from '../src/fixtures/data/auth.json';

test.describe('Authentication @auth', () => {
  for (const data of authCases) {
    test(`${data.id}: ${data.title} (${data.type}) ${data.tags.join(' ')}`, async ({
      loginPage,
      catalogPage,
    }) => {
      await loginPage.goto();
      await loginPage.login(data.email, data.password);

      if (data.expectedSuccess) {
        await catalogPage.expectVisible();
        await expect(loginPage.userGreeting).toHaveText(data.expectedGreeting!);
        await loginPage.logout();
      } else {
        await expect(loginPage.errorAlert).toBeVisible();
        await expect(loginPage.errorAlert).toHaveText(data.expectedError!);
      }
    });
  }
});
