import type { Locator, Page } from '@playwright/test';

export class InvoicesPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/account/invoices');
  }

  row(invoiceNumber: string): Locator {
    return this.page.getByRole('row').filter({ hasText: invoiceNumber });
  }
}
