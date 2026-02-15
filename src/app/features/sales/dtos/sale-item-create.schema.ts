import * as z from "zod";

export const SaleItemCreateSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().min(0.0001).max(999999999),
  unitPrice: z.number().min(0).max(999999999),
});

export type SaleItemCreateDto = z.infer<typeof SaleItemCreateSchema>;
