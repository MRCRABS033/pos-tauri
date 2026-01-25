import * as z from "zod";

export const CategoryCreateSchema = z.object({
  name: z.string(),
});

export type CategoryCreateDto = z.infer<typeof CategoryCreateSchema>;
