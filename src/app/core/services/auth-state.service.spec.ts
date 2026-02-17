import { TestBed } from "@angular/core/testing";

import { AuthStateService } from "./auth-state.service";
import { AuthResponse } from "../auth/auth.types";

const toBase64Url = (value: string): string =>
  btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");

const createToken = (payload: Record<string, unknown>): string => {
  const header = toBase64Url(JSON.stringify({ alg: "none", typ: "JWT" }));
  const body = toBase64Url(JSON.stringify(payload));
  return `${header}.${body}.`;
};

const createAuthResponse = (token: string): AuthResponse => ({
  userId: "11111111-1111-1111-1111-111111111111",
  email: "admin@example.com",
  name: "Ada",
  lastName: "Lovelace",
  token,
});

describe("AuthStateService", () => {
  let service: AuthStateService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [AuthStateService],
    });
    service = TestBed.inject(AuthStateService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("parses role from standard role claim", () => {
    const token = createToken({ role: "Admin", perm: [] });
    service.setSession(createAuthResponse(token));
    expect(service.isAdmin()).toBeTrue();
  });

  it("parses role from role URI claim", () => {
    const token = createToken({
      "http://schemas.microsoft.com/ws/2008/06/identity/claims/role": "Admin",
      perm: [],
    });
    service.setSession(createAuthResponse(token));
    expect(service.isAdmin()).toBeTrue();
  });

  it("parses perm as single string", () => {
    const token = createToken({ role: "User", perm: "products.read" });
    service.setSession(createAuthResponse(token));
    expect(service.hasPermission("products.read")).toBeTrue();
  });

  it("parses perm as array", () => {
    const token = createToken({ role: "User", perm: ["products.read", "cashbox.read"] });
    service.setSession(createAuthResponse(token));
    expect(service.hasPermission("cashbox.read")).toBeTrue();
  });

  it("hasPermission is case-insensitive", () => {
    const token = createToken({ role: "User", perm: ["Products.Delete"] });
    service.setSession(createAuthResponse(token));
    expect(service.hasPermission("products.delete")).toBeTrue();
  });
});
