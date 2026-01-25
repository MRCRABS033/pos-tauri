import * as z from "zod";

export const CategoryResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
});

export type CategoryResponseDto = z.infer<typeof CategoryResponseSchema>;
