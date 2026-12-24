import type { Locator, Page } from '@playwright/test';

export class Header {
  readonly cartCount: Locator;
  readonly userMenu: Locator;
  readonly signIn: Locator;

  constructor(page: Page) {
    this.cartCount = page.getByTestId('cart-quantity');
    this.userMenu = page.getByTestId('nav-menu');
    this.signIn = page.getByTestId('nav-sign-in');
  }
}
