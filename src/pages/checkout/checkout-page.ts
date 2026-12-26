import type { Page } from '@playwright/test';
import { Header } from '../header';
import { AddressStep } from './address-step';
import { CartStep } from './cart-step';
import { PaymentStep } from './payment-step';
import { SignInStep } from './sign-in-step';

export class CheckoutPage {
  readonly header: Header;
  readonly cart: CartStep;
  readonly signIn: SignInStep;
  readonly address: AddressStep;
  readonly payment: PaymentStep;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.cart = new CartStep(page);
    this.signIn = new SignInStep(page);
    this.address = new AddressStep(page);
    this.payment = new PaymentStep(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkout');
  }
}
