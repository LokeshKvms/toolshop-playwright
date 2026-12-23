import { validationErrorSchema } from '../../src/api/schemas/common';
import { randomUUID } from 'node:crypto';
import { knownBug } from '../../src/config/links';
import { buildUser } from '../../src/data/users';
import { expect, test } from '../../src/fixtures';

test.describe('registration', () => {
  test('creates a customer with the submitted details', { tag: '@TC-0001' }, async ({ api }) => {
    const newUser = buildUser();

    const result = await api.users.register(newUser);

    await expect(result).toHaveStatus(201);
    const user = await result.body();
    expect(user).toMatchObject({
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      email: newUser.email,
      address: { city: newUser.address.city, country: newUser.address.country },
    });
    expect(user).not.toHaveProperty('password');
  });

  test(
    'rejects an email that is already registered',
    { tag: '@TC-0002' },
    async ({ api, customerAccount }) => {
      const result = await api.users.register(buildUser({ email: customerAccount.email }));

      await expect(result).toHaveStatus(409);
      const error = await result.error(validationErrorSchema);
      expect(error.email).toEqual(['A customer with this email address already exists.']);
    },
  );

  test('lists every missing required field', { tag: '@TC-0003' }, async ({ api }) => {
    const { email } = buildUser();

    const result = await api.users.register({ email } as never);

    await expect(result).toHaveStatus(422);
    const error = await result.error(validationErrorSchema);
    expect(Object.keys(error).sort()).toEqual(['first_name', 'last_name', 'password']);
  });

  for (const [rule, password] of [
    ['too short', 'Aa1!'],
    ['no symbols', 'Abcdefgh1234'],
    ['no numbers', 'Abcdefgh!!!!'],
    ['single case', 'abcdefgh123!'],
  ] as const) {
    test(`rejects a weak password: ${rule}`, { tag: '@TC-0004' }, async ({ api }) => {
      const result = await api.users.register(buildUser({ password }));

      await expect(result).toHaveStatus(422);
      const error = await result.error(validationErrorSchema);
      expect(error.password?.length).toBeGreaterThan(0);
    });
  }

  test.fail(
    'rejects an invalid email address',
    { tag: '@TC-0054', annotation: knownBug(2) },
    async ({ api }) => {
      const result = await api.users.register(buildUser({ email: `not-an-email-${randomUUID()}` }));

      await expect(result).toHaveStatus(422);
    },
  );

  test('rejects a customer younger than 18', { tag: '@TC-0005' }, async ({ api }) => {
    const sixteenYearsAgo = new Date();
    sixteenYearsAgo.setFullYear(sixteenYearsAgo.getFullYear() - 16);

    const result = await api.users.register(
      buildUser({ dob: sixteenYearsAgo.toISOString().slice(0, 10) }),
    );

    await expect(result).toHaveStatus(422);
    expect(Object.keys(await result.error(validationErrorSchema))).toEqual(['dob']);
  });
});

test.describe('login', () => {
  test(
    'returns a bearer token for valid credentials',
    { tag: '@TC-0006' },
    async ({ api, customerAccount }) => {
      const result = await api.users.login(customerAccount);

      await expect(result).toHaveStatus(200);
      const token = await result.body();
      expect(token.token_type).toBe('bearer');
      expect(token.expires_in).toBeGreaterThan(0);
    },
  );

  test('rejects a wrong password', { tag: '@TC-0007' }, async ({ api, customerAccount }) => {
    const result = await api.users.login({ ...customerAccount, password: 'Wrong-Pass-123!' });

    await expect(result).toHaveStatus(401);
    expect(await result.json()).toEqual({ error: 'Unauthorized' });
  });

  test('rejects an unknown email', { tag: '@TC-0008' }, async ({ api }) => {
    const result = await api.users.login({ email: buildUser().email, password: 'Any-Pass-123!' });

    await expect(result).toHaveStatus(401);
  });
});

test.describe('profile', () => {
  test(
    'returns the signed in customer',
    { tag: '@TC-0009' },
    async ({ customerApi, customerAccount }) => {
      const me = await customerApi.users.me().then((r) => r.ok());

      expect(me.id).toBe(customerAccount.user.id);
      expect(me.email).toBe(customerAccount.email);
      expect(me.totp_enabled).toBe(false);
    },
  );

  test('requires a token', { tag: '@TC-0010' }, async ({ api }) => {
    const result = await api.users.me();

    await expect(result).toHaveStatus(401);
  });

  test(
    'stops accepting a token after logout',
    { tag: '@TC-0011' },
    async ({ api, apiContext, customerAccount }) => {
      const { access_token } = await api.users.login(customerAccount).then((r) => r.ok());
      const headers = { Authorization: `Bearer ${access_token}`, Accept: 'application/json' };

      expect((await apiContext.get('/users/logout', { headers })).status()).toBe(200);

      expect((await apiContext.get('/users/me', { headers })).status()).toBe(401);
    },
  );
});
