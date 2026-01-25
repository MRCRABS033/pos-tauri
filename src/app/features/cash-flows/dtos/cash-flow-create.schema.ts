import * as z from "zod";

export const CashFlowCreateSchema = z.object({
  motive: z.string(),
  amount: z.number(),
  userId: z.string().uuid(),
});

export type CashFlowCreateDto = z.infer<typeof CashFlowCreateSchema>;
