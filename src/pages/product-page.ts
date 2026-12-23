import { expect, type Locator, type Page } from '@playwright/test';
import { Header } from './header';

export class ProductPage {
  readonly header: Header;
  readonly name: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  private readonly quantity: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.name = page.getByTestId('product-name');
    this.price = page.getByTestId('unit-price');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.quantity = page.getByTestId('quantity');
  }

  async goto(id: string): Promise<void> {
    await this.page.goto(`/product/${id}`);
    await expect(this.name).not.toBeEmpty();
  }

  async addToCart(quantity = 1): Promise<void> {
    await this.quantity.fill(String(quantity));
    await this.addToCartButton.click();
    await expect(this.page.getByText('Product added to shopping cart.')).toBeVisible();
  }
}
