import * as z from "zod";

export const SaleItemUpdateSchema = z.object({
  id: z.string().uuid(),
  saleId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number(),
  unitPrice: z.number(),
});

export type SaleItemUpdateDto = z.infer<typeof SaleItemUpdateSchema>;
