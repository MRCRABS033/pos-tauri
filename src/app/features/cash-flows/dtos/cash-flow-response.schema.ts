import * as z from "zod";

export const CashFlowResponseSchema = z.object({
  id: z.string().uuid(),
  motive: z.string(),
  amount: z.number(),
  type: z.number().int().min(1).max(2).optional(),
  userId: z.string().uuid(),
  cashBoxId: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CashFlowResponseDto = z.infer<typeof CashFlowResponseSchema>;
