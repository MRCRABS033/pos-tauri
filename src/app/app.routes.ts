import { Routes } from "@angular/router";
import { adminGuard } from "./core/guards/admin.guard";
import { adminMatchGuard } from "./core/guards/admin-match.guard";
import { authGuard } from "./core/guards/auth.guard";
import { cashBoxGuard } from "./core/guards/cashbox.guard";
import { permissionGuard } from "./core/guards/permission.guard";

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
    canActivate: [authGuard, permissionGuard, cashBoxGuard],
    data: { permission: "products.read" },
  },
  {
    path: "inventario",
    loadComponent: () =>
      import("./features/inventory/pages/inventory.page").then(
        (m) => m.InventoryPageComponent
      ),
    canActivate: [authGuard, permissionGuard, cashBoxGuard],
    data: { permission: "products.read" },
  },{
    path: "producto",
    loadComponent: () => import("./features/product/pages/product.component").then(
        (m) => m.ProductComponent
    ),
    canActivate: [authGuard, permissionGuard, cashBoxGuard],
    data: { permission: "products.read" },
  },
  {
    path: "corte",
    loadComponent: () => import("./features/cash-reconciliation/pages/cash-reconciliation.component").then(
        (m) => m.CashReconciliationComponent
    ),
    canActivate: [authGuard, permissionGuard],
    data: { permission: "cashbox.read" },
    children: [
      {
        path: "",
        pathMatch: "full",
        redirectTo: "resume",
      },
      {
        path: "resume",
        loadComponent: () => import ("./features/cash-reconciliation/components/resume/resume.component").then(
            (m) => m.ResumeComponent
        )
      },
      {
        path: "activity",
        loadComponent: () => import("./features/cash-reconciliation/components/activity/activity.component").then(
            (m) => m.ActivityComponent
        )
      },
      {
        path: "tickets",
        loadComponent: () => import("./features/tickets/pages/tickets.component").then(
            (m) => m.TicketsComponent
        ),
        canActivate: [authGuard, permissionGuard, cashBoxGuard],
        data: { permission: "reports.cashcuts.read" },
      }
    ]
  }
  ,
  {
    path: "admin",
    loadComponent: () =>
      import("./features/users/pages/user-permissions.page").then(
        (m) => m.UserPermissionsPageComponent
      ),
    canMatch: [adminMatchGuard],
    canActivate: [adminGuard],
  },
  {
    path: "admin-panel",
    redirectTo: "admin",
  },
  {
    path: "usuarios/permisos",
    redirectTo: "admin",
  },
  {
    path: "**",
    redirectTo: "login",
  },
];
