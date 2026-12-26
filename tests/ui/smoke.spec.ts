import { expect, test } from '../../src/fixtures';

test('home page lists products', { tag: '@TC-0039' }, async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Practice Software Testing/i);
  await expect(page.getByTestId('product-name').first()).toBeVisible();
});
