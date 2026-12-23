import { z } from 'zod';
import { productPageSchema, productSchema } from '../../src/api/schemas/catalog';
import { messageSchema } from '../../src/api/schemas/common';
import { knownBug } from '../../src/config/links';
import { expect, test } from '../../src/fixtures';

test.describe('product listing', () => {
  test('returns the first page of the catalog', { tag: '@TC-0027' }, async ({ api }) => {
    const page = await api.products.list().then((r) => r.ok());

    expect(page.current_page).toBe(1);
    expect(page.data.length).toBeGreaterThan(0);
    expect(page.data.length).toBeLessThanOrEqual(page.per_page);
    expect(page.last_page).toBe(Math.ceil(page.total / page.per_page));
  });

  test('pages do not repeat products', { tag: '@TC-0028' }, async ({ api }) => {
    const first = await api.products.list({ page: 1 }).then((r) => r.ok());
    const second = await api.products.list({ page: 2 }).then((r) => r.ok());

    const firstIds = new Set(first.data.map((p) => p.id));
    expect(second.data.some((p) => firstIds.has(p.id))).toBe(false);
  });

  test('filters by category', { tag: '@TC-0029' }, async ({ api }) => {
    const { data } = await api.products.list().then((r) => r.ok());
    const category = data[0]?.category;
    expect(category).toBeDefined();

    const filtered = await api.products
      .list({ by_category: category?.id ?? '' })
      .then((r) => r.ok());

    expect(filtered.total).toBeGreaterThan(0);
    expect(filtered.data.every((p) => p.category.id === category?.id)).toBe(true);
  });

  test('filters by brand', { tag: '@TC-0030' }, async ({ api }) => {
    const [brand] = await api.brands.list().then((r) => r.ok());
    expect(brand).toBeDefined();

    const filtered = await api.products.list({ by_brand: brand?.id ?? '' }).then((r) => r.ok());

    expect(filtered.total).toBeGreaterThan(0);
    expect(filtered.data.every((p) => p.brand.id === brand?.id)).toBe(true);
  });

  for (const direction of ['asc', 'desc'] as const) {
    test(`sorts by price ${direction}`, { tag: '@TC-0031' }, async ({ api }) => {
      const { data } = await api.products.list({ sort: `price,${direction}` }).then((r) => r.ok());

      const prices = data.map((p) => p.price);
      const sorted = [...prices].sort((a, b) => (direction === 'asc' ? a - b : b - a));
      expect(prices).toEqual(sorted);
    });
  }

  test('sorts by name ascending', { tag: '@TC-0032' }, async ({ api }) => {
    const { data } = await api.products.list({ sort: 'name,asc' }).then((r) => r.ok());

    const names = data.map((p) => p.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('filters by price range', { tag: '@TC-0033' }, async ({ api }) => {
    const { data, total } = await api.products.list({ between: 'price,10,20' }).then((r) => r.ok());

    expect(total).toBeGreaterThan(0);
    for (const product of data) {
      expect(product.price).toBeGreaterThanOrEqual(10);
      expect(product.price).toBeLessThanOrEqual(20);
    }
  });
});

test.describe('product search', () => {
  test('matches product names case-insensitively', { tag: '@TC-0034' }, async ({ api }) => {
    const { data, total } = await api.products.search('PLIERS').then((r) => r.ok());

    expect(total).toBeGreaterThan(0);
    expect(data.every((p) => p.name.toLowerCase().includes('pliers'))).toBe(true);
  });

  test('returns an empty page when nothing matches', { tag: '@TC-0035' }, async ({ api }) => {
    const page = await api.products.search('no-such-tool-xyz').then((r) => r.ok());

    expect(page.total).toBe(0);
    expect(page.data).toEqual([]);
  });
});

test.fail(
  'search and related results use the listing product shape',
  { tag: '@TC-0055', annotation: knownBug(3) },
  async ({ api }) => {
    const { data } = await api.products.list().then((r) => r.ok());
    const product = data[0];
    expect(product).toBeDefined();

    const search = await (await api.products.search(product?.name ?? '')).json();
    const related = await (await api.products.related(product?.id ?? '')).json();

    expect(productPageSchema.safeParse(search).success).toBe(true);
    expect(z.array(productSchema).safeParse(related).success).toBe(true);
  },
);

test.describe('product details', () => {
  test('match the listing and include specs', { tag: '@TC-0036' }, async ({ api }) => {
    const { data } = await api.products.list().then((r) => r.ok());
    const listed = data[0];
    expect(listed).toBeDefined();

    const detail = await api.products.get(listed?.id ?? '').then((r) => r.ok());

    expect(detail).toMatchObject({
      id: listed?.id,
      name: listed?.name,
      price: listed?.price,
      brand: listed?.brand,
    });
    expect(detail.specs.length).toBeGreaterThan(0);
    expect(detail.specs.every((spec) => spec.product_id === detail.id)).toBe(true);
  });

  test(
    'related products are from the same category and exclude the product',
    { tag: '@TC-0037' },
    async ({ api }) => {
      const { data } = await api.products.list().then((r) => r.ok());
      const product = data[0];
      expect(product).toBeDefined();

      const related = await api.products.related(product?.id ?? '').then((r) => r.ok());

      expect(related.length).toBeGreaterThan(0);
      expect(related.map((p) => p.id)).not.toContain(product?.id);
      expect(related.every((p) => p.category.id === product?.category.id)).toBe(true);
    },
  );

  test('unknown product returns 404', { tag: '@TC-0038' }, async ({ api }) => {
    const result = await api.products.get('01UNKNOWNPRODUCT0000000000');

    await expect(result).toHaveStatus(404);
    expect(await result.error(messageSchema)).toEqual({ message: 'Requested item not found' });
  });
});
