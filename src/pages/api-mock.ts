import type { Page, Route } from '@playwright/test';
import { env } from '../config/env';

const corsHeaders = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': '*',
};

async function intercept(
  page: Page,
  path: string,
  answer: (route: Route) => Promise<void>,
): Promise<void> {
  await page.route(
    (url) => url.href.startsWith(`${env.apiUrl}${path}`),
    async (route) => {
      if (route.request().method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers: corsHeaders });
      } else {
        await answer(route);
      }
    },
  );
}

export async function failApi(page: Page, path: string): Promise<void> {
  await intercept(page, path, (route) =>
    route.fulfill({ status: 500, headers: corsHeaders, json: { message: 'Server Error' } }),
  );
}

export async function emptyListing(page: Page, path: string): Promise<void> {
  const json = {
    current_page: 1,
    data: [],
    from: null,
    last_page: 1,
    per_page: 9,
    to: null,
    total: 0,
  };
  await intercept(page, path, (route) => route.fulfill({ headers: corsHeaders, json }));
}

export async function holdApi(page: Page, path: string): Promise<() => void> {
  const { promise: released, resolve: release } = Promise.withResolvers<undefined>();
  await intercept(page, path, async (route) => {
    await released;
    await route.continue();
  });
  return () => {
    release(undefined);
  };
}
