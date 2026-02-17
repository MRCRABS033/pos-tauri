import { HttpErrorResponse } from "@angular/common/http";

export type ProblemDetails = {
  status?: number;
  title?: string;
  detail?: string;
  message?: string;
};

const DEFAULT_MESSAGE_BY_STATUS: Record<number, string> = {
  401: "Tu sesión expiró. Inicia sesión nuevamente.",
  403: "No tienes permisos.",
  404: "No encontrado.",
  409: "Conflicto de negocio.",
  500: "Error interno del servidor.",
};

export const parseProblemDetails = (error: HttpErrorResponse): ProblemDetails => {
  if (error.error && typeof error.error === "object") {
    return error.error as ProblemDetails;
  }

  if (typeof error.error === "string" && error.error.trim()) {
    return { detail: error.error.trim() };
  }

  return {};
};

export const resolveProblemMessage = (
  error: HttpErrorResponse,
  fallback = "Ocurrió un error inesperado."
): string => {
  const problem = parseProblemDetails(error);
  const status = error.status || problem.status || 0;

  return (
    problem.detail?.trim() ||
    problem.title?.trim() ||
    DEFAULT_MESSAGE_BY_STATUS[status] ||
    error.message ||
    fallback
  );
};
