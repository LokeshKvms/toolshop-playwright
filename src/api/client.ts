import { test, type APIRequestContext } from '@playwright/test';
import type { z } from 'zod';
import { ApiResult } from './result';

export type TokenSource = () => Promise<string>;

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type QueryValue = string | number | boolean | undefined;

interface SendOptions<T> {
  schema: z.ZodType<T>;
  data?: unknown;
  query?: object;
}

export abstract class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token?: TokenSource,
  ) {}

  protected async send<T>(
    method: Method,
    path: string,
    { schema, data, query }: SendOptions<T>,
  ): Promise<ApiResult<T>> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (this.token) {
      headers.Authorization = `Bearer ${await this.token()}`;
    }
    const response = await test.step(`${method} ${path}`, async () => {
      if (query) {
        await test.info().attach('Query', json(JSON.stringify(query)));
      }
      if (data !== undefined) {
        await test.info().attach('Request', json(JSON.stringify(data)));
      }
      const received = await this.request.fetch(path, {
        method,
        headers,
        ...(data === undefined ? {} : { data }),
        ...(query ? { params: toParams(query) } : {}),
      });
      await test
        .info()
        .attach(`Response ${String(received.status())}`, json(await received.text()));
      return received;
    });
    return new ApiResult(response, schema);
  }
}

function json(body: string) {
  return { body, contentType: 'application/json' };
}

function toParams(query: object): Record<string, string | number | boolean> {
  return Object.fromEntries(
    Object.entries(query as Record<string, QueryValue>).filter(
      (entry): entry is [string, string | number | boolean] => entry[1] !== undefined,
    ),
  );
}
