import { expect, test } from '../../src/fixtures';
import { Header } from '../../src/pages/header';

test(
  'a customer page opens signed in as that customer',
  { tag: '@TC-0012' },
  async ({ customerPage, customerAccount }) => {
    await customerPage.goto('/account');

    await expect(customerPage.getByTestId('page-title')).toHaveText('My account');
    await expect(new Header(customerPage).userMenu).toContainText(
      `${customerAccount.user.first_name} ${customerAccount.user.last_name}`,
    );
  },
);

test('an admin page opens the admin dashboard', { tag: '@TC-0013' }, async ({ adminPage }) => {
  await adminPage.goto('/admin/dashboard');

  await expect(adminPage.getByTestId('page-title')).toHaveText('Sales over the years');
});
