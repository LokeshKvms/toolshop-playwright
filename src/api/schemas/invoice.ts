import { z } from 'zod';
import { idSchema, paginated } from './common';

const invoiceNumberSchema = z.string().regex(/^INV-\d+$/);

export const createdInvoiceSchema = z.object({
  id: idSchema,
  invoice_number: invoiceNumberSchema,
  invoice_date: z.string(),
  user_id: z.string().nullable(),
  billing_street: z.string(),
  billing_city: z.string(),
  billing_country: z.string(),
  subtotal: z.number().nonnegative(),
  total: z.number().nonnegative(),
});

export const invoiceLineSchema = z.object({
  id: idSchema,
  invoice_id: idSchema,
  product_id: idSchema,
  unit_price: z.number().nonnegative(),
  quantity: z.number().int().positive(),
  discount_percentage: z.number().nullable(),
  discounted_price: z.number().nullable(),
  product: z.object({ id: idSchema, name: z.string() }),
});

export const invoiceSchema = createdInvoiceSchema.extend({
  status: z.string(),
  billing_state: z.string().nullable(),
  billing_postal_code: z.string().nullable(),
  invoicelines: z.array(invoiceLineSchema),
  payment: z.object({ payment_method: z.string(), payment_details: z.unknown() }),
});

export const invoicePageSchema = paginated(
  invoiceSchema.omit({ invoicelines: true, payment: true }),
);

export const postcodeLookupSchema = z.object({
  street: z.string(),
  house_number: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  postcode: z.string(),
});

export type CreatedInvoice = z.infer<typeof createdInvoiceSchema>;
export type Invoice = z.infer<typeof invoiceSchema>;
export type PostcodeLookup = z.infer<typeof postcodeLookupSchema>;

export type PaymentMethod =
  'bank-transfer' | 'cash-on-delivery' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';

export interface BillingDetails {
  billing_street: string;
  billing_city: string;
  billing_country: string;
  billing_state?: string;
  billing_postal_code?: string;
}

export interface NewInvoice extends BillingDetails {
  cart_id: string;
  payment_method: PaymentMethod;
  payment_details: Record<string, string>;
}

export interface NewGuestInvoice extends NewInvoice {
  guest_email: string;
  guest_first_name: string;
  guest_last_name: string;
}
