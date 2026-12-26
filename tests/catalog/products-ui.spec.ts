import { faker } from '@faker-js/faker';
import type { Product } from '../../src/api/schemas/catalog';
import type { Toolshop } from '../../src/api/toolshop';
import { findProduct } from '../../src/data/checkout';
import { first } from '../../src/data/lists';
import { buildProduct, productName } from '../../src/data/products';
import { knownBug } from '../../src/config/links';
import { expect, test } from '../../src/fixtures';
import { ProductForm, type ProductDetails } from '../../src/pages/admin/product-form';
import { AdminProductsPage } from '../../src/pages/admin/products-page';

test.describe.configure({ mode: 'serial' });

function detailsLike(template: Product): ProductDetails {
  return {
    name: productName(),
    description: faker.commerce.productDescription(),
    stock: 10,
    price: Number(faker.commerce.price({ min: 1, max: 99 })),
    brand: template.brand.name,
    category: template.category.name,
    image: template.product_image.title,
  };
}

async function createProduct(api: Toolshop) {
  const template = await findProduct(api);
  return api.products.create(buildProduct(template, { stock: 10 })).then((r) => r.ok());
}

async function searchByName(api: Toolshop, name: string) {
  const { data } = await api.products.search(name).then((r) => r.ok());
  return data.filter((p) => p.name === name);
}

test.describe('admin product management', () => {
  test('an admin can add a product', { tag: '@TC-0067' }, async ({ adminPage, api, adminApi }) => {
    const details = detailsLike(await findProduct(api));
    const products = new AdminProductsPage(adminPage);
    const form = new ProductForm(adminPage);
    await products.goto();

    try {
      await products.add();
      await form.fill(details);
      await form.save();

      await expect(form.saved).toBeVisible();
      const created = first(await searchByName(api, details.name), 'created product');
      expect(created.price).toBe(details.price);
    } finally {
      for (const { id } of await searchByName(api, details.name)) {
        await adminApi.products.delete(id);
      }
    }
  });

  test('an admin can edit a product', { tag: '@TC-0071' }, async ({ adminPage, api, adminApi }) => {
    const created = await createProduct(api);
    const details = detailsLike(await findProduct(api));
    const products = new AdminProductsPage(adminPage);
    const form = new ProductForm(adminPage);

    try {
      await products.goto();
      await products.search(created.name);
      await products.edit(created.name);
      await expect(form.name).toHaveValue(created.name);
      await form.fill(details);
      await form.save();

      await expect(form.saved).toBeVisible();
      const updated = await api.products.get(created.id).then((r) => r.ok());
      expect(updated).toMatchObject({ name: details.name, price: details.price });
    } finally {
      await adminApi.products.delete(created.id);
    }
  });

  test.fail(
    'the product edit form shows the current stock',
    { tag: '@TC-0068', annotation: knownBug(39) },
    async ({ adminPage, api, adminApi }) => {
      const created = await createProduct(api);
      const products = new AdminProductsPage(adminPage);
      const form = new ProductForm(adminPage);

      try {
        await products.goto();
        await products.search(created.name);
        await products.edit(created.name);
        await expect(form.name).toHaveValue(created.name);

        await expect(form.stock).toHaveValue('10');
      } finally {
        await adminApi.products.delete(created.id);
      }
    },
  );

  test(
    'an admin can delete a product',
    { tag: '@TC-0069' },
    async ({ adminPage, api, adminApi }) => {
      const created = await createProduct(api);
      const products = new AdminProductsPage(adminPage);

      try {
        await products.goto();
        await products.search(created.name);

        await products.delete(created.name);

        await expect(products.row(created.name)).toBeHidden();
        await expect(await api.products.get(created.id)).toHaveStatus(404);
      } finally {
        await adminApi.products.delete(created.id);
      }
    },
  );
});
