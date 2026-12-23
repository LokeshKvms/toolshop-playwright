import { faker } from '@faker-js/faker';
import type { NewProduct, Product } from '../api/schemas/catalog';

export function buildProduct(template: Product, overrides: Partial<NewProduct> = {}): NewProduct {
  return {
    name: `QA ${faker.commerce.productName()} ${faker.string.alphanumeric(6)}`,
    description: faker.commerce.productDescription(),
    price: Number(faker.commerce.price({ min: 1, max: 99 })),
    category_id: template.category.id,
    brand_id: template.brand.id,
    product_image_id: template.product_image.id,
    is_location_offer: false,
    is_rental: false,
    ...overrides,
  };
}
