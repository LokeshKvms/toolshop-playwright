import type { CategoryNode } from '../../src/api/schemas/catalog';
import { expect, test } from '../../src/fixtures';

function flatten(nodes: CategoryNode[]): CategoryNode[] {
  return nodes.flatMap((node) => [node, ...flatten(node.sub_categories)]);
}

test('brands have unique slugs', { tag: '@TC-0024' }, async ({ api }) => {
  const brands = await api.brands.list().then((r) => r.ok());

  expect(brands.length).toBeGreaterThan(0);
  expect(new Set(brands.map((b) => b.slug)).size).toBe(brands.length);
});

test('category tree links every child to its parent', { tag: '@TC-0025' }, async ({ api }) => {
  const roots = await api.categories.tree().then((r) => r.ok());

  expect(roots.length).toBeGreaterThan(0);
  expect(roots.every((root) => root.parent_id === null)).toBe(true);
  for (const node of flatten(roots)) {
    for (const child of node.sub_categories) {
      expect(child.parent_id).toBe(node.id);
    }
  }
});

test('every listed product belongs to a known category', { tag: '@TC-0026' }, async ({ api }) => {
  const categoryIds = new Set(
    flatten(await api.categories.tree().then((r) => r.ok())).map((c) => c.id),
  );
  const { data } = await api.products.list().then((r) => r.ok());

  for (const product of data) {
    expect(categoryIds).toContain(product.category.id);
  }
});
