import { z } from 'zod';
import { ApiClient } from '../client';
import { emptySchema } from '../schemas/common';
import {
  brandSchema,
  categoryNodeSchema,
  productDetailSchema,
  productPageSchema,
  productSchema,
  relatedProductSchema,
  searchPageSchema,
  type NewProduct,
  type ProductQuery,
} from '../schemas/catalog';

const createdProductSchema = productSchema.pick({ id: true, name: true, price: true });

export class ProductsClient extends ApiClient {
  list(query: ProductQuery = {}) {
    return this.send('GET', '/products', { schema: productPageSchema, query });
  }

  get(id: string) {
    return this.send('GET', `/products/${id}`, { schema: productDetailSchema });
  }

  search(q: string, page?: number) {
    return this.send('GET', '/products/search', { schema: searchPageSchema, query: { q, page } });
  }

  create(product: NewProduct) {
    return this.send('POST', '/products', { schema: createdProductSchema, data: product });
  }

  delete(id: string) {
    return this.send('DELETE', `/products/${id}`, { schema: emptySchema });
  }

  related(id: string) {
    return this.send('GET', `/products/${id}/related`, { schema: z.array(relatedProductSchema) });
  }
}

export class BrandsClient extends ApiClient {
  list() {
    return this.send('GET', '/brands', { schema: z.array(brandSchema) });
  }
}

export class CategoriesClient extends ApiClient {
  tree() {
    return this.send('GET', '/categories/tree', { schema: z.array(categoryNodeSchema) });
  }
}
