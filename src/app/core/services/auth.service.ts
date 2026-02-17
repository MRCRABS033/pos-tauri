import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, tap } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { LoginDto } from "../../features/auth/dtos/login.schema";
import { RegisterDto } from "../../features/auth/dtos/register.schema";
import { AuthResponseDto } from "../../features/auth/dtos/auth-response.schema";
import { AuthStateService } from "./auth-state.service";
import { AuthResponse } from "../auth/auth.types";

@Injectable({ providedIn: "root" })
export class AuthService {
  constructor(
    private readonly http: HttpClient,
    private readonly authState: AuthStateService
  ) {}

  login(dto: LoginDto): Observable<AuthResponseDto> {
    return this.http
      .post<AuthResponseDto>(`${ENDPOINTS.AUTH}/login`, dto)
      .pipe(tap((response) => this.authState.setSession(this.mapAuthResponse(response))));
  }

  register(dto: RegisterDto): Observable<AuthResponseDto> {
    return this.http
      .post<AuthResponseDto>(`${ENDPOINTS.AUTH}/register`, dto)
      .pipe(tap((response) => this.authState.setSession(this.mapAuthResponse(response))));
  }

  logout(): void {
    this.authState.clearSession();
  }

  isAuthenticated(): boolean {
    return this.authState.isAuthenticated();
  }

  getUserId(): string | null {
    return this.authState.getUserId();
  }

  getUserName(): string | null {
    return this.authState.getUserName();
  }

  getRole(): string | null {
    return this.authState.getRole();
  }

  isOwner(): boolean {
    return this.authState.isOwner();
  }

  hasRole(expectedRole: string): boolean {
    const current = this.getRole();
    if (!current) return false;
    return current.trim().toLowerCase() === expectedRole.trim().toLowerCase();
  }

  getPermissions(): Set<string> | null {
    return this.authState.getPermissionsSet();
  }

  hasPermission(permission: string): boolean {
    return this.authState.hasPermission(permission);
  }

  hasAnyPermission(permissions: string[]): boolean {
    return this.authState.hasAnyPermission(permissions);
  }

  isAdmin(): boolean {
    return this.authState.isAdmin();
  }

  getToken(): string | null {
    return this.authState.getToken();
  }

  private mapAuthResponse(response: AuthResponseDto): AuthResponse {
    return {
      userId: response.userId,
      email: response.email ?? "",
      name: response.name,
      lastName: response.lastName,
      token: response.token,
    };
  }
}
