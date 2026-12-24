import type { Locator, Page } from '@playwright/test';

export class CartLine {
  readonly quantity: Locator;
  readonly unitPrice: Locator;
  readonly lineTotal: Locator;

  constructor(private readonly row: Locator) {
    this.quantity = row.getByTestId('product-quantity');
    this.unitPrice = row.getByTestId('product-price');
    this.lineTotal = row.getByTestId('line-price');
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantity.fill(String(quantity));
    await this.quantity.blur();
  }

  async remove(): Promise<void> {
    await this.row.locator('a.btn-danger').click();
  }
}

export class CartStep {
  readonly productTitles: Locator;
  readonly total: Locator;

  constructor(private readonly page: Page) {
    this.productTitles = page.getByTestId('product-title');
    this.total = page.getByTestId('cart-total');
  }

  line(name: string): CartLine {
    return new CartLine(
      this.page
        .getByRole('row')
        .filter({ has: this.productTitles.getByText(name, { exact: true }) }),
    );
  }

  async proceed(): Promise<void> {
    await this.page.getByTestId('proceed-1').click();
  }
}
