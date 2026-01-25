import * as z from "zod";

import { SaleItemCreateSchema } from "./sale-item-create.schema";

export const SaleCreateSchema = z.object({
  items: z.array(SaleItemCreateSchema),
});

export type SaleCreateDto = z.infer<typeof SaleCreateSchema>;
