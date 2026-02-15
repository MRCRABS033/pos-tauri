import * as z from "zod";

export const CashFlowCreateSchema = z.object({
  motive: z.string(),
  amount: z.number().positive(),
  type: z.number().int().min(1).max(2),
  cashBoxId: z.string().uuid(),
});

export type CashFlowCreateDto = z.infer<typeof CashFlowCreateSchema>;
