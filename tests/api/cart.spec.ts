import { messageSchema, wrappedValidationErrorSchema } from '../../src/api/schemas/common';
import { plainStockItems } from '../../src/data/checkout';
import { expect, test } from '../../src/fixtures';

test.describe('cart', () => {
  test('starts empty', { tag: '@TC-0014' }, async ({ api }) => {
    const { id } = await api.carts.create().then((r) => r.ok());

    const cart = await api.carts.get(id).then((r) => r.ok());

    expect(cart.id).toBe(id);
    expect(cart.cart_items).toEqual([]);
  });

  test('holds an added product with its quantity', { tag: '@TC-0015' }, async ({ api }) => {
    const [product] = await plainStockItems(api, 1);
    const { id } = await api.carts.create().then((r) => r.ok());

    await api.carts.addItem(id, product?.id ?? '', 2).then((r) => r.ok());

    const cart = await api.carts.get(id).then((r) => r.ok());
    expect(cart.cart_items).toHaveLength(1);
    expect(cart.cart_items[0]).toMatchObject({ product_id: product?.id, quantity: 2 });
  });

  test(
    'adding the same product again increases its quantity',
    { tag: '@TC-0016' },
    async ({ api }) => {
      const [product] = await plainStockItems(api, 1);
      const { id } = await api.carts.create().then((r) => r.ok());

      await api.carts.addItem(id, product?.id ?? '', 2).then((r) => r.ok());
      await api.carts.addItem(id, product?.id ?? '', 3).then((r) => r.ok());

      const cart = await api.carts.get(id).then((r) => r.ok());
      expect(cart.cart_items).toHaveLength(1);
      expect(cart.cart_items[0]?.quantity).toBe(5);
    },
  );

  test('updates the quantity of a product', { tag: '@TC-0017' }, async ({ api }) => {
    const [product] = await plainStockItems(api, 1);
    const { id } = await api.carts.create().then((r) => r.ok());
    await api.carts.addItem(id, product?.id ?? '', 1).then((r) => r.ok());

    await api.carts.updateQuantity(id, product?.id ?? '', 7).then((r) => r.ok());

    const cart = await api.carts.get(id).then((r) => r.ok());
    expect(cart.cart_items[0]?.quantity).toBe(7);
  });

  test('removes a product', { tag: '@TC-0018' }, async ({ api }) => {
    const [kept, removed] = await plainStockItems(api, 2);
    const { id } = await api.carts.create().then((r) => r.ok());
    await api.carts.addItem(id, kept?.id ?? '', 1).then((r) => r.ok());
    await api.carts.addItem(id, removed?.id ?? '', 1).then((r) => r.ok());

    const result = await api.carts.removeItem(id, removed?.id ?? '');

    await expect(result).toHaveStatus(204);
    const cart = await api.carts.get(id).then((r) => r.ok());
    expect(cart.cart_items.map((item) => item.product_id)).toEqual([kept?.id]);
  });

  test('can be deleted', { tag: '@TC-0019' }, async ({ api }) => {
    const { id } = await api.carts.create().then((r) => r.ok());

    await expect(await api.carts.delete(id)).toHaveStatus(204);

    await expect(await api.carts.get(id)).toHaveStatus(404);
  });

  test('unknown cart returns 404', { tag: '@TC-0020' }, async ({ api }) => {
    const result = await api.carts.get('01UNKNOWNCART0000000000000');

    await expect(result).toHaveStatus(404);
    expect(await result.error(messageSchema)).toEqual({ message: 'Requested item not found' });
  });

  for (const quantity of [0, -1, 100]) {
    test(`rejects quantity ${String(quantity)}`, { tag: '@TC-0021' }, async ({ api }) => {
      const [product] = await plainStockItems(api, 1);
      const { id } = await api.carts.create().then((r) => r.ok());

      const result = await api.carts.addItem(id, product?.id ?? '', quantity);

      await expect(result).toHaveStatus(422);
      expect(Object.keys((await result.error(wrappedValidationErrorSchema)).errors)).toEqual([
        'quantity',
      ]);
    });
  }

  test('rejects an unknown product', { tag: '@TC-0022' }, async ({ api }) => {
    const { id } = await api.carts.create().then((r) => r.ok());

    const result = await api.carts.addItem(id, '01UNKNOWNPRODUCT0000000000', 1);

    await expect(result).toHaveStatus(422);
    expect(Object.keys((await result.error(wrappedValidationErrorSchema)).errors)).toEqual([
      'product_id',
    ]);
  });

  test('allows only one Thor Hammer', { tag: '@TC-0023' }, async ({ api }) => {
    const { data } = await api.products.search('Thor Hammer').then((r) => r.ok());
    const hammer = data.find((p) => p.name === 'Thor Hammer');
    expect(hammer).toBeDefined();
    const { id } = await api.carts.create().then((r) => r.ok());
    await api.carts.addItem(id, hammer?.id ?? '', 1).then((r) => r.ok());

    const result = await api.carts.addItem(id, hammer?.id ?? '', 1);

    await expect(result).toHaveStatus(400);
    expect(await result.error(messageSchema)).toEqual({
      message: 'You can only have one Thor Hammer in the cart.',
    });
  });
});
