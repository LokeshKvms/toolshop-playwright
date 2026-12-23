import type { APIResponse } from '@playwright/test';
import type { z } from 'zod';

export class ApiResult<T> {
  constructor(
    readonly response: APIResponse,
    private readonly schema: z.ZodType<T>,
  ) {}

  get status(): number {
    return this.response.status();
  }

  async json(): Promise<unknown> {
    const text = await this.response.text();
    return text === '' ? undefined : (JSON.parse(text) as unknown);
  }

  async body(): Promise<T> {
    return this.schema.parse(await this.json());
  }

  async error<E>(schema: z.ZodType<E>): Promise<E> {
    return schema.parse(await this.json());
  }

  async ok(): Promise<T> {
    if (!this.response.ok()) {
      throw new Error(
        `${this.response.url()} returned ${String(this.status)}: ${await this.response.text()}`,
      );
    }
    return this.body();
  }
}
