import * as z from "zod";

import { SaleItemUpdateSchema } from "./sale-item-update.schema";

export const SaleUpdateSchema = z.object({
  id: z.string().uuid(),
  items: z.array(SaleItemUpdateSchema),
});

export type SaleUpdateDto = z.infer<typeof SaleUpdateSchema>;
