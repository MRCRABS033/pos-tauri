import { Routes } from "@angular/router";
import { authGuard } from "./core/guards/auth.guard";

export const routes: Routes = [
  {
    path: "",
    pathMatch: "full",
    redirectTo: "login",
  },
  {
    path: "login",
    loadComponent: () =>
      import("./features/auth/pages/login.page").then(
        (m) => m.LoginPageComponent
      ),
  },
  {
    path: "ventas",
    loadComponent: () =>
      import("./features/sales/pages/sales.page").then(
        (m) => m.SalesPageComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: "inventario",
    loadComponent: () =>
      import("./features/inventory/pages/inventory.page").then(
        (m) => m.InventoryPageComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: "**",
    redirectTo: "login",
  },
];
