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

    await products.add();
    await form.fill(details);
    await form.save();

    await expect(form.saved).toBeVisible();
    const created = first(await searchByName(api, details.name), 'created product');
    await adminApi.products.delete(created.id);
    expect(created.price).toBe(details.price);
  });

  test.fail(
    'an admin can change a price without retyping the stock',
    { tag: '@TC-0068', annotation: knownBug(39) },
    async ({ adminPage, api, adminApi }) => {
      const created = await api.products
        .create(buildProduct(await findProduct(api), { stock: 10 }))
        .then((r) => r.ok());
      const products = new AdminProductsPage(adminPage);
      const form = new ProductForm(adminPage);
      try {
        await products.goto();
        await products.search(created.name);

        await products.edit(created.name);
        await expect(form.name).toHaveValue(created.name);
        await expect(form.stock).toHaveValue('10');
        await form.price.fill('42.5');
        await form.save();

        await expect(form.saved).toBeVisible();
        const updated = await api.products.get(created.id).then((r) => r.ok());
        expect(updated.price).toBe(42.5);
      } finally {
        await adminApi.products.delete(created.id);
      }
    },
  );

  test('an admin can delete a product', { tag: '@TC-0069' }, async ({ adminPage, api }) => {
    const created = await api.products
      .create(buildProduct(await findProduct(api)))
      .then((r) => r.ok());
    const products = new AdminProductsPage(adminPage);
    await products.goto();
    await products.search(created.name);

    await products.delete(created.name);

    await expect(products.row(created.name)).toBeHidden();
    await expect(await api.products.get(created.id)).toHaveStatus(404);
  });
});
