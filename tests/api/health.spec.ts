import { z } from 'zod';
import { expect, test } from '../../src/fixtures';

test('status endpoint reports the running app', { tag: '@TC-0052' }, async ({ apiContext }) => {
  const response = await apiContext.get('/status');

  expect(response.status()).toBe(200);
  const status = z
    .object({ version: z.string(), environment: z.string(), app_name: z.string() })
    .parse(await response.json());
  expect(status.app_name).toBe('Toolshop');
});
