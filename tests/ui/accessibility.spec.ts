import { accessibilityViolations, type Violation } from '../../src/accessibility';
import { plainStockItem } from '../../src/data/checkout';
import { knownBug } from '../../src/config/links';
import { expect, test } from '../../src/fixtures';
import { AdminProductsPage } from '../../src/pages/admin/products-page';
import { CheckoutPage } from '../../src/pages/checkout/checkout-page';
import { HomePage } from '../../src/pages/home-page';
import { InvoicesPage } from '../../src/pages/invoices-page';
import { ProductPage } from '../../src/pages/product-page';

interface OpenBug {
  rule: string;
  target: RegExp;
}

const headerNames: OpenBug = {
  rule: 'label-content-name-mismatch',
  target: /^(#language|a\[data-test="nav-cart"\])$/,
};
const showPassword: OpenBug = { rule: 'button-name', target: /^\.btn-outline-secondary$/ };
const categoryLists: OpenBug = { rule: 'list', target: /^\.checkbox:nth-child\(\d+\) > ul$/ };
const passwordRules: OpenBug = { rule: 'list', target: /^#passwordHelp > ul$/ };
const adminSearch: OpenBug = { rule: 'label', target: /^input$/ };

function withoutOpenBugs(violations: Violation[], ...pageBugs: OpenBug[]): Violation[] {
  const openBugs = [headerNames, ...pageBugs];
  return violations.filter(
    ({ rule, target }) => !openBugs.some((bug) => bug.rule === rule && bug.target.test(target)),
  );
}

function ofRule(violations: Violation[], rule: string): Violation[] {
  return violations.filter((violation) => violation.rule === rule);
}

test.describe('accessibility', () => {
  test('home page', { tag: '@TC-0072' }, async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.productNames.first()).toBeVisible();

    expect(withoutOpenBugs(await accessibilityViolations(page), categoryLists)).toEqual([]);
  });

  test('product page', { tag: '@TC-0073' }, async ({ page, api }) => {
    await new ProductPage(page).goto((await plainStockItem(api)).id);

    expect(withoutOpenBugs(await accessibilityViolations(page))).toEqual([]);
  });

  test('login page', { tag: '@TC-0074' }, async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page.getByTestId('login-submit')).toBeVisible();

    expect(withoutOpenBugs(await accessibilityViolations(page), showPassword)).toEqual([]);
  });

  test('registration page', { tag: '@TC-0075' }, async ({ page }) => {
    await page.goto('/auth/register');
    await expect(page.getByTestId('register-submit')).toBeVisible();

    expect(
      withoutOpenBugs(await accessibilityViolations(page), showPassword, passwordRules),
    ).toEqual([]);
  });

  test('cart', { tag: '@TC-0076' }, async ({ page, api }) => {
    const product = await plainStockItem(api);
    const productPage = new ProductPage(page);
    const checkout = new CheckoutPage(page);
    await productPage.goto(product.id);
    await productPage.addToCart();
    await checkout.goto();
    await expect(checkout.cart.line(product.name).quantity).toBeVisible();

    expect(withoutOpenBugs(await accessibilityViolations(page))).toEqual([]);
  });

  test('invoices page', { tag: '@TC-0077' }, async ({ customerPage }) => {
    await new InvoicesPage(customerPage).goto();
    await expect(customerPage.getByTestId('page-title')).toHaveText('Invoices');

    expect(withoutOpenBugs(await accessibilityViolations(customerPage))).toEqual([]);
  });

  test('admin product list', { tag: '@TC-0078' }, async ({ adminPage }) => {
    await new AdminProductsPage(adminPage).goto();
    await expect(adminPage.getByRole('row').nth(1)).toBeVisible();

    expect(withoutOpenBugs(await accessibilityViolations(adminPage), adminSearch)).toEqual([]);
  });

  test.fail(
    'header buttons are named after the text they show',
    { tag: '@TC-0079', annotation: knownBug(43) },
    async ({ page, api }) => {
      const productPage = new ProductPage(page);
      await productPage.goto((await plainStockItem(api)).id);
      await productPage.addToCart();
      await expect(productPage.header.cartCount).toBeVisible();

      const violations = await accessibilityViolations(page);

      expect(ofRule(violations, 'label-content-name-mismatch')).toEqual([]);
    },
  );

  test.fail(
    'the show password button has a name',
    { tag: '@TC-0080', annotation: knownBug(44) },
    async ({ page }) => {
      await page.goto('/auth/login');
      await expect(page.getByTestId('login-submit')).toBeVisible();

      expect(ofRule(await accessibilityViolations(page), 'button-name')).toEqual([]);
    },
  );

  test.fail(
    'category filter lists contain only list items',
    { tag: '@TC-0081', annotation: knownBug(45) },
    async ({ page }) => {
      const home = new HomePage(page);
      await home.goto();
      await expect(home.productNames.first()).toBeVisible();

      expect(ofRule(await accessibilityViolations(page), 'list')).toEqual([]);
    },
  );

  test.fail(
    'the password rules list contains only list items',
    { tag: '@TC-0092', annotation: knownBug(45) },
    async ({ page }) => {
      await page.goto('/auth/register');
      await expect(page.getByTestId('register-submit')).toBeVisible();

      expect(ofRule(await accessibilityViolations(page), 'list')).toEqual([]);
    },
  );

  test.fail(
    'the admin product search has a label',
    { tag: '@TC-0082', annotation: knownBug(46) },
    async ({ adminPage }) => {
      await new AdminProductsPage(adminPage).goto();
      await expect(adminPage.getByRole('row').nth(1)).toBeVisible();

      expect(ofRule(await accessibilityViolations(adminPage), 'label')).toEqual([]);
    },
  );
});
