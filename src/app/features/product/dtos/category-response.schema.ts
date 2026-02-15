import { CategoryResponseSchema } from "../../categories/dtos/category-response.schema";
import type { CategoryResponseDto as CategoryResponseCanonicalDto } from "../../categories/dtos/category-response.schema";

// Backward-compatible export used by product DTOs.
export const categoryResponseSchema = CategoryResponseSchema;

export type categoryResponseDto = CategoryResponseCanonicalDto;
