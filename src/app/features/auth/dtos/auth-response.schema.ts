import * as z from "zod";

export const AuthResponseSchema = z.object({
  userId: z.string().uuid(),
  email: z.string().email().nullable().optional(),
  name: z.string(),
  lastName: z.string(),
  role: z.string().nullable().optional(),
  isOwner: z.union([z.boolean(), z.string()]).nullable().optional(),
  token: z.string(),
});

export type AuthResponseDto = z.infer<typeof AuthResponseSchema>;
