import { storageStatePath } from '../../src/auth/storage-state';
import { expect, test } from '../../src/fixtures';

test.describe('saved customer session', () => {
  test.use({ storageState: storageStatePath.customer });

  test('opens the account page without signing in', { tag: '@TC-0012' }, async ({ page }) => {
    await page.goto('/account');

    await expect(page.getByTestId('page-title')).toHaveText('My account');
    await expect(page.getByTestId('nav-menu')).toContainText('Jane Doe');
  });
});

test.describe('saved admin session', () => {
  test.use({ storageState: storageStatePath.admin });

  test('opens the admin dashboard without signing in', { tag: '@TC-0013' }, async ({ page }) => {
    await page.goto('/admin/dashboard');

    await expect(page.getByTestId('page-title')).toHaveText('Sales over the years');
  });
});
