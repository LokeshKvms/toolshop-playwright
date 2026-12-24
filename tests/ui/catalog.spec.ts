import { expect, test } from '../../src/fixtures';
import { first } from '../../src/data/lists';
import { listAll } from '../../src/data/products';
import { HomePage } from '../../src/pages/home-page';

function isOrdered<T>(items: T[], inOrder: (a: T, b: T) => boolean): boolean {
  return items.length > 1 && items.every((item, i) => i === 0 || inOrder(items[i - 1] as T, item));
}

test.describe('browsing the catalog', () => {
  test('search shows the products the API finds', { tag: '@TC-0057' }, async ({ page, api }) => {
    const home = new HomePage(page);
    const { data } = await api.products.search('pliers').then((r) => r.ok());
    await home.goto();

    await home.search('pliers');

    await expect(home.productNames).toHaveText(data.map((p) => p.name));
  });

  test('sorting by price lists the cheapest first', { tag: '@TC-0058' }, async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await home.sortBy('Price (Low - High)');

    await expect.poll(async () => isOrdered(await home.prices(), (a, b) => a <= b)).toBe(true);
  });

  test('sorting by name lists Z to A', { tag: '@TC-0059' }, async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await home.sortBy('Name (Z - A)');

    await expect
      .poll(async () =>
        isOrdered(await home.productNames.allInnerTexts(), (a, b) => a.localeCompare(b) >= 0),
      )
      .toBe(true);
  });

  test(
    'filtering by category shows only that category',
    { tag: '@TC-0060' },
    async ({ page, api }) => {
      const home = new HomePage(page);
      const tree = await api.categories.tree().then((r) => r.ok());
      const pliers = first(
        tree.flatMap((c) => c.sub_categories).filter((c) => c.name === 'Pliers'),
        'Pliers category',
      );
      const inCategory = new Set((await listAll(api, { by_category: pliers.id })).map((p) => p.id));
      await home.goto();

      await home.filterBy('Pliers');

      await expect
        .poll(async () => {
          const ids = await home.productIds();
          return ids.length > 0 && ids.every((id) => inCategory.has(id));
        })
        .toBe(true);
    },
  );

  test('filtering by brand shows only that brand', { tag: '@TC-0061' }, async ({ page, api }) => {
    const home = new HomePage(page);
    const brands = await api.brands.list().then((r) => r.ok());
    const brand = first(
      brands.filter((b) => b.name === 'MightyCraft Hardware'),
      'brand',
    );
    const ofBrand = new Set((await listAll(api, { by_brand: brand.id })).map((p) => p.id));
    await home.goto();

    await home.filterBy('MightyCraft Hardware');

    await expect
      .poll(async () => {
        const ids = await home.productIds();
        return ids.length > 0 && ids.every((id) => ofBrand.has(id));
      })
      .toBe(true);
  });
});
