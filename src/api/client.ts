import type { APIRequestContext } from '@playwright/test';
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
    const response = await this.request.fetch(path, {
      method,
      headers,
      ...(data === undefined ? {} : { data }),
      ...(query ? { params: toParams(query) } : {}),
    });
    return new ApiResult(response, schema);
  }
}

function toParams(query: object): Record<string, string | number | boolean> {
  return Object.fromEntries(
    Object.entries(query as Record<string, QueryValue>).filter(
      (entry): entry is [string, string | number | boolean] => entry[1] !== undefined,
    ),
  );
}
