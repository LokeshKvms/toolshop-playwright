import { expect, test } from '@playwright/test';

test('products endpoint returns a page of products', async ({ request }) => {
  const response = await request.get('/products');

  expect(response.status()).toBe(200);
  const body = (await response.json()) as { data: unknown[]; total: number };
  expect(body.data.length).toBeGreaterThan(0);
  expect(body.total).toBeGreaterThan(0);
});
