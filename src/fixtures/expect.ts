import { expect as baseExpect } from '@playwright/test';
import type { ApiResult } from '../api/result';

const BODY_PREVIEW_LENGTH = 1000;

export const expect = baseExpect.extend({
  async toHaveStatus(result: ApiResult<unknown>, expected: number) {
    const actual = result.status;
    const pass = actual === expected;
    const body = pass ? '' : (await result.response.text()).slice(0, BODY_PREVIEW_LENGTH);
    const request = result.response.url();
    return {
      pass,
      name: 'toHaveStatus',
      expected,
      actual,
      message: () =>
        [
          this.utils.matcherHint('toHaveStatus', undefined, undefined, { isNot: this.isNot }),
          '',
          `Request: ${request}`,
          `Expected status: ${this.isNot ? 'not ' : ''}${String(expected)}`,
          `Received status: ${String(actual)}`,
          ...(body ? [`Body: ${body}`] : []),
        ].join('\n'),
    };
  },
});
