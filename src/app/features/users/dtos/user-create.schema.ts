import * as z from "zod";

export const UserCreateSchema = z.object({
  name: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  password: z.string(),
  phone: z.string().nullable().optional(),
  isActive: z.boolean(),
  role: z.string(),
});

export type UserCreateDto = z.infer<typeof UserCreateSchema>;
