import type { Page, Response } from '@playwright/test';

export function apiResponse(page: Page, path: string): Promise<Response> {
  return page.waitForResponse(
    (response) =>
      response.request().method() !== 'OPTIONS' &&
      new URL(response.url()).pathname.startsWith(path),
  );
}
