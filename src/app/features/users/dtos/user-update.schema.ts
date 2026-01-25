import * as z from "zod";

export const UserUpdateSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  phone: z.string().nullable().optional(),
  isActive: z.boolean(),
  password: z.string().nullable().optional(),
  role: z.string(),
});

export type UserUpdateDto = z.infer<typeof UserUpdateSchema>;
