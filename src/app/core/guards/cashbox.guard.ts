import { inject } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { CanActivateFn, Router } from "@angular/router";
import { catchError, map, of } from "rxjs";

import { AuthService } from "../services/auth.service";
import { CashBoxSessionService } from "../services/cash-box-session.service";

export const cashBoxGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const cashBoxSession = inject(CashBoxSessionService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(["/login"]);
  }

  const userId = auth.getUserId();
  if (!userId) {
    return router.createUrlTree(["/login"]);
  }

  return cashBoxSession.refreshFromServer().pipe(
    map((cashBox) => {
      if (cashBox) {
        return true;
      }
      return router.createUrlTree(["/corte"]);
    }),
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 || error.status === 403) {
        auth.logout();
        return of(router.createUrlTree(["/login"]));
      }
      return of(router.createUrlTree(["/corte"]));
    })
  );
};
