import { ApiClient } from '../client';
import { cartSchema, createdCartSchema } from '../schemas/cart';
import { emptySchema, resultSchema } from '../schemas/common';

export class CartsClient extends ApiClient {
  create() {
    return this.send('POST', '/carts', { schema: createdCartSchema });
  }

  get(cartId: string) {
    return this.send('GET', `/carts/${cartId}`, { schema: cartSchema });
  }

  addItem(cartId: string, productId: string, quantity: number) {
    return this.send('POST', `/carts/${cartId}`, {
      schema: resultSchema,
      data: { product_id: productId, quantity },
    });
  }

  updateQuantity(cartId: string, productId: string, quantity: number) {
    return this.send('PUT', `/carts/${cartId}/product/quantity`, {
      schema: resultSchema,
      data: { product_id: productId, quantity },
    });
  }

  removeItem(cartId: string, productId: string) {
    return this.send('DELETE', `/carts/${cartId}/product/${productId}`, { schema: emptySchema });
  }

  delete(cartId: string) {
    return this.send('DELETE', `/carts/${cartId}`, { schema: emptySchema });
  }
}
