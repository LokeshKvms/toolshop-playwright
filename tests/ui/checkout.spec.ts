import { faker } from '@faker-js/faker';
import type { Page } from '@playwright/test';
import type { Product } from '../../src/api/schemas/catalog';
import { plainStockItem } from '../../src/data/checkout';
import { uniqueEmail } from '../../src/data/users';
import { expect, test } from '../../src/fixtures';
import type { PostcodeAddress } from '../../src/pages/checkout/address-step';
import { CheckoutPage } from '../../src/pages/checkout/checkout-page';
import { InvoicesPage } from '../../src/pages/invoices-page';
import { money } from '../../src/pages/money';
import { ProductPage } from '../../src/pages/product-page';

const address: PostcodeAddress = { countryCode: 'NL', postcode: '3511AB', houseNumber: '12' };

async function cartWith(page: Page, product: Product, quantity: number): Promise<CheckoutPage> {
  const productPage = new ProductPage(page);
  await productPage.goto(product.id);
  await productPage.addToCart(quantity);
  const checkout = new CheckoutPage(page);
  await checkout.goto();
  return checkout;
}

test('a guest can place an order', { tag: '@TC-0065' }, async ({ page, api }) => {
  const product = await plainStockItem(api);
  const checkout = await cartWith(page, product, 1);

  await checkout.cart.proceed();
  await checkout.signIn.continueAsGuest({
    email: uniqueEmail(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
  });
  await checkout.address.fillByPostcode(address);
  await checkout.address.proceed();
  const invoiceNumber = await checkout.payment.payWith('cash-on-delivery');

  expect(invoiceNumber).toMatch(/^INV-\d+$/);
  await expect(checkout.header.cartCount).toBeHidden();
});

test(
  'a customer order appears in their invoices',
  { tag: '@TC-0066' },
  async ({ customerPage, customerApi, api }) => {
    const product = await plainStockItem(api);
    const checkout = await cartWith(customerPage, product, 2);

    await checkout.cart.proceed();
    await checkout.signIn.continueSignedIn();
    await checkout.address.fillByPostcode(address);
    await checkout.address.proceed();
    const invoiceNumber = await checkout.payment.payWith('cash-on-delivery');

    const invoices = new InvoicesPage(customerPage);
    await invoices.goto();
    await expect(invoices.row(invoiceNumber)).toContainText(money(product.price * 2));
    const history = await customerApi.invoices.list().then((r) => r.ok());
    expect(history.data.map((invoice) => invoice.invoice_number)).toContain(invoiceNumber);
  },
);
