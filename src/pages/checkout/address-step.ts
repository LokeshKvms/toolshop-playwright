import { expect, type Locator, type Page } from '@playwright/test';
import { apiResponse } from '../wait';

export interface PostcodeAddress {
  countryCode: string;
  postcode: string;
  houseNumber: string;
}

export class AddressStep {
  readonly street: Locator;
  readonly city: Locator;

  constructor(private readonly page: Page) {
    this.street = page.getByTestId('street');
    this.city = page.getByTestId('city');
  }

  async fillByPostcode(address: PostcodeAddress): Promise<void> {
    await this.page.getByTestId('country').selectOption(address.countryCode);
    await this.page.getByTestId('postal_code').fill(address.postcode);
    const lookedUp = apiResponse(this.page, '/postcode-lookup');
    await this.page.getByTestId('house_number').fill(address.houseNumber);
    await this.page.getByTestId('house_number').blur();
    await lookedUp;
    await expect(this.city).not.toHaveValue('');
  }

  async proceed(): Promise<void> {
    await this.page.getByTestId('proceed-3').click();
  }
}
