import { expect, type Page } from '@playwright/test';

export type PaymentMethod = 'bank-transfer' | 'cash-on-delivery';

export class PaymentStep {
  constructor(private readonly page: Page) {}

  async payWith(method: PaymentMethod): Promise<string> {
    const confirm = this.page.getByTestId('finish');
    await this.page.getByTestId('payment-method').selectOption(method);
    await confirm.click();
    await expect(this.page.getByTestId('payment-success-message')).toBeVisible();
    await confirm.click();
    const confirmation = this.page.locator('#order-confirmation');
    await expect(confirmation).toContainText('Your invoice number is');
    const invoiceNumber = /INV-\d+/.exec(await confirmation.innerText())?.[0];
    if (!invoiceNumber) {
      throw new Error('Order confirmation has no invoice number');
    }
    return invoiceNumber;
  }
}
