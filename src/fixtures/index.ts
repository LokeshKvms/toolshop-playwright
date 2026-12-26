import {
  test as base,
  type APIRequestContext,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import * as allure from 'allure-js-commons';
import { UsersClient } from '../api/clients/users';
import type { Credentials, RegisteredUser } from '../api/schemas/user';
import { Session } from '../api/session';
import { Toolshop } from '../api/toolshop';
import { caseIdFromTag, readCases } from '../cases';
import { env } from '../config/env';
import { caseUrl } from '../config/links';
import { buildUser } from '../data/users';

export interface Account extends Credentials {
  user: RegisteredUser;
}

interface WorkerFixtures {
  apiContext: APIRequestContext;
  customerAccount: Account;
  customerSession: Session;
  adminSession: Session;
}

interface TestFixtures {
  caseLink: undefined;
  api: Toolshop;
  customerApi: Toolshop;
  adminApi: Toolshop;
  registerCustomer: () => Promise<{ account: Account; api: Toolshop }>;
  customerPage: Page;
  adminPage: Page;
}

const TOKEN_STORAGE_KEY = 'auth-token';

async function signIn(context: BrowserContext, session: Session): Promise<void> {
  const token = await session.accessToken();
  await context.addInitScript(
    ([key, value]) => {
      window.localStorage.setItem(key, value);
    },
    [TOKEN_STORAGE_KEY, token] as const,
  );
}

const casesById = new Map(readCases().map((c) => [c.id, c]));

export const test = base.extend<TestFixtures, WorkerFixtures>({
  caseLink: [
    async ({}, use, testInfo) => {
      for (const tag of testInfo.tags) {
        const testCase = casesById.get(caseIdFromTag(tag) ?? '');
        if (testCase) {
          await allure.tms(caseUrl(testCase.file), testCase.id);
          await allure.feature(testCase.area);
        }
      }
      await use(undefined);
    },
    { auto: true },
  ],

  apiContext: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({ baseURL: env.apiUrl });
      await use(context);
      await context.dispose();
    },
    { scope: 'worker' },
  ],

  customerAccount: [
    async ({ apiContext }, use) => {
      const newUser = buildUser();
      const user = await new UsersClient(apiContext).register(newUser).then((r) => r.ok());
      await use({ email: newUser.email, password: newUser.password, user });
    },
    { scope: 'worker' },
  ],

  customerSession: [
    async ({ apiContext, customerAccount }, use) => {
      await use(new Session(new UsersClient(apiContext), customerAccount));
    },
    { scope: 'worker' },
  ],

  adminSession: [
    async ({ apiContext }, use) => {
      await use(new Session(new UsersClient(apiContext), env.users.admin));
    },
    { scope: 'worker' },
  ],

  api: async ({ apiContext }, use) => {
    await use(new Toolshop(apiContext));
  },

  customerApi: async ({ apiContext, customerSession }, use) => {
    await use(new Toolshop(apiContext, customerSession.accessToken));
  },

  adminApi: async ({ apiContext, adminSession }, use) => {
    await use(new Toolshop(apiContext, adminSession.accessToken));
  },

  customerPage: async ({ context, page, customerSession }, use) => {
    await signIn(context, customerSession);
    await use(page);
  },

  adminPage: async ({ context, page, adminSession }, use) => {
    await signIn(context, adminSession);
    await use(page);
  },

  registerCustomer: async ({ apiContext }, use) => {
    await use(async () => {
      const newUser = buildUser();
      const user = await new UsersClient(apiContext).register(newUser).then((r) => r.ok());
      const account = { email: newUser.email, password: newUser.password, user };
      const session = new Session(new UsersClient(apiContext), account);
      return { account, api: new Toolshop(apiContext, session.accessToken) };
    });
  },
});

export { expect } from './expect';
