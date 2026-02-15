import { CategoryCreateSchema } from "../../categories/dtos/category-create.schema";
import type { CategoryCreateDto as CategoryCreateCanonicalDto } from "../../categories/dtos/category-create.schema";

// Backward-compatible export used by product feature files.
export const categoryCreateSchema = CategoryCreateSchema;

export type CategoryCreateDto = CategoryCreateCanonicalDto;
