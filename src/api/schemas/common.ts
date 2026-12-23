import { z } from 'zod';

export const idSchema = z.string().min(1);

export const messageSchema = z.object({ message: z.string() });

export const resultSchema = z.object({ result: z.string() });

export const validationErrorSchema = z.record(z.string(), z.array(z.string()));

export const wrappedValidationErrorSchema = z.object({
  message: z.string(),
  errors: validationErrorSchema,
});

export const emptySchema = z.undefined();

export function paginated<T extends z.ZodType>(item: T) {
  return z.object({
    current_page: z.number().int().positive(),
    data: z.array(item),
    from: z.number().int().nullable(),
    last_page: z.number().int().positive(),
    per_page: z.number().int().positive(),
    to: z.number().int().nullable(),
    total: z.number().int().nonnegative(),
  });
}

export type Message = z.infer<typeof messageSchema>;
export type ValidationError = z.infer<typeof validationErrorSchema>;
