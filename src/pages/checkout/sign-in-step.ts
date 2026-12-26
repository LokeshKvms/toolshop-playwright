import type { Page } from '@playwright/test';

export interface Guest {
  email: string;
  firstName: string;
  lastName: string;
}

export class SignInStep {
  constructor(private readonly page: Page) {}

  async continueAsGuest(guest: Guest): Promise<void> {
    await this.page.getByRole('tab', { name: 'Continue as Guest' }).click();
    await this.page.getByTestId('guest-email').fill(guest.email);
    await this.page.getByTestId('guest-first-name').fill(guest.firstName);
    await this.page.getByTestId('guest-last-name').fill(guest.lastName);
    await this.page.getByTestId('guest-submit').click();
    await this.page.getByTestId('proceed-2-guest').click();
  }

  async continueSignedIn(): Promise<void> {
    await this.page.getByTestId('proceed-2').click();
  }
}
