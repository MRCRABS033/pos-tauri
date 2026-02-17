import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";

import { AuthStateService } from "../services/auth-state.service";
import { parseProblemDetails, resolveProblemMessage } from "./problem-details.util";

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);
  const isAuthRequest = /\/Auth\/(login|register)$/i.test(req.url);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      const problem = parseProblemDetails(error);
      const status = error.status || problem.status || 0;

      if (status === 401 && !isAuthRequest) {
        authState.clearSession();
        void router.navigate(["/login"]);
      }

      if (status === 403) {
        console.warn("Sin permisos para ejecutar esta acción.");
      }

      const message = resolveProblemMessage(error, "Ocurrió un error inesperado.");

      const normalizedError = new HttpErrorResponse({
        status,
        statusText: error.statusText,
        headers: error.headers,
        url: error.url ?? undefined,
        error: {
          ...problem,
          status,
          title: problem.title || error.statusText || "Error",
          detail: problem.detail || message,
          message,
        },
      });

      return throwError(() => normalizedError);
    })
  );
};
