import { expect, test } from '../../src/fixtures';
import { emptyListing } from '../../src/pages/api-mock';
import { HomePage } from '../../src/pages/home-page';

test('home page header and filters', { tag: '@TC-0089' }, async ({ page }) => {
  await emptyListing(page, '/products');
  await new HomePage(page).goto();
  await expect(page.getByText('There are no products found.')).toBeVisible();

  await expect(page).toHaveScreenshot('home.png', { fullPage: true });
});

test('login page', { tag: '@TC-0090' }, async ({ page }) => {
  await page.goto('/auth/login');
  await expect(page.getByTestId('login-submit')).toBeVisible();

  await expect(page).toHaveScreenshot('login.png', { fullPage: true });
});

test('contact page', { tag: '@TC-0091' }, async ({ page }) => {
  await page.goto('/contact');
  await expect(page.getByTestId('contact-submit')).toBeVisible();

  await expect(page).toHaveScreenshot('contact.png', { fullPage: true });
});
