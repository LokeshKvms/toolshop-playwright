import type { Locator, Page } from '@playwright/test';
import { apiResponse } from './wait';

export class HomePage {
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly loadingCards: Locator;
  private readonly cards: Locator;
  private readonly searchQuery: Locator;
  private readonly sort: Locator;

  constructor(private readonly page: Page) {
    this.cards = page.locator('a[data-test^="product-"]');
    this.productNames = this.cards.getByTestId('product-name');
    this.productPrices = this.cards.getByTestId('product-price');
    this.loadingCards = page.locator('.card.skeleton');
    this.searchQuery = page.getByTestId('search-query');
    this.sort = page.getByTestId('sort');
  }

  async goto(): Promise<void> {
    const loaded = apiResponse(this.page, '/products');
    await this.page.goto('/');
    await loaded;
  }

  async search(query: string): Promise<void> {
    await this.searchQuery.fill(query);
    await this.reloading('/products/search', () => this.page.getByTestId('search-submit').click());
  }

  async sortBy(label: string): Promise<void> {
    await this.reloading('/products', () => this.sort.selectOption({ label }));
  }

  async filterBy(label: string): Promise<void> {
    await this.reloading('/products', () => this.page.getByLabel(label, { exact: true }).check());
  }

  async productIds(): Promise<string[]> {
    const ids = await this.cards.evaluateAll((cards) =>
      cards.map((card) => card.getAttribute('data-test') ?? ''),
    );
    return ids.map((id) => id.replace(/^product-/, ''));
  }

  async prices(): Promise<number[]> {
    const prices = await this.productPrices.allInnerTexts();
    return prices.map((price) => Number(price.replace(/[^\d.]/g, '')));
  }

  private async reloading(path: string, action: () => Promise<unknown>): Promise<void> {
    const reloaded = apiResponse(this.page, path);
    await action();
    await reloaded;
  }
}
