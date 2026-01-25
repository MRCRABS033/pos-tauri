import * as z from "zod";

export const CashFlowResponseSchema = z.object({
  id: z.string().uuid(),
  motive: z.string(),
  amount: z.number(),
  userId: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CashFlowResponseDto = z.infer<typeof CashFlowResponseSchema>;
