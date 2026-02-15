import { Injectable, computed, signal } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";

import { AuthService } from "../../../core/services/auth.service";
import { UserService } from "../../../core/services/user.service";
import { UserPermissionsDto } from "../dtos/user-permissions.schema";
import { UserResponseDto } from "../dtos/user-response.schema";
import { resolveProblemMessage } from "../../../core/interceptors/problem-details.util";

@Injectable()
export class UserPermissionsFacade {
  userId = "";
  userSearch = "";
  loading = signal(false);
  saving = signal(false);
  usersLoading = signal(false);
  usersError = signal("");
  users = signal<UserResponseDto[]>([]);
  selectedUser = signal<UserResponseDto | null>(null);
  errorMessage = signal("");
  successMessage = signal("");
  permissions = signal<UserPermissionsDto | null>(null);

  permissionEntries = computed(() =>
    Object.entries(this.permissions() ?? {}).sort(([a], [b]) => a.localeCompare(b))
  );

  filteredUsers = computed(() => {
    const term = this.userSearch.trim().toLowerCase();
    if (!term) return this.users();
    return this.users().filter((user) => {
      const fullName = `${user.name} ${user.lastName}`.toLowerCase();
      return fullName.includes(term) || (user.email ?? "").toLowerCase().includes(term);
    });
  });

  constructor(
    private auth: AuthService,
    private usersService: UserService
  ) {}

  get canManagePermissions(): boolean {
    return this.auth.isOwner();
  }

  initialize(): void {
    if (this.canManagePermissions) {
      this.loadUsers();
    }
  }

  loadPermissions(): void {
    this.successMessage.set("");
    this.errorMessage.set("");
    const userId = this.userId.trim();
    if (!userId) {
      this.errorMessage.set("Selecciona un usuario.");
      return;
    }

    this.loading.set(true);
    this.usersService.GetPermissions(userId).subscribe({
      next: (permissions) => {
        this.permissions.set(permissions ?? {});
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.permissions.set(null);
        this.errorMessage.set(this.mapErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  loadUsers(): void {
    this.usersLoading.set(true);
    this.usersError.set("");
    this.usersService.GetAll({ page: 1, pageSize: 200 }).subscribe({
      next: (users) => {
        const list = Array.isArray(users) ? users : [];
        this.users.set(list);
        this.usersLoading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.users.set([]);
        this.usersError.set(this.mapErrorMessage(error));
        this.usersLoading.set(false);
      },
    });
  }

  selectUser(user: UserResponseDto): void {
    this.selectedUser.set(user);
    this.userId = user.id;
    this.loadPermissions();
  }

  updateUserSearch(term: string): void {
    this.userSearch = term;
  }

  onPermissionToggle(key: string, event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (!input) return;

    const current = this.permissions();
    if (!current) return;

    this.permissions.set({
      ...current,
      [key]: input.checked,
    });
  }

  savePermissions(): void {
    this.successMessage.set("");
    this.errorMessage.set("");
    const userId = this.userId.trim();
    const permissions = this.permissions();

    if (!userId || !permissions) {
      this.errorMessage.set("Carga primero los permisos del usuario.");
      return;
    }

    this.saving.set(true);
    this.usersService.UpdatePermissions(userId, permissions).subscribe({
      next: (saved) => {
        this.permissions.set(saved ?? permissions);
        this.successMessage.set("Permisos actualizados.");
        this.saving.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(this.mapErrorMessage(error));
        this.saving.set(false);
      },
    });
  }

  private mapErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 403) {
      return "Solo el responsable puede gestionar permisos";
    }
    return resolveProblemMessage(error, "No se pudo completar la operación.");
  }
}
