import * as z from "zod";

export const SaleItemCreateSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number(),
  unitPrice: z.number(),
});

export type SaleItemCreateDto = z.infer<typeof SaleItemCreateSchema>;
