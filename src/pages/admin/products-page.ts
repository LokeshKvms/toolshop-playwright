import type { Locator, Page } from '@playwright/test';
import { apiResponse } from '../wait';

export class AdminProductsPage {
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('page-title');
  }

  async goto(): Promise<void> {
    const loaded = apiResponse(this.page, '/products');
    await this.page.goto('/admin/products');
    await loaded;
  }

  async search(query: string): Promise<void> {
    await this.page.getByTestId('product-search-query').fill(query);
    const searched = apiResponse(this.page, '/products/search');
    await this.page.getByTestId('product-search-submit').click();
    await searched;
  }

  row(name: string): Locator {
    return this.page.getByRole('row').filter({ hasText: name });
  }

  async add(): Promise<void> {
    await this.page.getByTestId('product-add').click();
  }

  async edit(name: string): Promise<void> {
    await this.row(name).getByRole('link', { name: 'Edit' }).click();
  }

  async delete(name: string): Promise<void> {
    await this.row(name).getByRole('button', { name: 'Delete' }).click();
  }
}
