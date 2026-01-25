import * as z from "zod";

export const ProductResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  sku: z.string(),
  priceCost: z.number(),
  priceSell: z.number(),
  stock: z.number(),
  isActive: z.boolean(),
  isAvailable: z.boolean(),
  categoryId: z.string().uuid().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ProductResponseDto = z.infer<typeof ProductResponseSchema>;
