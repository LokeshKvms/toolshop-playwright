import { saveSignedInState, type Role } from '../../src/auth/storage-state';
import { env } from '../../src/config/env';
import { test as setup } from '../../src/fixtures';

const roles: Role[] = ['customer', 'admin'];

for (const role of roles) {
  setup(`sign in as ${role}`, async ({ api }) => {
    const token = await api.users.login(env.users[role]).then((r) => r.ok());
    await saveSignedInState(role, new URL(env.baseUrl).origin, token.access_token);
  });
}
