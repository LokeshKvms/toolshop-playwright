import type { Toolshop } from '../../src/api/toolshop';
import { buildProduct } from '../../src/data/products';
import { expect, test } from '../../src/fixtures';

async function createProduct(api: Toolshop) {
  const { data } = await api.products.list().then((r) => r.ok());
  const [template] = data;
  if (!template) {
    throw new Error('Catalog is empty');
  }
  return api.products.create(buildProduct(template)).then((r) => r.ok());
}

test.describe.configure({ mode: 'serial' });

test.describe('product deletion', () => {
  test('is allowed for an admin', { tag: '@TC-0049' }, async ({ api, adminApi }) => {
    const product = await createProduct(api);

    const result = await adminApi.products.delete(product.id);

    await expect(result).toHaveStatus(204);
    await expect(await api.products.get(product.id)).toHaveStatus(404);
  });

  test(
    'is forbidden for a customer',
    { tag: '@TC-0050' },
    async ({ api, customerApi, adminApi }) => {
      const product = await createProduct(api);

      try {
        const result = await customerApi.products.delete(product.id);

        await expect(result).toHaveStatus(403);
        await expect(await api.products.get(product.id)).toHaveStatus(200);
      } finally {
        await adminApi.products.delete(product.id);
      }
    },
  );

  test('requires a signed in user', { tag: '@TC-0051' }, async ({ api, adminApi }) => {
    const product = await createProduct(api);

    try {
      await expect(await api.products.delete(product.id)).toHaveStatus(401);
    } finally {
      await adminApi.products.delete(product.id);
    }
  });
});
