import { inject } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivateFn, Router } from "@angular/router";

import { AuthService } from "../services/auth.service";

const resolvePermission = (route: ActivatedRouteSnapshot): string | null => {
  const value = route.data["permission"];
  return typeof value === "string" && value.trim() ? value.trim() : null;
};

export const permissionGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(["/login"]);
  }

  const permission = resolvePermission(route);
  if (!permission) {
    return true;
  }

  if (auth.hasPermission(permission)) {
    return true;
  }

  return router.createUrlTree(["/ventas"]);
};
