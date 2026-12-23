import { validationErrorSchema } from '../../src/api/schemas/common';
import { knownBug } from '../../src/config/links';
import {
  billingFrom,
  buildBilling,
  buildGuestInvoice,
  buildInvoice,
  canPurchase,
  cartWith,
  expectedSubtotal,
  findProduct,
  plainStockItems,
  type CartLine,
} from '../../src/data/checkout';
import { expect, test } from '../../src/fixtures';

async function twoLineCart(api: Parameters<typeof plainStockItems>[0]) {
  const [first, second] = await plainStockItems(api, 2);
  if (!first || !second) {
    throw new Error('Expected two products');
  }
  const lines: CartLine[] = [
    { product: first, quantity: 2 },
    { product: second, quantity: 1 },
  ];
  return { lines, cartId: await cartWith(api, lines) };
}

test.describe('customer checkout', () => {
  test(
    'creates an invoice that matches the cart',
    { tag: '@TC-0040' },
    async ({ customerApi, customerAccount }) => {
      const { lines, cartId } = await twoLineCart(customerApi);

      const result = await customerApi.invoices.create(buildInvoice(cartId));

      await expect(result).toHaveStatus(201);
      const created = await result.body();
      expect(created.user_id).toBe(customerAccount.user.id);
      expect(created.subtotal).toBe(expectedSubtotal(lines));
      expect(created.total).toBe(created.subtotal);

      const invoice = await customerApi.invoices.get(created.id).then((r) => r.ok());
      expect(invoice.status).toBe('AWAITING_FULFILLMENT');
      expect(invoice.payment.payment_method).toBe('cash-on-delivery');
      expect(
        invoice.invoicelines.map((line) => ({ id: line.product_id, quantity: line.quantity })),
      ).toEqual(
        expect.arrayContaining(
          lines.map((line) => ({ id: line.product.id, quantity: line.quantity })),
        ),
      );
      for (const line of invoice.invoicelines) {
        const ordered = lines.find((l) => l.product.id === line.product_id);
        expect(line.unit_price).toBe(ordered?.product.price);
      }
    },
  );

  test(
    'lists the new invoice in the order history',
    { tag: '@TC-0041' },
    async ({ customerApi }) => {
      const { cartId } = await twoLineCart(customerApi);
      const created = await customerApi.invoices.create(buildInvoice(cartId)).then((r) => r.ok());

      const history = await customerApi.invoices.list().then((r) => r.ok());

      expect(history.data.map((invoice) => invoice.id)).toContain(created.id);
    },
  );

  test(
    'keeps invoices private to their owner',
    { tag: '@TC-0042' },
    async ({ customerApi, registerCustomer }) => {
      const { cartId } = await twoLineCart(customerApi);
      const created = await customerApi.invoices.create(buildInvoice(cartId)).then((r) => r.ok());
      const other = await registerCustomer();

      await expect(await other.api.invoices.get(created.id)).toHaveStatus(404);
      const otherHistory = await other.api.invoices.list().then((r) => r.ok());
      expect(otherHistory.data.map((invoice) => invoice.id)).not.toContain(created.id);
    },
  );

  test(
    'accepts an address that matches its postcode',
    { tag: '@TC-0043' },
    async ({ customerApi }) => {
      const { cartId } = await twoLineCart(customerApi);
      const lookup = await customerApi.postcodes.lookup('NL', '3511AB').then((r) => r.ok());

      const result = await customerApi.invoices.create(buildInvoice(cartId, billingFrom(lookup)));

      await expect(result).toHaveStatus(201);
    },
  );

  test(
    'rejects a city that does not match the postcode',
    { tag: '@TC-0044' },
    async ({ customerApi }) => {
      const { cartId } = await twoLineCart(customerApi);
      const lookup = await customerApi.postcodes.lookup('NL', '3511AB').then((r) => r.ok());

      const result = await customerApi.invoices.create(
        buildInvoice(cartId, { ...billingFrom(lookup), billing_city: `${lookup.city} Noord` }),
      );

      await expect(result).toHaveStatus(422);
      const error = await result.error(validationErrorSchema);
      expect(error.billing_country?.[0]).toContain(
        'The city does not belong to the selected country',
      );
    },
  );

  test('requires a payment method and cart', { tag: '@TC-0045' }, async ({ customerApi }) => {
    const result = await customerApi.invoices.create({
      ...buildBilling(),
      payment_details: {},
    } as never);

    await expect(result).toHaveStatus(422);
    const error = await result.error(validationErrorSchema);
    expect(Object.keys(error)).toEqual(expect.arrayContaining(['cart_id', 'payment_method']));
  });

  test('rejects an unsupported payment method', { tag: '@TC-0046' }, async ({ customerApi }) => {
    const { cartId } = await twoLineCart(customerApi);

    const result = await customerApi.invoices.create(
      buildInvoice(cartId, { payment_method: 'crypto' as never }),
    );

    await expect(result).toHaveStatus(422);
    expect(Object.keys(await result.error(validationErrorSchema))).toContain('payment_method');
  });

  test('requires a signed in customer', { tag: '@TC-0047' }, async ({ api }) => {
    const { cartId } = await twoLineCart(api);

    const result = await api.invoices.create(buildInvoice(cartId));

    await expect(result).toHaveStatus(401);
  });
});

test.fail(
  'rejects an out-of-stock product',
  { tag: '@TC-0053', annotation: knownBug(1) },
  async ({ customerApi }) => {
    const product = await findProduct(customerApi, (p) => !p.in_stock);

    const purchased = await canPurchase(customerApi, product);

    expect(purchased).toBe(false);
  },
);

test.describe('guest checkout', () => {
  test('creates an invoice without a customer', { tag: '@TC-0048' }, async ({ api }) => {
    const { lines, cartId } = await twoLineCart(api);

    const result = await api.invoices.createAsGuest(buildGuestInvoice(cartId));

    await expect(result).toHaveStatus(201);
    const created = await result.body();
    expect(created.user_id).toBeNull();
    expect(created.subtotal).toBe(expectedSubtotal(lines));
  });
});
