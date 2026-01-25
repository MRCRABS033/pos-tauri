import * as z from "zod";

export const UserResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  lastName: z.string(),
  normaliceName: z.string(),
  email: z.string().email().nullable().optional(),
  phone: z.string().nullable().optional(),
  role: z.string(),
  isActive: z.boolean(),
  created: z.string(),
  modified: z.string(),
});

export type UserResponseDto = z.infer<typeof UserResponseSchema>;
