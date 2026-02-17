import { TestBed } from "@angular/core/testing";
import { provideRouter, Router } from "@angular/router";
import { ActivatedRouteSnapshot, Route, RouterStateSnapshot, UrlSegment } from "@angular/router";

import { adminGuard } from "./admin.guard";
import { adminMatchGuard } from "./admin-match.guard";
import { AuthService } from "../services/auth.service";

describe("admin guards", () => {
  let router: Router;
  let authStub: jasmine.SpyObj<AuthService>;
  const route = {} as ActivatedRouteSnapshot;
  const routeToMatch = {} as Route;
  const state = {} as RouterStateSnapshot;

  beforeEach(() => {
    authStub = jasmine.createSpyObj<AuthService>("AuthService", ["isAuthenticated", "isAdmin"]);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authStub },
      ],
    });
    router = TestBed.inject(Router);
  });

  it("adminGuard allows authenticated admin", () => {
    authStub.isAuthenticated.and.returnValue(true);
    authStub.isAdmin.and.returnValue(true);

    const result = TestBed.runInInjectionContext(() => adminGuard(route, state));
    expect(result).toBeTrue();
  });

  it("adminGuard blocks authenticated non-admin", () => {
    authStub.isAuthenticated.and.returnValue(true);
    authStub.isAdmin.and.returnValue(false);

    const result = TestBed.runInInjectionContext(() => adminGuard(route, state));
    expect(result).toEqual(router.createUrlTree(["/ventas"]));
  });

  it("adminGuard blocks unauthenticated user", () => {
    authStub.isAuthenticated.and.returnValue(false);
    authStub.isAdmin.and.returnValue(false);

    const result = TestBed.runInInjectionContext(() => adminGuard(route, state));
    expect(result).toEqual(router.createUrlTree(["/login"]));
  });

  it("adminMatchGuard allows authenticated admin", () => {
    authStub.isAuthenticated.and.returnValue(true);
    authStub.isAdmin.and.returnValue(true);

    const result = TestBed.runInInjectionContext(() =>
      adminMatchGuard(routeToMatch, [new UrlSegment("admin", {})])
    );
    expect(result).toBeTrue();
  });

  it("adminMatchGuard blocks authenticated non-admin", () => {
    authStub.isAuthenticated.and.returnValue(true);
    authStub.isAdmin.and.returnValue(false);

    const result = TestBed.runInInjectionContext(() =>
      adminMatchGuard(routeToMatch, [new UrlSegment("admin", {})])
    );
    expect(result).toEqual(router.createUrlTree(["/ventas"]));
  });

  it("adminMatchGuard blocks unauthenticated user", () => {
    authStub.isAuthenticated.and.returnValue(false);
    authStub.isAdmin.and.returnValue(false);

    const result = TestBed.runInInjectionContext(() =>
      adminMatchGuard(routeToMatch, [new UrlSegment("admin", {})])
    );
    expect(result).toEqual(router.createUrlTree(["/login"]));
  });
});
