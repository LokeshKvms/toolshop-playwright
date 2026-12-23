import type { APIRequestContext } from '@playwright/test';
import type { TokenSource } from './client';
import { CartsClient } from './clients/carts';
import { BrandsClient, CategoriesClient, ProductsClient } from './clients/catalog';
import { InvoicesClient, PostcodesClient } from './clients/invoices';
import { UsersClient } from './clients/users';

export class Toolshop {
  readonly users: UsersClient;
  readonly products: ProductsClient;
  readonly brands: BrandsClient;
  readonly categories: CategoriesClient;
  readonly carts: CartsClient;
  readonly invoices: InvoicesClient;
  readonly postcodes: PostcodesClient;

  constructor(request: APIRequestContext, token?: TokenSource) {
    this.users = new UsersClient(request, token);
    this.products = new ProductsClient(request, token);
    this.brands = new BrandsClient(request, token);
    this.categories = new CategoriesClient(request, token);
    this.carts = new CartsClient(request, token);
    this.invoices = new InvoicesClient(request, token);
    this.postcodes = new PostcodesClient(request, token);
  }
}
