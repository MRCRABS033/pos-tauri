import * as z from "zod";

export const ProductCreateSchema = z.object({
  name: z.string(),
  sku: z.string(),
  priceCost: z.number(),
  priceSell: z.number(),
  stock: z.number(),
  isActive: z.boolean(),
  isAvailable: z.boolean(),
  categoryId: z.string().uuid().nullable().optional(),
});

export type ProductCreateDto = z.infer<typeof ProductCreateSchema>;
