import { faker } from '@faker-js/faker';
import type { Product } from '../api/schemas/catalog';
import type {
  BillingDetails,
  NewGuestInvoice,
  NewInvoice,
  PostcodeLookup,
} from '../api/schemas/invoice';
import type { Toolshop } from '../api/toolshop';
import { withinLength } from './text';
import { uniqueEmail } from './users';

export interface CartLine {
  product: Product;
  quantity: number;
}

const LIMITED_PRODUCTS = new Set(['Thor Hammer']);

export function isPlainStockItem(product: Product): boolean {
  return (
    product.in_stock &&
    !product.is_rental &&
    !product.is_eco_friendly &&
    !product.is_location_offer &&
    !LIMITED_PRODUCTS.has(product.name)
  );
}

export async function findProducts(
  api: Toolshop,
  matches: (product: Product) => boolean,
  count: number,
): Promise<Product[]> {
  const items: Product[] = [];
  for (let page = 1; items.length < count; page++) {
    const result = await api.products.list({ page }).then((r) => r.ok());
    items.push(...result.data.filter(matches));
    if (page >= result.last_page) {
      break;
    }
  }
  if (items.length < count) {
    throw new Error(
      `Only ${String(items.length)} matching products found, needed ${String(count)}`,
    );
  }
  return items.slice(0, count);
}

export async function findProduct(
  api: Toolshop,
  matches: (product: Product) => boolean,
): Promise<Product> {
  const [product] = await findProducts(api, matches, 1);
  if (!product) {
    throw new Error('No matching product found');
  }
  return product;
}

export function plainStockItems(api: Toolshop, count: number): Promise<Product[]> {
  return findProducts(api, isPlainStockItem, count);
}

export async function canPurchase(api: Toolshop, product: Product): Promise<boolean> {
  await api.products.get(product.id).then((r) => r.ok());
  const { id } = await api.carts.create().then((r) => r.ok());
  const added = await api.carts.addItem(id, product.id, 1);
  if (!added.response.ok()) {
    const body = JSON.stringify(await added.json());
    if (body.includes('product_id')) {
      throw new Error(`Cart rejected the product id itself, not the purchase: ${body}`);
    }
    return false;
  }
  const checkout = await api.invoices.create(buildInvoice(id));
  return checkout.response.ok();
}

export async function cartWith(api: Toolshop, lines: CartLine[]): Promise<string> {
  const { id } = await api.carts.create().then((r) => r.ok());
  for (const line of lines) {
    await api.carts.addItem(id, line.product.id, line.quantity).then((r) => r.ok());
  }
  return id;
}

export function expectedSubtotal(lines: CartLine[]): number {
  const cents = lines.reduce(
    (sum, line) => sum + Math.round(line.product.price * 100) * line.quantity,
    0,
  );
  return cents / 100;
}

export function buildBilling(overrides: Partial<BillingDetails> = {}): BillingDetails {
  return {
    billing_street: withinLength(() => faker.location.streetAddress(), 70),
    billing_city: withinLength(() => faker.location.city(), 40),
    billing_country: withinLength(() => faker.location.country(), 40),
    ...overrides,
  };
}

export function billingFrom(lookup: PostcodeLookup): Required<BillingDetails> {
  return {
    billing_street: `${lookup.street} ${lookup.house_number}`,
    billing_city: lookup.city,
    billing_state: lookup.state,
    billing_country: lookup.country,
    billing_postal_code: lookup.postcode,
  };
}

export function buildInvoice(cartId: string, overrides: Partial<NewInvoice> = {}): NewInvoice {
  return {
    ...buildBilling(),
    cart_id: cartId,
    payment_method: 'cash-on-delivery',
    payment_details: {},
    ...overrides,
  };
}

export function buildGuestInvoice(
  cartId: string,
  overrides: Partial<NewGuestInvoice> = {},
): NewGuestInvoice {
  return {
    ...buildInvoice(cartId),
    guest_email: uniqueEmail(),
    guest_first_name: withinLength(() => faker.person.firstName(), 40),
    guest_last_name: withinLength(() => faker.person.lastName(), 20),
    ...overrides,
  };
}
