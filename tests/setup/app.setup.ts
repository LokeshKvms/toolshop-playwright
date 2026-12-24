import { expect, test as setup } from '../../src/fixtures';

setup('toolshop is reachable', async ({ apiContext, page }) => {
  expect((await apiContext.get('/status')).ok()).toBe(true);
  await page.goto('/');
  await expect(page.getByTestId('nav-home')).toBeVisible();
});
