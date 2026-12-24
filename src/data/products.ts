import { faker } from '@faker-js/faker';
import type { NewProduct, Product, ProductQuery } from '../api/schemas/catalog';
import type { Toolshop } from '../api/toolshop';

export function productName(): string {
  return `Autotest ${faker.commerce.productName()} ${faker.string.alphanumeric(6)}`;
}

export function buildProduct(template: Product, overrides: Partial<NewProduct> = {}): NewProduct {
  return {
    name: productName(),
    description: faker.commerce.productDescription(),
    price: Number(faker.commerce.price({ min: 1, max: 99 })),
    category_id: template.category.id,
    brand_id: template.brand.id,
    product_image_id: template.product_image.id,
    is_location_offer: false,
    is_rental: false,
    stock: 10,
    ...overrides,
  };
}

export async function listAll(api: Toolshop, query: ProductQuery = {}): Promise<Product[]> {
  const products: Product[] = [];
  for (let page = 1; ; page++) {
    const result = await api.products.list({ ...query, page }).then((r) => r.ok());
    products.push(...result.data);
    if (page >= result.last_page) {
      return products;
    }
  }
}
