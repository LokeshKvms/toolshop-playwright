import { ApiClient } from '../client';
import {
  createdInvoiceSchema,
  invoicePageSchema,
  invoiceSchema,
  postcodeLookupSchema,
  type NewGuestInvoice,
  type NewInvoice,
} from '../schemas/invoice';

export class InvoicesClient extends ApiClient {
  create(invoice: NewInvoice) {
    return this.send('POST', '/invoices', { schema: createdInvoiceSchema, data: invoice });
  }

  createAsGuest(invoice: NewGuestInvoice) {
    return this.send('POST', '/invoices/guest', { schema: createdInvoiceSchema, data: invoice });
  }

  get(id: string) {
    return this.send('GET', `/invoices/${id}`, { schema: invoiceSchema });
  }

  list(page?: number) {
    return this.send('GET', '/invoices', { schema: invoicePageSchema, query: { page } });
  }
}

export class PostcodesClient extends ApiClient {
  lookup(country: string, postcode: string) {
    return this.send('GET', '/postcode-lookup', {
      schema: postcodeLookupSchema,
      query: { country, postcode },
    });
  }
}
