import * as z from "zod";

export const RegisterSchema = z.object({
  name: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  password: z.string(),
  phone: z.string().nullable().optional(),
  role: z.string(),
});

export type RegisterDto = z.infer<typeof RegisterSchema>;
