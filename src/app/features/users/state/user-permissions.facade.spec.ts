import { TestBed } from "@angular/core/testing";
import { of, throwError } from "rxjs";
import { HttpErrorResponse } from "@angular/common/http";

import { UserPermissionsFacade } from "./user-permissions.facade";
import { AuthService } from "../../../core/services/auth.service";
import { UserService } from "../../../core/services/user.service";

describe("UserPermissionsFacade", () => {
  let facade: UserPermissionsFacade;
  let authStub: jasmine.SpyObj<AuthService>;
  let userStub: jasmine.SpyObj<UserService>;

  beforeEach(() => {
    authStub = jasmine.createSpyObj<AuthService>("AuthService", ["isAdmin"]);
    userStub = jasmine.createSpyObj<UserService>("UserService", ["GetAll", "GetPermissions", "UpdatePermissions"]);
    authStub.isAdmin.and.returnValue(true);
    userStub.GetAll.and.returnValue(of([]));
    userStub.GetPermissions.and.returnValue(of({ "products.read": true }));
    userStub.UpdatePermissions.and.returnValue(of({ "products.read": true }));

    TestBed.configureTestingModule({
      providers: [
        UserPermissionsFacade,
        { provide: AuthService, useValue: authStub },
        { provide: UserService, useValue: userStub },
      ],
    });

    facade = TestBed.inject(UserPermissionsFacade);
  });

  it("loads users only for admin", () => {
    facade.initialize();
    expect(userStub.GetAll).toHaveBeenCalled();
  });

  it("maps 403 permission error", () => {
    facade.userId = "u1";
    userStub.GetPermissions.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 403, statusText: "Forbidden", error: { detail: "forbidden" } }))
    );

    facade.loadPermissions();

    expect(facade.errorMessage()).toBe("Solo el administrador puede gestionar permisos");
  });
});
