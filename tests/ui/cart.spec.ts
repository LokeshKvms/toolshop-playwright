import { plainStockItem, plainStockPair } from '../../src/data/checkout';
import { expect, test } from '../../src/fixtures';
import { CheckoutPage } from '../../src/pages/checkout/checkout-page';
import { money } from '../../src/pages/money';
import { ProductPage } from '../../src/pages/product-page';

test.describe('shopping cart', () => {
  test('holds a product added from its page', { tag: '@TC-0062' }, async ({ page, api }) => {
    const product = await plainStockItem(api);
    const productPage = new ProductPage(page);
    const checkout = new CheckoutPage(page);
    await productPage.goto(product.id);

    await productPage.addToCart(2);

    await expect(productPage.header.cartCount).toHaveText('2');
    await checkout.goto();
    const line = checkout.cart.line(product.name);
    await expect(line.quantity).toHaveValue('2');
    await expect(line.lineTotal).toHaveText(money(product.price * 2));
    await expect(checkout.cart.total).toHaveText(money(product.price * 2));
  });

  test('changing a quantity updates the totals', { tag: '@TC-0063' }, async ({ page, api }) => {
    const product = await plainStockItem(api);
    const productPage = new ProductPage(page);
    const checkout = new CheckoutPage(page);
    await productPage.goto(product.id);
    await productPage.addToCart();
    await checkout.goto();

    await checkout.cart.line(product.name).setQuantity(3);

    await expect(checkout.cart.line(product.name).lineTotal).toHaveText(money(product.price * 3));
    await expect(checkout.cart.total).toHaveText(money(product.price * 3));
    await expect(checkout.header.cartCount).toHaveText('3');
  });

  test('removing a product keeps the others', { tag: '@TC-0064' }, async ({ page, api }) => {
    const [kept, removed] = await plainStockPair(api);
    const productPage = new ProductPage(page);
    const checkout = new CheckoutPage(page);
    for (const product of [kept, removed]) {
      await productPage.goto(product.id);
      await productPage.addToCart();
    }
    await checkout.goto();

    await checkout.cart.line(removed.name).remove();

    await expect(checkout.cart.productTitles).toHaveText([kept.name]);
    await expect(checkout.cart.total).toHaveText(money(kept.price));
  });
});
