import { Injectable, computed, signal } from "@angular/core";

import { AuthResponse, StoredAuthUser } from "../auth/auth.types";
import {
  decodeJwtPayload,
  extractIsOwner,
  extractPermissions,
  extractRole,
  extractUserId,
} from "../auth/jwt.util";

@Injectable({ providedIn: "root" })
export class AuthStateService {
  private readonly tokenKey = "pos.auth.token";
  private readonly userKey = "pos.auth.user";

  private readonly tokenSignal = signal<string | null>(null);
  private readonly userIdSignal = signal<string | null>(null);
  private readonly roleSignal = signal<string | null>(null);
  private readonly permissionsSignal = signal<string[]>([]);
  private readonly isOwnerSignal = signal(false);
  private readonly userSignal = signal<StoredAuthUser | null>(null);

  readonly token = computed(() => this.tokenSignal());
  readonly userId = computed(() => this.userIdSignal());
  readonly role = computed(() => this.roleSignal());
  readonly permissions = computed(() => this.permissionsSignal());
  readonly isAuthenticated = computed(() => !!this.tokenSignal());

  constructor() {
    this.rehydrateSession();
  }

  setSession(authResponse: AuthResponse): void {
    const payload = decodeJwtPayload(authResponse.token);
    if (!payload) {
      this.clearSession();
      return;
    }

    const normalizedRole = extractRole(payload);
    const permissions = Array.from(new Set(extractPermissions(payload)));
    const userId = extractUserId(payload, authResponse.userId);
    const isOwner = extractIsOwner(payload);

    this.tokenSignal.set(authResponse.token);
    this.userIdSignal.set(userId);
    this.roleSignal.set(normalizedRole);
    this.permissionsSignal.set(permissions);
    this.isOwnerSignal.set(isOwner);
    this.userSignal.set({
      userId: authResponse.userId,
      email: authResponse.email,
      name: authResponse.name,
      lastName: authResponse.lastName,
    });
    this.persist();
  }

  clearSession(): void {
    this.tokenSignal.set(null);
    this.userIdSignal.set(null);
    this.roleSignal.set(null);
    this.permissionsSignal.set([]);
    this.isOwnerSignal.set(false);
    this.userSignal.set(null);
    this.clearStorage();
  }

  isAdmin(): boolean {
    const role = this.roleSignal();
    return !!role && role.trim().toLowerCase() === "admin";
  }

  isOwner(): boolean {
    return this.isOwnerSignal();
  }

  hasPermission(code: string): boolean {
    const normalized = code.trim().toLowerCase();
    if (!normalized) return false;
    if (this.isAdmin()) return true;
    return this.permissionsSignal().includes(normalized);
  }

  hasAnyPermission(codes: string[]): boolean {
    return codes.some((code) => this.hasPermission(code));
  }

  getUserId(): string | null {
    return this.userIdSignal();
  }

  getRole(): string | null {
    return this.roleSignal();
  }

  getUserName(): string | null {
    const user = this.userSignal();
    if (!user) return null;
    const fullName = [user.name, user.lastName].filter(Boolean).join(" ").trim();
    return fullName || null;
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  getPermissionsSet(): Set<string> {
    return new Set(this.permissionsSignal());
  }

  private rehydrateSession(): void {
    const token = this.readString(this.tokenKey);
    if (!token) {
      this.clearSession();
      return;
    }

    const payload = decodeJwtPayload(token);
    if (!payload) {
      this.clearSession();
      return;
    }

    const storedUser = this.readStoredUser();
    const userId = extractUserId(payload, storedUser?.userId ?? null);
    const permissions = Array.from(new Set(extractPermissions(payload)));

    this.tokenSignal.set(token);
    this.userIdSignal.set(userId);
    this.roleSignal.set(extractRole(payload));
    this.permissionsSignal.set(permissions);
    this.isOwnerSignal.set(extractIsOwner(payload));
    this.userSignal.set(storedUser);
  }

  private persist(): void {
    try {
      const token = this.tokenSignal();
      if (token) {
        localStorage.setItem(this.tokenKey, token);
      }
      const user = this.userSignal();
      if (user) {
        localStorage.setItem(this.userKey, JSON.stringify(user));
      }
    } catch {
      // No-op if storage is unavailable.
    }
  }

  private clearStorage(): void {
    try {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
    } catch {
      // No-op if storage is unavailable.
    }
  }

  private readString(key: string): string | null {
    try {
      const value = localStorage.getItem(key);
      return value?.trim() ? value : null;
    } catch {
      return null;
    }
  }

  private readStoredUser(): StoredAuthUser | null {
    const raw = this.readString(this.userKey);
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return null;
      }
      const candidate = parsed as Record<string, unknown>;
      const userId = typeof candidate["userId"] === "string" ? candidate["userId"] : "";
      const email = typeof candidate["email"] === "string" ? candidate["email"] : "";
      const name = typeof candidate["name"] === "string" ? candidate["name"] : "";
      const lastName = typeof candidate["lastName"] === "string" ? candidate["lastName"] : "";
      if (!userId) return null;
      return { userId, email, name, lastName };
    } catch {
      return null;
    }
  }
}
