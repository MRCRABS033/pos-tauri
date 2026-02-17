import { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";

import { AuthStateService } from "../services/auth-state.service";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authState = inject(AuthStateService);
  const token = authState.getToken();
  const isAuthRequest = /\/Auth\/(login|register)$/i.test(req.url);

  const request = token && !isAuthRequest
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req;

  return next(request);
};
