import * as z from "zod";
import { CategoryResponseSchema } from "../../categories/dtos/category-response.schema";

export const ProductResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  sku: z.string(),
  priceCost: z.number(),
  priceSell: z.number(),
  stock: z.number(),
  isActive: z.boolean(),
  isAvailable: z.boolean(),
  category: CategoryResponseSchema.nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ProductResponseDto = z.infer<typeof ProductResponseSchema>;
