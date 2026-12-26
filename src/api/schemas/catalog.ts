import { z } from 'zod';
import { idSchema, paginated } from './common';

export const brandSchema = z.object({
  id: idSchema,
  name: z.string(),
  slug: z.string(),
});

const categoryFields = {
  id: idSchema,
  name: z.string(),
  slug: z.string(),
  parent_id: z.string().nullable(),
};

export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  sub_categories: CategoryNode[];
}

export const categoryNodeSchema: z.ZodType<CategoryNode> = z.lazy(() =>
  z.object({ ...categoryFields, sub_categories: z.array(categoryNodeSchema) }),
);

export const productImageSchema = z.object({
  id: idSchema,
  by_name: z.string(),
  by_url: z.string(),
  source_name: z.string(),
  source_url: z.string(),
  file_name: z.string(),
  title: z.string(),
});

const categoryRefSchema = z.object({ id: idSchema, name: z.string() });

export const productSchema = z.object({
  id: idSchema,
  name: z.string(),
  description: z.string(),
  price: z.number().nonnegative(),
  is_location_offer: z.boolean(),
  is_rental: z.boolean(),
  co2_rating: z.string().nullable(),
  in_stock: z.boolean(),
  is_eco_friendly: z.boolean(),
  product_image: productImageSchema,
  category: categoryRefSchema.extend({ slug: z.string() }),
  brand: z.object({ id: idSchema, name: z.string() }),
});

export const productSpecSchema = z.object({
  id: idSchema,
  product_id: idSchema,
  spec_name: z.string(),
  spec_value: z.string(),
  spec_unit: z.string().nullable(),
});

export const productDetailSchema = productSchema.extend({
  category: z.object({ ...categoryFields }),
  specs: z.array(productSpecSchema),
});

export const searchResultSchema = productSchema.extend({ category: categoryRefSchema });

export const relatedProductSchema = searchResultSchema.omit({ co2_rating: true });

export const productPageSchema = paginated(productSchema);

export const searchPageSchema = paginated(searchResultSchema);

export type Brand = z.infer<typeof brandSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductDetail = z.infer<typeof productDetailSchema>;
export type ProductPage = z.infer<typeof productPageSchema>;

export interface NewProduct {
  name: string;
  description: string;
  price: number;
  category_id: string;
  brand_id: string;
  product_image_id: string;
  is_location_offer: boolean;
  is_rental: boolean;
  stock?: number;
}

export interface ProductQuery {
  page?: number;
  by_category?: string;
  by_brand?: string;
  sort?: `${'name' | 'price'},${'asc' | 'desc'}`;
  between?: `price,${number},${number}`;
}
