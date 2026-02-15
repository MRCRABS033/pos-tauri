import * as z from "zod";

import { SaleItemResponseSchema } from "./sale-item-response.schema";

export const SaleResponseSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
  paymentType: z.string().optional(),
  cashBoxId: z.string().uuid().nullable().optional(),
  itemsCount: z.number(),
  items: z.array(SaleItemResponseSchema),
});

export type SaleResponseDto = z.infer<typeof SaleResponseSchema>;
