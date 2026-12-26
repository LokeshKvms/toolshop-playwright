import type { Locator, Page } from '@playwright/test';

export interface ProductDetails {
  name: string;
  description: string;
  stock: number;
  price: number;
  brand: string;
  category: string;
  image: string;
}

export class ProductForm {
  readonly name: Locator;
  private readonly price: Locator;
  readonly stock: Locator;
  readonly saved: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('name');
    this.price = page.getByTestId('price');
    this.stock = page.getByTestId('stock');
    this.saved = page.getByRole('alert').filter({ hasText: 'Product saved!' });
  }

  async fill(details: ProductDetails): Promise<void> {
    await this.name.fill(details.name);
    await this.page.getByTestId('description').fill(details.description);
    await this.stock.fill(String(details.stock));
    await this.price.fill(String(details.price));
    await this.page.getByTestId('brand-id').selectOption({ label: details.brand });
    await this.page.getByTestId('category-id').selectOption({ label: details.category });
    await this.page.getByTestId('product-image-id').selectOption({ label: details.image });
  }

  async save(): Promise<void> {
    await this.page.getByTestId('product-submit').click();
  }
}
