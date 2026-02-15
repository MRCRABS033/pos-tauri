import * as z from "zod";

import { SaleItemCreateSchema } from "./sale-item-create.schema";

export const SaleCreateSchema = z.object({
  items: z.array(SaleItemCreateSchema).min(1),
  cashBoxId: z.string().uuid(),
  paymentType: z.union([z.literal(0), z.literal(1)]),
  discount: z.number().min(0).max(999999999),
});

export type SaleCreateDto = z.infer<typeof SaleCreateSchema>;
