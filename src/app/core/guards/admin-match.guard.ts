import { inject } from "@angular/core";
import { CanMatchFn, Router } from "@angular/router";

import { AuthService } from "../services/auth.service";

export const adminMatchGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated() && auth.isAdmin()) {
    return true;
  }

  return auth.isAuthenticated()
    ? router.createUrlTree(["/ventas"])
    : router.createUrlTree(["/login"]);
};
