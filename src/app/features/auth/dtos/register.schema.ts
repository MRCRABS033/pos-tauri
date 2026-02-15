import * as z from "zod";

export const RegisterSchema = z.object({
  name: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().nullable().optional(),
});

export type RegisterDto = z.infer<typeof RegisterSchema>;
