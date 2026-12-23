import { z } from 'zod';
import { idSchema } from './common';

export const addressSchema = z.object({
  street: z.string(),
  house_number: z.string().nullable(),
  city: z.string(),
  state: z.string().nullable(),
  country: z.string(),
  postal_code: z.string().nullable(),
});

export const tokenSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.literal('bearer'),
  expires_in: z.number().int().positive(),
});

export const registeredUserSchema = z.object({
  id: idSchema,
  first_name: z.string(),
  last_name: z.string(),
  dob: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string(),
  created_at: z.string(),
  address: addressSchema,
});

export const userSchema = registeredUserSchema.extend({
  provider: z.string().nullable(),
  totp_enabled: z.boolean(),
});

export type Address = z.infer<typeof addressSchema>;
export type Token = z.infer<typeof tokenSchema>;
export type RegisteredUser = z.infer<typeof registeredUserSchema>;
export type User = z.infer<typeof userSchema>;

export interface Credentials {
  email: string;
  password: string;
}

export interface NewAddress {
  street: string;
  house_number?: string;
  city: string;
  state?: string;
  country: string;
  postal_code?: string;
}

export interface NewUser extends Credentials {
  first_name: string;
  last_name: string;
  dob: string;
  phone: string;
  address: NewAddress;
}
