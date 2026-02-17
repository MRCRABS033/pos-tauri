import { TestBed } from "@angular/core/testing";
import { ActivatedRouteSnapshot, RouterStateSnapshot } from "@angular/router";
import { provideRouter, Router } from "@angular/router";

import { ownerGuard } from "./owner.guard";
import { AuthService } from "../services/auth.service";

describe("ownerGuard", () => {
  let router: Router;
  let authStub: jasmine.SpyObj<AuthService>;
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  beforeEach(() => {
    authStub = jasmine.createSpyObj<AuthService>("AuthService", ["isAuthenticated", "isOwner"]);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authStub },
      ],
    });
    router = TestBed.inject(Router);
  });

  it("allows navigation when authenticated owner", () => {
    authStub.isAuthenticated.and.returnValue(true);
    authStub.isOwner.and.returnValue(true);

    const result = TestBed.runInInjectionContext(() => ownerGuard(route, state));
    expect(result).toBeTrue();
  });

  it("redirects non-owner to sales", () => {
    authStub.isAuthenticated.and.returnValue(true);
    authStub.isOwner.and.returnValue(false);

    const result = TestBed.runInInjectionContext(() => ownerGuard(route, state));
    expect(result).toEqual(router.createUrlTree(["/ventas"]));
  });
});
