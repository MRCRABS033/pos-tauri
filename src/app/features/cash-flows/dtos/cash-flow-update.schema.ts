import * as z from "zod";

export const CashFlowUpdateSchema = z.object({
  id: z.string().uuid(),
  motive: z.string(),
  amount: z.number().positive(),
  type: z.number().int().min(1).max(2),
  cashBoxId: z.string().uuid(),
});

export type CashFlowUpdateDto = z.infer<typeof CashFlowUpdateSchema>;
