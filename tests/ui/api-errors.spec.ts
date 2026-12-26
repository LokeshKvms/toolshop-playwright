import { plainStockItem } from '../../src/data/checkout';
import { knownBug } from '../../src/config/links';
import { expect, test } from '../../src/fixtures';
import { emptyListing, failApi, holdApi } from '../../src/pages/api-mock';
import { HomePage } from '../../src/pages/home-page';
import { InvoicesPage } from '../../src/pages/invoices-page';
import { ProductPage } from '../../src/pages/product-page';

test.describe('home page', () => {
  test('shows loading cards until products arrive', { tag: '@TC-0083' }, async ({ page }) => {
    const home = new HomePage(page);
    const release = await holdApi(page, '/products');
    await page.goto('/');
    await expect(home.loadingCards.first()).toBeVisible();

    release();

    await expect(home.productNames.first()).toBeVisible();
    await expect(home.loadingCards).toHaveCount(0);
  });

  test('says when there are no products', { tag: '@TC-0084' }, async ({ page }) => {
    const home = new HomePage(page);
    await emptyListing(page, '/products');

    await home.goto();

    await expect(page.getByText('There are no products found.')).toBeVisible();
    await expect(home.productNames).toHaveCount(0);
  });
});

test.fail(
  'home page shows an error when products fail to load',
  { tag: '@TC-0085', annotation: knownBug(47) },
  async ({ page }) => {
    const home = new HomePage(page);
    await failApi(page, '/products');

    await home.goto();

    await expect(home.loadingCards).toHaveCount(0);
    await expect(page.getByRole('alert')).toBeVisible();
  },
);

test.fail(
  'invoices page shows an error when invoices fail to load',
  { tag: '@TC-0086', annotation: knownBug(47) },
  async ({ customerPage }) => {
    await failApi(customerPage, '/invoices');
    await new InvoicesPage(customerPage).goto();
    await expect(customerPage.getByTestId('page-title')).toHaveText('Invoices');

    await expect(customerPage.getByRole('alert')).toBeVisible();
  },
);

test('login shows an error when the server fails', { tag: '@TC-0087' }, async ({ page }) => {
  await failApi(page, '/users/login');
  await page.goto('/auth/login');
  await page.getByTestId('email').fill('customer@example.com');
  await page.getByTestId('password').fill('Any-Pass-123!');

  await page.getByTestId('login-submit').click();

  await expect(page.getByTestId('login-error')).toHaveText('Login failed');
  await expect(page).toHaveURL(/\/auth\/login$/);
});

test(
  'adding to the cart shows an error when the server fails',
  { tag: '@TC-0088' },
  async ({ page, api }) => {
    const productPage = new ProductPage(page);
    await failApi(page, '/carts');
    await productPage.goto((await plainStockItem(api)).id);

    await productPage.addToCartButton.click();

    await expect(page.getByRole('alert', { name: 'Server Error' })).toBeVisible();
    await expect(productPage.header.cartCount).toBeHidden();
  },
);
