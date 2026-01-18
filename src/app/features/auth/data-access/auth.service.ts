import { Injectable } from "@angular/core";

const AUTH_STORAGE_KEY = "pos.authenticated";
const BASIC_USER = "Miguel";
const BASIC_PASSWORD = "12345";

@Injectable({ providedIn: "root" })
export class AuthService {
  login(username: string, password: string): boolean {
    const authenticated = username === BASIC_USER && password === BASIC_PASSWORD;
    this.setAuthenticated(authenticated);
    return authenticated;
  }

  logout(): void {
    this.setAuthenticated(false);
  }

  isAuthenticated(): boolean {
    return this.readAuthenticated();
  }

  private setAuthenticated(value: boolean): void {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, value ? "1" : "0");
    } catch {
      // No-op if storage is unavailable.
    }
  }

  private readAuthenticated(): boolean {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }
}
