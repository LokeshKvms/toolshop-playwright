import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export type Role = 'customer' | 'admin';

const TOKEN_STORAGE_KEY = 'auth-token';

export const storageStatePath: Record<Role, string> = {
  customer: 'playwright/.auth/customer.json',
  admin: 'playwright/.auth/admin.json',
};

export async function saveSignedInState(role: Role, origin: string, token: string): Promise<void> {
  const state = {
    cookies: [],
    origins: [{ origin, localStorage: [{ name: TOKEN_STORAGE_KEY, value: token }] }],
  };
  const path = storageStatePath[role];
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(state, null, 2));
}
