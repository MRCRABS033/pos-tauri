import * as z from "zod";

export const SaleItemResponseSchema = z.object({
  id: z.string().uuid(),
  saleId: z.string().uuid(),
  productId: z.string().uuid(),
  productName: z.string().nullable().optional(),
  quantity: z.number(),
  unitPrice: z.number(),
});

export type SaleItemResponseDto = z.infer<typeof SaleItemResponseSchema>;
