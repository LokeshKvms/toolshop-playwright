import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export const env = {
  baseUrl: process.env.BASE_URL ?? 'http://localhost:4200',
  apiUrl: process.env.API_URL ?? 'http://localhost:8091',
  isCi: Boolean(process.env.CI),
} as const;
