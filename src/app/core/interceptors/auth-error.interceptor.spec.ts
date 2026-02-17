import { TestBed } from "@angular/core/testing";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { Router } from "@angular/router";

import { authInterceptor } from "./auth.interceptor";
import { errorInterceptor } from "./error.interceptor";
import { AuthStateService } from "../services/auth-state.service";

describe("auth + error interceptors", () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authStateStub: jasmine.SpyObj<AuthStateService>;
  let routerStub: jasmine.SpyObj<Router>;

  beforeEach(() => {
    authStateStub = jasmine.createSpyObj<AuthStateService>("AuthStateService", [
      "getToken",
      "clearSession",
    ]);
    routerStub = jasmine.createSpyObj<Router>("Router", ["navigate"]);
    routerStub.navigate.and.resolveTo(true);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthStateService, useValue: authStateStub },
        { provide: Router, useValue: routerStub },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it("adds Authorization header when token exists", () => {
    authStateStub.getToken.and.returnValue("jwt-token");

    http.get("/api/test").subscribe();

    const req = httpMock.expectOne("/api/test");
    expect(req.request.headers.get("Authorization")).toBe("Bearer jwt-token");
    req.flush({});
  });

  it("handles 401 by clearing session and redirecting to login", () => {
    authStateStub.getToken.and.returnValue("jwt-token");
    let capturedError: HttpErrorResponse | null = null;

    http.get("/api/secure").subscribe({
      next: () => fail("should error"),
      error: (error: HttpErrorResponse) => {
        capturedError = error;
      },
    });

    const req = httpMock.expectOne("/api/secure");
    req.flush({ title: "Unauthorized" }, { status: 401, statusText: "Unauthorized" });

    expect(authStateStub.clearSession).toHaveBeenCalled();
    expect(routerStub.navigate).toHaveBeenCalledWith(["/login"]);
    expect(capturedError).toBeTruthy();
    const unauthorizedStatus = (capturedError as HttpErrorResponse | null)?.status;
    expect(unauthorizedStatus).toBe(401);
  });

  it("handles 403 without global redirect and keeps controlled error flow", () => {
    authStateStub.getToken.and.returnValue("jwt-token");
    const warnSpy = spyOn(console, "warn");
    let capturedError: HttpErrorResponse | null = null;

    http.get("/api/forbidden").subscribe({
      next: () => fail("should error"),
      error: (error: HttpErrorResponse) => {
        capturedError = error;
      },
    });

    const req = httpMock.expectOne("/api/forbidden");
    req.flush({ title: "Forbidden" }, { status: 403, statusText: "Forbidden" });

    expect(authStateStub.clearSession).not.toHaveBeenCalled();
    expect(routerStub.navigate).not.toHaveBeenCalledWith(["/login"]);
    expect(warnSpy).toHaveBeenCalled();
    expect(capturedError).toBeTruthy();
    const forbiddenStatus = (capturedError as HttpErrorResponse | null)?.status;
    expect(forbiddenStatus).toBe(403);
  });
});
