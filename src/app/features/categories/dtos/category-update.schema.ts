import * as z from "zod";

export const CategoryUpdateSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
});

export type CategoryUpdateDto = z.infer<typeof CategoryUpdateSchema>;
