import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.`);
  }
  return value;
}

export const env = {
  baseUrl: process.env.BASE_URL ?? 'http://localhost:4200',
  apiUrl: process.env.API_URL ?? 'http://localhost:8091',
  isCi: Boolean(process.env.CI),
  users: {
    admin: { email: required('ADMIN_EMAIL'), password: required('ADMIN_PASSWORD') },
    customer: { email: required('CUSTOMER_EMAIL'), password: required('CUSTOMER_PASSWORD') },
  },
} as const;
