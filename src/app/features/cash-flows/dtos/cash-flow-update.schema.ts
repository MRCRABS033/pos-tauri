import * as z from "zod";

export const CashFlowUpdateSchema = z.object({
  id: z.string().uuid(),
  motive: z.string(),
  amount: z.number(),
  userId: z.string().uuid(),
});

export type CashFlowUpdateDto = z.infer<typeof CashFlowUpdateSchema>;
