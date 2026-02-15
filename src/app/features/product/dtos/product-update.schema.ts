import * as z from "zod";
import { categoryResponseSchema } from "./category-response.schema";
export const ProductUpdateSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  sku: z.string(),
  priceCost: z.number(),
  priceSell: z.number(),
  stock: z.number(),
  isActive: z.boolean(),
  isAvailable: z.boolean(),
  categoryId: z.string().uuid().nullable().optional(),
  category: categoryResponseSchema.nullable().optional()
});

export type ProductUpdateDto = z.infer<typeof ProductUpdateSchema>;
