import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

const visualProject = {
  name: 'visual',
  testDir: './tests/visual',
  use: {
    ...devices['Desktop Chrome'],
    launchOptions: {
      args: ['--host-resolver-rules=MAP localhost:4200 ui:4200,MAP localhost:8091 web:80'],
    },
  },
};

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCi,
  retries: env.isCi ? 2 : 0,
  ...(env.isCi ? { workers: 2 } : {}),
  reporter: [['list'], ['allure-playwright', { reportAnnotations: false }]],
  use: {
    baseURL: env.baseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    testIdAttribute: 'data-test',
  },
  projects: [
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /.*\.setup\.ts/,
      teardown: 'catalog',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'api',
      testDir: './tests/api',
      dependencies: ['setup'],
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'catalog',
      testDir: './tests/catalog',
      fullyParallel: false,
      workers: 1,
      use: { ...devices['Desktop Chrome'] },
    },
    ...(env.visual ? [visualProject] : []),
  ],
});
